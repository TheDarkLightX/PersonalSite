/* Progressive enhancement: the complete list is present in static HTML. */
(function () {
  const form = document.querySelector('.research-filter');
  const search = document.getElementById('paper-search');
  if (!form || !search) return;
  const groups = [...document.querySelectorAll('.research-group')];
  const cards = [...document.querySelectorAll('.publication-card')];
  const count = document.getElementById('paper-count');
  const empty = document.getElementById('paper-empty');
  form.hidden = false;
  function filter() {
    const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const card of cards) {
      const combined = (card.textContent + ' ' + card.closest('.research-group').getAttribute('aria-label')).toLowerCase();
      card.hidden = !terms.every(t => combined.includes(t));
      if (!card.hidden) n++;
    }
    for (const group of groups) group.hidden = !group.querySelector('.publication-card:not([hidden])');
    count.textContent = n + (n === 1 ? ' publication' : ' publications');
    empty.hidden = n !== 0;
  }
  search.addEventListener('input', filter);
  filter();
})();
