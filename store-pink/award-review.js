/* A review link carries its decryption key after #. Regular visits use the public copy. */
(async () => {
  const params = new URLSearchParams(location.hash.slice(1));
  const key = params.get('review');
  if (!key) return;

  const bytes = value => Uint8Array.from(atob(value), c => c.charCodeAt(0));
  const info = document.getElementById('award-product');
  const feedback = info.querySelector('.bc-review-message');

  async function showSampleLogo(logo, secret) {
    const response = await fetch(logo.dataset.reviewSrc);
    if (!response.ok) throw new Error('Award logo unavailable');
    const packet = new Uint8Array(await response.arrayBuffer());
    const png = await crypto.subtle.decrypt(
      {name: 'AES-GCM', iv: packet.subarray(0, 12)}, secret, packet.subarray(12)
    );
    const objectURL = URL.createObjectURL(new Blob([png], {type: 'image/png'}));
    const sample = new Image();
    sample.src = objectURL;
    try {
      await sample.decode();
    } catch (error) {
      URL.revokeObjectURL(objectURL);
      throw error;
    }
    logo.src = objectURL;
    logo.alt = 'FVに使用しているベストコスメのサンプルロゴ';
    logo.parentElement.querySelector('.bc-sample-caption').hidden = false;
  }

  try {
    if (!/^[A-Za-z0-9_-]{43}$/.test(key)) throw new Error();
    const rawKey = bytes(key.replace(/-/g, '+').replace(/_/g, '/'));
    const secret = await crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, ['decrypt']);
    const plain = await crypto.subtle.decrypt(
      {name: 'AES-GCM', iv: bytes('PVumVW5LLaG4x8/6')},
      secret, bytes('KlLVeNA51Ee7N/5g+6vVHCxeYCB8ajvRFR0wdHO/mQXfyEwwVJM7vFIdz1hQxbncmNtR4nbe4nZzEL/O797MTZBCZm38mwCJrAbNA5l1jw==')
    );
    const {name, period} = JSON.parse(new TextDecoder().decode(plain));
    const awardName = document.createElement('span');
    awardName.textContent = name;
    const awardPeriod = document.createElement('span');
    awardPeriod.dataset.field = 'award-period';
    awardPeriod.textContent = period;
    info.querySelector('[data-field="award-name"]').replaceChildren(awardName, awardPeriod);
    const logo = info.querySelector('img[data-review-src]');
    if (logo) {
      showSampleLogo(logo, secret).catch(() => {
        feedback.textContent = 'サンプルロゴを読み込めませんでした。ページを再読み込みしてください。';
        feedback.hidden = false;
      });
    }
  } catch {
    feedback.hidden = false;
  }

  const target = params.get('at');
  if (['bestcosme', 'results', 'award-product'].includes(target)) {
    if (document.readyState !== 'complete') {
      await new Promise(resolve => window.addEventListener('load', resolve, {once: true}));
    }
    requestAnimationFrame(() => document.getElementById(target).scrollIntoView());
  }
})();
