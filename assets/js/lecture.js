/* Інтерактив сторінок лекцій і практичних робіт:
   тести з миттєвою перевіркою, завдання з галочками, прогрес читання,
   підсвітка змісту, скидання прогресу. Стан зберігається в браузері (localStorage). */
(function () {
  var page = document.body.getAttribute('data-page') || location.pathname;
  var KEY = 'kga-state-' + page;
  var state = {};
  try { state = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { state = {}; }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  var LETTERS = 'АБВГДЕЄЖ';

  // ---------- тести ----------
  var tests = Array.prototype.slice.call(document.querySelectorAll('.box.test'));
  tests.forEach(function (box) {
    var quiz = box.querySelector('.quiz');
    var correct = parseInt(quiz.getAttribute('data-correct'), 10);
    var opts = Array.prototype.slice.call(quiz.querySelectorAll('.test-opt'));
    var fb = quiz.querySelector('.test-feedback');
    var explain = quiz.getAttribute('data-explain') || '';
    opts.forEach(function (o, i) { o.setAttribute('data-letter', LETTERS[i]); });

    function lock(chosen) {
      opts.forEach(function (o, i) {
        o.disabled = true;
        if (i === correct) o.classList.add('correct');
        else if (i === chosen) o.classList.add('wrong');
      });
      var ok = chosen === correct;
      fb.className = 'test-feedback ' + (ok ? 'ok' : 'bad');
      fb.innerHTML = (ok ? '<b>Правильно!</b> ' : '<b>Не зовсім.</b> Правильна відповідь — «' + LETTERS[correct] + '». ') + explain;
      if (!ok) {
        var r = document.createElement('button');
        r.type = 'button'; r.className = 'retry'; r.textContent = 'спробувати ще раз';
        r.addEventListener('click', function () { delete state[box.id]; save(); reset(); refresh(); });
        fb.appendChild(r);
      }
      box.classList.toggle('done', ok);
    }
    function reset() {
      opts.forEach(function (o) { o.disabled = false; o.classList.remove('correct', 'wrong'); });
      fb.className = 'test-feedback'; fb.innerHTML = ''; box.classList.remove('done');
    }
    opts.forEach(function (o, i) {
      o.addEventListener('click', function () { state[box.id] = i; save(); lock(i); refresh(); });
    });
    if (typeof state[box.id] === 'number') lock(state[box.id]);
    box._reset = reset;
  });

  // ---------- завдання ----------
  var tasks = Array.prototype.slice.call(document.querySelectorAll('.box.task'));
  tasks.forEach(function (box) {
    var items = Array.prototype.slice.call(box.querySelectorAll('ol > li, ul > li'));
    var saved = state[box.id] || [];
    items.forEach(function (li, i) {
      li.setAttribute('role', 'checkbox'); li.tabIndex = 0;
      function set(v) { li.classList.toggle('checked', v); li.setAttribute('aria-checked', v ? 'true' : 'false'); }
      set(!!saved[i]);
      function toggle() {
        var arr = state[box.id] || []; arr[i] = !arr[i]; state[box.id] = arr; save();
        set(!!arr[i]); update(); refresh();
      }
      li.addEventListener('click', function (e) { if (e.target.closest('a')) return; toggle(); });
      li.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } });
    });
    var pr = box.querySelector('[data-progress]');
    function update() {
      var n = items.filter(function (li) { return li.classList.contains('checked'); }).length;
      if (pr) pr.textContent = n + ' / ' + items.length;
      box.classList.toggle('done', n === items.length && items.length > 0);
    }
    update();
    box._reset = function () { items.forEach(function (li) { li.classList.remove('checked'); li.setAttribute('aria-checked', 'false'); }); update(); };
  });

  // ---------- прогрес ----------
  var fill = document.getElementById('progressFill');
  var label = document.getElementById('tocProgress');
  var boxes = tests.concat(tasks);
  var maxScroll = state._scroll || 0;
  function refresh() {
    var doc = document.documentElement;
    var h = doc.scrollHeight - window.innerHeight;
    var sc = h > 0 ? Math.min(1, window.scrollY / h) : 1;
    if (sc > maxScroll) { maxScroll = sc; state._scroll = Math.round(sc * 100) / 100; save(); }
    var doneBoxes = boxes.filter(function (b) { return b.classList.contains('done'); }).length;
    var pct = boxes.length ? Math.round((maxScroll * 0.4 + (doneBoxes / boxes.length) * 0.6) * 100) : Math.round(maxScroll * 100);
    if (fill) fill.style.width = Math.round(sc * 100) + '%';
    if (label) label.innerHTML = 'прогрес: <b>' + pct + '%</b>';
    try {
      var all = JSON.parse(localStorage.getItem('kga-done') || '{}');
      if (pct >= 90 && !all[page]) { all[page] = 1; localStorage.setItem('kga-done', JSON.stringify(all)); }
    } catch (e) {}
  }
  window.addEventListener('scroll', refresh, { passive: true });
  window.addEventListener('resize', refresh);
  refresh();

  // ---------- підсвітка змісту ----------
  var links = Array.prototype.slice.call(document.querySelectorAll('[data-toc]'));
  var secs = links.map(function (a) { return document.getElementById(a.getAttribute('data-toc')); }).filter(Boolean);
  if ('IntersectionObserver' in window && secs.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) {
            var on = a.getAttribute('data-toc') === en.target.id;
            a.classList.toggle('active', on);
            if (on && a.scrollIntoView) { var bar = a.parentNode; bar.scrollLeft = a.offsetLeft - 40; }
          });
        }
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    secs.forEach(function (s) { io.observe(s); });
  }

  // ---------- скидання ----------
  var rb = document.getElementById('resetBtn');
  if (rb) rb.addEventListener('click', function () {
    state = {}; maxScroll = 0; save();
    try { var all = JSON.parse(localStorage.getItem('kga-done') || '{}'); delete all[page]; localStorage.setItem('kga-done', JSON.stringify(all)); } catch (e) {}
    boxes.forEach(function (b) { if (b._reset) b._reset(); });
    refresh();
  });
})();
