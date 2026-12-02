(() => {
  const mark = document.querySelector('#bestcosme .bc-record-mark');
  if (!mark || !('IntersectionObserver' in window) ||
      !CSS.supports('clip-path', 'inset(0)') ||
      !window.matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)').matches) return;

  const sweep = mark.firstElementChild.cloneNode(true);
  sweep.classList.add('bc-record-sweep');
  sweep.setAttribute('aria-hidden', 'true');
  mark.append(sweep);
  mark.classList.add('can-draw');

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .6) return;
    mark.classList.add('is-drawn');
    observer.disconnect();
  }, { threshold: .6 });
  observer.observe(mark);
})();
