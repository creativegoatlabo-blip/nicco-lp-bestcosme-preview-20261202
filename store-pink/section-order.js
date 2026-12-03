if (new URLSearchParams(window.location.search).get('order') === 'award-first') {
  const stores = document.getElementById('results');
  const award = document.getElementById('bestcosme');
  stores.before(award);
}
