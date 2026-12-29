/* Project player: opens each project inside the page instead of leaving the site. */
(function () {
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

  function open(card) {
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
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
      closeTimer = null;
    }, FADE - 40);
  }

  cards.forEach(function (card) {
    card.addEventListener('click', function (ev) {
      ev.preventDefault();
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
