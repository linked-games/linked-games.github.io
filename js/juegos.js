// Link Games — búsqueda y filtro del catálogo
(function () {
  var input = document.getElementById('game-search');
  var chips = document.querySelectorAll('[data-filter]');
  var cards = document.querySelectorAll('.game-card');
  var count = document.getElementById('results-count');
  var empty = document.getElementById('empty-state');
  var category = 'Todos';

  function normalize(s) {
    return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function apply() {
    var q = normalize(input.value.trim());
    var visible = 0;
    cards.forEach(function (card) {
      var matchCat = category === 'Todos' || card.dataset.cat === category;
      var matchText = !q || normalize(card.dataset.name).indexOf(q) !== -1;
      var show = matchCat && matchText;
      card.hidden = !show;
      if (show) visible++;
    });
    count.textContent = visible + (visible === 1 ? ' juego' : ' juegos');
    empty.hidden = visible !== 0;
  }

  input.addEventListener('input', apply);
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      category = chip.dataset.filter;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
      apply();
    });
  });
})();
