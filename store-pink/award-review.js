/* A review link carries its decryption key after #. Regular visits use the public copy. */
(async () => {
  const params = new URLSearchParams(location.hash.slice(1));
  const key = params.get('review');
  if (!key) return;

  const bytes = value => Uint8Array.from(atob(value), c => c.charCodeAt(0));
  const info = document.getElementById('award-product');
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
  } catch {
    const feedback = info.querySelector('.bc-review-message');
    feedback.hidden = false;
  }

  const target = params.get('at');
  if (target === 'bestcosme' || target === 'results') {
    if (document.readyState !== 'complete') {
      await new Promise(resolve => window.addEventListener('load', resolve, {once: true}));
    }
    requestAnimationFrame(() => document.getElementById(target).scrollIntoView());
  }
})();
