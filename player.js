/* Site behaviour: full-screen sections with a blurred video backdrop, and the
   project player that opens each video inside the page instead of leaving it. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var screens = Array.prototype.slice.call(document.querySelectorAll('.pf-screen'));
  var closing = document.querySelector('.file-closing');

  /* ---------- background montage + entrance ---------- */
  function bgOf(screen) { return screen.querySelector('.pf-bg'); }

  function playBg(screen) {
    var v = bgOf(screen);
    if (!v) return;
    if (!v.getAttribute('src')) {
      var src = screen.getAttribute('data-bg');
      if (!src) return;
      v.setAttribute('src', src); /* loaded only when the section first shows */
    }
    if (reduce) {
      /* No motion: load the clip and hold it on its first frame as a still. */
      if (v.getAttribute('preload') !== 'auto') { v.setAttribute('preload', 'auto'); v.load(); }
      v.pause();
      return;
    }
    var p = v.play();
    if (p && typeof p.catch === 'function') { p.catch(function () { /* autoplay refused: still a still frame */ }); }
  }

  function pauseBg(screen) {
    var v = bgOf(screen);
    if (v && v.getAttribute('src')) { v.pause(); }
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          playBg(en.target);
        } else {
          pauseBg(en.target);
        }
      });
    }, { threshold: 0.35 });
    screens.forEach(function (s) { io.observe(s); });
    if (closing) {
      var io2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); } });
      }, { threshold: 0.4 });
      io2.observe(closing);
    }
  } else {
    screens.forEach(function (s) { s.classList.add('is-in'); });
    if (closing) { closing.classList.add('is-in'); }
  }

  /* ---------- player ---------- */
  var modal = document.getElementById('pf-modal');
  if (!modal) return;
  var video = document.getElementById('pf-video');
  var still = document.getElementById('pf-still');
  var titleEl = document.getElementById('pf-modal-title');
  var subEl = document.getElementById('pf-modal-sub');
  var inner = modal.querySelector('.pf-modal-inner');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.pf-card'));
  var lastFocus = null;
  var closeTimer = null;
  var FADE = 280;

  function pauseAllBg() { screens.forEach(pauseBg); }
  function resumeVisibleBg() {
    screens.forEach(function (s) { if (s.classList.contains('is-in')) { playBg(s); } });
  }

  function open(card) {
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    pauseAllBg(); /* no backdrop decoding behind a playing project */
    lastFocus = card;
    titleEl.textContent = card.getAttribute('data-title') || '';
    subEl.textContent = card.getAttribute('data-sub') || '';

    var src = card.getAttribute('data-video');
    var stillSrc = card.getAttribute('data-still');
    var w = parseInt(card.getAttribute('data-w'), 10);
    var h = parseInt(card.getAttribute('data-h'), 10);

    if (src) {
      still.hidden = true;
      still.removeAttribute('src');
      video.hidden = false;
      /* No poster: the box is black at the clip's own aspect ratio until its
         first frame decodes, so the video's own frame is the first thing seen. */
      video.removeAttribute('poster');
      video.style.aspectRatio = (w > 0 && h > 0) ? (w + ' / ' + h) : '';
      video.setAttribute('preload', 'auto');
      video.src = src;
      var p = video.play();
      if (p && typeof p.catch === 'function') { p.catch(function () { /* autoplay refused: controls are there */ }); }
    } else {
      video.pause();
      video.hidden = true;
      video.removeAttribute('src');
      video.style.aspectRatio = '';
      video.load();
      still.hidden = false;
      if (stillSrc) { still.setAttribute('src', stillSrc); }
      still.setAttribute('alt', card.getAttribute('data-title') || '');
    }

    modal.hidden = false;
    document.body.classList.add('pf-locked');
    void modal.offsetHeight; /* commit the start state before the fade */
    modal.classList.add('is-open'); /* backdrop and video fade in together */
    inner.focus({ preventScroll: true });
  }

  function close() {
    if (closeTimer) { return; } /* ignore a second Esc or backdrop tap mid-close */
    modal.classList.remove('is-open');
    try { video.pause(); } catch (e) {}
    document.body.classList.remove('pf-locked');
    closeTimer = setTimeout(function () {
      modal.hidden = true;
      video.removeAttribute('src');
      video.removeAttribute('poster');
      video.style.aspectRatio = '';
      video.load();
      video.hidden = true;
      still.hidden = true;
      still.removeAttribute('src');
      if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
      resumeVisibleBg();
      closeTimer = null;
    }, FADE - 40);
  }

  cards.forEach(function (card) {
    card.addEventListener('click', function (ev) {
      ev.preventDefault();
      var href = card.getAttribute('data-href');
      if (href && !card.getAttribute('data-video') && !card.getAttribute('data-still')) {
        window.open(href, '_blank', 'noopener'); /* project lives on Behance, not in the repo */
        return;
      }
      open(card);
    });
  });

  modal.addEventListener('click', function (ev) {
    if (ev.target.hasAttribute('data-close') || ev.target.closest('[data-close]')) { close(); }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && !modal.hidden) { close(); }
  });

  video.addEventListener('error', function () {
    if (!modal.hidden) { subEl.textContent = 'This video did not load. Check the connection and try again.'; }
  });
})();
