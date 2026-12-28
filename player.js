/* Project player: opens each project inside the page instead of leaving the site. */
(function () {
  var modal = document.getElementById('pf-modal');
  if (!modal) return;
  var video = document.getElementById('pf-video');
  var still = document.getElementById('pf-still');
  var titleEl = document.getElementById('pf-modal-title');
  var subEl = document.getElementById('pf-modal-sub');
  var closeBtn = modal.querySelector('.pf-modal-close');
  var inner = modal.querySelector('.pf-modal-inner');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.pf-card'));
  var lastFocus = null;

  function open(card) {
    lastFocus = card;
    titleEl.textContent = card.getAttribute('data-title') || '';
    subEl.textContent = card.getAttribute('data-sub') || '';
    var src = card.getAttribute('data-video');
    var poster = card.getAttribute('data-poster');
    var stillSrc = card.getAttribute('data-still');

    if (src) {
      still.hidden = true;
      still.removeAttribute('src');
      video.hidden = false;
      if (poster) { video.setAttribute('poster', poster); } else { video.removeAttribute('poster'); }
      video.setAttribute('preload', 'auto');
      video.src = src;
      var p = video.play();
      if (p && typeof p.catch === 'function') { p.catch(function () { /* autoplay refused: controls are right there */ }); }
    } else {
      video.pause();
      video.hidden = true;
      video.removeAttribute('src');
      video.load();
      still.hidden = false;
      if (stillSrc) { still.setAttribute('src', stillSrc); }
      still.setAttribute('alt', card.getAttribute('data-title') || '');
    }

    modal.hidden = false;
    document.body.classList.add('pf-locked');
    inner.focus({ preventScroll: true });
  }

  function close() {
    modal.hidden = true;
    document.body.classList.remove('pf-locked');
    try { video.pause(); } catch (e) {}
    video.removeAttribute('src');
    video.removeAttribute('poster');
    video.load();
    video.hidden = true;
    still.hidden = true;
    still.removeAttribute('src');
    if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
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

  video.addEventListener('ended', function () {
    /* keep the last frame and the controls visible */
  });
})();
