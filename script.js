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
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let visible = true;
  let timer;

  function advance() {
    const next = (current + 1) % scenes.length;
    if (!scenes[next].complete) return;
    if (!scenes[next].naturalWidth) {
      scenes.splice(next, 1);
      if (next < current) current--;
      if (scenes.length < 2) clearInterval(timer);
      return;
    }
    // Keep the last frame opaque under the incoming one throughout the fade.
    scenes.forEach((photo, i) => {
      photo.classList.toggle('outgoing', i === current);
      photo.classList.toggle('current', i === next);
      photo.setAttribute('aria-hidden', String(i !== next));
    });
    current = next;
  }
  function playback() {
    clearInterval(timer);
    if (visible && !document.hidden && !film.open && !motion.matches && scenes.length > 1) {
      timer = setInterval(advance, 7500);
    }
  }
  document.addEventListener('visibilitychange', playback);
  motion.addEventListener('change', playback);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .35;
      playback();
    }, {threshold:.35}).observe(cover);
  }
  film.addEventListener('close', playback);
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

// Reveal a section when it actually enters the screen. Reset only after it
// has gone completely past an edge, so small changes in direction never flash.
function setupScrollMotion() {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const targets = document.querySelectorAll([
    '.chapter', '.print', '.cinema-art', '.cinema > div', '.vv-about-intro',
    '.vv-about-team-heading', '.team-card', '.vv-about-closing', '.list-row',
    '.vv-stories-intro', '.vv-story-card', '.vv-prewedding-heading',
    '.vv-prewedding-card', '.vv-stories-quote', '.contact-detail-card',
    '.contact-v17-bottom-copy', '.submit-row', '.vv-footer-main', '.vv-footer-bottom'
  ].join(','));
  const hero = document.querySelector('.cover, .vv-about-hero, .vv-stories-hero, .vv-page-hero');
  const photo = hero?.querySelector('.cover-scenes, .vv-about-hero-image, .vv-stories-hero-image, .vv-page-hero > img');
  const copy = hero?.querySelector('.cover-type, .vv-about-hero-content, .vv-stories-hero-content, .vv-page-hero-content');
  let frame = 0;
  let observer;

  // Native scrolling stays in control. Offset just the image and headline.
  function draw() {
    frame = 0;
    const height = hero.offsetHeight;
    const distance = Math.max(0, Math.min(window.scrollY, height));
    const progress = distance / Math.max(height, 1);
    photo.style.translate = '0 ' + (distance * .18) + 'px';
    copy.style.translate = '0 ' + (distance * -.045) + 'px';
    copy.style.opacity = String(Math.max(0, Math.min(1, 1.2 - progress * 1.55)));
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function configure() {
    if (preference.matches) {
      observer?.disconnect();
      targets.forEach(el => el.classList.remove('in-view', 'waiting'));
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (photo && copy) {
        photo.style.translate = copy.style.translate = copy.style.opacity = '';
      }
      return;
    }
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const el = entry.target;
        if (!entry.isIntersecting) {
          const above = entry.boundingClientRect.bottom <= 0;
          el.style.setProperty('--rise', above ? '-22px' : '36px');
          el.classList.add('in-view', 'waiting');
        } else if (entry.intersectionRatio >= .06) {
          el.classList.remove('waiting');
        }
      }
    }, {threshold:[0, .06]});
    targets.forEach(el => observer.observe(el));
    if (photo && copy) {
      window.addEventListener('scroll', schedule, {passive:true});
      window.addEventListener('resize', schedule, {passive:true});
      schedule();
    }
  }
  preference.addEventListener('change', configure);
  configure();
}
if ('IntersectionObserver' in window) setupScrollMotion();
