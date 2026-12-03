(() => {
  const section = document.getElementById('bestcosme');
  if (!section) return;
  const crest = section.querySelector('.bc-crest');
  const control = crest.querySelector('.bc-ring-control');
  control.hidden = false;
  crest.classList.add('bc-can-rotate');
  control.addEventListener('click', () => {
    const paused = crest.classList.toggle('bc-paused');
    const label = paused ? '英字の回転を再開' : '英字の回転を一時停止';
    control.setAttribute('aria-label', label);
    control.title = label;
  });

  if (!('IntersectionObserver' in window)) return;

  const title = section.querySelector('.bc-title');
  const text = title.textContent;
  const groups = Array.from(title.querySelectorAll('.bc-title-word'));
  if (!groups.length) {
    const group = document.createElement('span');
    group.textContent = text;
    title.replaceChildren(group);
    groups.push(group);
  }
  title.setAttribute('aria-label', text);
  let order = 0;
  for (const group of groups) {
    const letters = document.createDocumentFragment();
    for (const character of group.textContent) {
      const letter = document.createElement('span');
      letter.className = 'bc-letter';
      letter.textContent = character;
      letter.style.setProperty('--order', order++);
      letters.append(letter);
    }
    group.setAttribute('aria-hidden', 'true');
    group.replaceChildren(letters);
  }

  const onEntry = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
        entry.target.classList.add('bc-in-view');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.25 });
  onEntry.observe(title);
  const product = section.querySelector('.bc-product-art');
  const photo = product.querySelector('.bc-package');
  const observeProduct = () => onEntry.observe(product);
  if (photo.decode) {
    photo.decode().then(observeProduct, observeProduct);
  } else if (photo.complete) {
    observeProduct();
  } else {
    photo.addEventListener('load', observeProduct, { once: true });
    photo.addEventListener('error', observeProduct, { once: true });
  }
  section.classList.add('bc-reveal-ready');
})();
