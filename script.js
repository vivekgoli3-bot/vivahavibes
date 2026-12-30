'use strict';

const header = document.querySelector('.nav');
const menu = header.querySelector('.menu');
const links = header.querySelector('.links');

function setMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
}
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
window.matchMedia('(min-width: 1001px)').addEventListener('change', () => setMenu(false));
window.addEventListener('pageshow', () => setMenu(false));
function updateHeader() {
  header.classList.toggle('solid', window.scrollY > 32);
}
updateHeader();
window.addEventListener('scroll', updateHeader, {passive: true});

// Share arrow keys across both galleries. Leave browser shortcuts and form keys alone.
function arrowKeys(active, step) {
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.metaKey || event.altKey || event.ctrlKey ||
        event.shiftKey || links.classList.contains('open') || !active()) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
}

// A single horizontal gesture advances one photo. Vertical pans and zoom stay native.
function swipePhotos(surface, step) {
  let start;
  let ignoreClickUntil = 0;
  surface.addEventListener('touchstart', event => {
    ignoreClickUntil = 0;
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  surface.addEventListener('touchcancel', () => { start = null; });
  surface.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      ignoreClickUntil = performance.now() + 400;
      step(dx < 0 ? 1 : -1);
    }
  }, {passive:true});
  surface.addEventListener('click', event => {
    if (performance.now() < ignoreClickUntil && event.detail) {
      event.preventDefault();
      event.stopPropagation();
    }
    ignoreClickUntil = 0;
  }, true);
}

const cover = document.querySelector('.cover');
const film = document.querySelector('.movie');
if (cover) {
  const scenes = [...cover.querySelectorAll('.cover-scenes img')];
  const prints = [...cover.querySelectorAll('.cover-prints button')];
  const pause = cover.querySelector('.pause');
  const announcer = cover.querySelector('[data-announce]');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let playing = !motion.matches;
  let visible = true;
  let timer;
  function show(index) {
    current = (index + scenes.length) % scenes.length;
    scenes.forEach((img, i) => {
      img.classList.toggle('current', i === current);
      img.setAttribute('aria-hidden', String(i !== current));
      prints[i].setAttribute('aria-pressed', String(i === current));
    });
    cover.querySelector('[data-current]').textContent = String(current + 1).padStart(2, '0');
    cover.style.setProperty('--progress', (current + 1) / scenes.length);
    announcer.textContent = (current + 1) + ' of ' + scenes.length + ', ' + scenes[current].alt;
  }
  function playback() {
    clearInterval(timer);
    if (playing && visible && !document.hidden && !film.open) {
      timer = setInterval(() => show(current + 1), 7500);
    }
    cover.querySelector('.cover-scenes').classList.toggle('paused', !playing);
    pause.classList.toggle('stopped', !playing);
    pause.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
    announcer.setAttribute('aria-live', playing ? 'off' : 'polite');
  }
  function choose(index) {
    playing = false;
    playback();
    show(index);
  }
  const step = dir => choose(current + dir);
  prints.forEach((button, i) => button.addEventListener('click', () => choose(i)));
  cover.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => step(Number(button.dataset.step)));
  });
  pause.addEventListener('click', () => {
    playing = !playing;
    playback();
  });
  arrowKeys(() => visible && !film.open, step);
  swipePhotos(cover, step);
  document.addEventListener('visibilitychange', playback);
  motion.addEventListener('change', () => {
    playing = !motion.matches;
    playback();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .35;
    playback();
  }, {threshold:.35}).observe(cover);
  film.addEventListener('close', playback);
  cover.querySelector('.watch').addEventListener('click', () => clearInterval(timer));
  show(0);
  playback();
}

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('[data-dismiss]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog && dialog.classList.contains('movie')) dialog.close();
  });
  dialog.addEventListener('close', () => document.documentElement.classList.remove('viewing'));
});

if (film) {
  const frame = film.querySelector('iframe');
  document.querySelectorAll('[data-video]').forEach(button => {
    button.addEventListener('click', () => {
      const id = encodeURIComponent(button.dataset.video);
      film.querySelector('a').href = 'https://www.youtube.com/watch?v=' + id;
      frame.title = button.getAttribute('aria-label');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1';
      film.showModal();
      document.documentElement.classList.add('viewing');
    });
  });
  film.addEventListener('close', () => frame.removeAttribute('src'));
}

// Keep external image failures from leaving broken tiles or a blank viewer.
function handleImageError(img) {
  if (img.hasAttribute('data-poster')) {
    img.removeAttribute('data-poster');
    img.src = img.src.replace('maxresdefault.jpg','hqdefault.jpg');
  } else if (img.hasAttribute('data-remote-photo') || img.src.startsWith('https://i.ytimg.com/')) {
    img.removeAttribute('data-remote-photo');
    img.alt = 'Preview unavailable';
    img.src = 'assets/vivaha-vibes-story-emblem.png';
  }
}
document.addEventListener('error', event => {
  if (event.target instanceof HTMLImageElement) handleImageError(event.target);
}, true);
document.querySelectorAll('[data-poster],[data-remote-photo]').forEach(img => {
  if (img.complete && !img.naturalWidth) handleImageError(img);
});

// Animate elements only when they enter view. Content stays visible without JS.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveals.unobserve(entry.target);
      entry.target.animate(
        [{opacity:0, transform:'translateY(18px)'}, {opacity:1, transform:'translateY(0)'}],
        {duration:750, easing:'cubic-bezier(.22,.61,.24,1)'}
      );
    }
  }, {rootMargin:'0px 0px 32px'});
  document.querySelectorAll('.chapter,.print,.cinema,.team-card,.vv-about-intro,.vv-about-story,.vv-story-card,.vv-prewedding-card,.list-row,.contact-detail-card').forEach(item => reveals.observe(item));
}
