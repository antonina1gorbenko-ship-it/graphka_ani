/* Спільна логіка для всіх сторінок посібника:
   тема оформлення, бічне меню на телефоні, кнопка «вгору», збільшення ілюстрацій,
   позначки пройдених лекцій і практичних у меню. */
(function () {
  var root = document.documentElement;
  var KEY_THEME = 'kga-theme';

  // Тема
  var btn = document.getElementById('themeToggle');
  if (btn) btn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem(KEY_THEME, next); } catch (e) {}
  });

  // Меню на телефоні
  var menuBtn = document.getElementById('menuToggle');
  var scrim = document.querySelector('.scrim');
  function closeNav() { document.body.classList.remove('nav-open'); if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false'); }
  if (menuBtn) menuBtn.addEventListener('click', function () {
    var open = document.body.classList.toggle('nav-open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  if (scrim) scrim.addEventListener('click', closeNav);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeNav(); closeLb(); } });

  // Активний пункт меню прокручуємо у видиму зону
  var active = document.querySelector('.side-nav a.active');
  if (active && active.scrollIntoView) {
    var sb = document.querySelector('.sidebar');
    if (sb && active.offsetTop > sb.clientHeight - 80) sb.scrollTop = active.offsetTop - 120;
  }

  // Позначки пройдених сторінок (дані зберігає lecture.js)
  try {
    var done = JSON.parse(localStorage.getItem('kga-done') || '{}');
    document.querySelectorAll('[data-page]').forEach(function (a) {
      if (done[a.getAttribute('data-page')]) a.classList.add('is-done');
    });
  } catch (e) {}

  // Кнопка «вгору»
  var top = document.querySelector('.to-top');
  if (top) {
    window.addEventListener('scroll', function () { top.classList.toggle('show', window.scrollY > 700); }, { passive: true });
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  // Збільшення ілюстрацій
  var lb = document.createElement('div');
  lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', 'Збільшене зображення');
  var lbImg = document.createElement('img'); lbImg.alt = '';
  lb.appendChild(lbImg); document.body.appendChild(lb);
  function closeLb() { lb.classList.remove('open'); }
  lb.addEventListener('click', closeLb);
  document.querySelectorAll('figure.shot img').forEach(function (img) {
    img.addEventListener('click', function () { lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; lb.classList.add('open'); });
  });
})();
