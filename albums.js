'use strict';

(() => {
  const baby = id => 'https://images.pexels.com/photos/' + id + '/pexels-photo-' + id + '.jpeg?auto=compress&cs=tinysrgb&w=1800';
  const albums = {
    'wedding-work': [
      ['assets/wedding-01.jpg', 'Under the canopy', 'Newlyweds walking beneath a canopy of flowers'],
      ['assets/wedding-02.jpg', 'A shower of petals', 'The couple surrounded by pink flowers at the mandap'],
      ['assets/wedding-03.jpg', 'Among the palms', 'A wedding portrait beneath palm trees']
    ],
    'prewedding-work': [
      ['assets/prewedding-04.jpeg', 'Chandelier light', 'A couple beneath glowing chandeliers'],
      ['assets/prewedding-05.jpeg', 'On the steps', 'A couple in red on a white staircase'],
      ['assets/prewedding-01.jpeg', 'A quiet moment', 'A side portrait in a red sari against a dark backdrop'],
      ['assets/prewedding-02.jpeg', 'Red and gold', 'A bridal portrait against golden lights'],
      ['assets/prewedding-03.jpeg', 'After dusk', 'A seated portrait beneath chandeliers']
    ],
    'baby-work': [
      [baby(18746670), 'Little traditions', 'Baby portrait in soft light'],
      [baby(18746671), 'A tiny smile', 'Baby with a bow'],
      [baby(18287869), 'Curiosity', 'A curious glance from a baby'],
      [baby(30484169), 'In warm light', 'A baby in profile'],
      [baby(19794727), 'In good hands', 'Baby portrait with family']
    ]
  };
  const select = selector => document.querySelector(selector);
  const tabs = [...document.querySelectorAll('.albums a')];
  const stage = select('.stage');
  const sheet = select('.proofs');
  const mode = select('#viewMode');
  const viewer = select('#viewer');
  const thumbs = select('.thumbs');
  const feature = select('.featured');
  const previous = select('.previous');
  const following = select('.following');
  const count = n => String(n).padStart(2, '0');
  let photos, current, albumName;
  const wrap = index => (index + photos.length) % photos.length;

  function setPhoto(img, index) {
    const [source, , alt] = photos[index];
    img.toggleAttribute('data-remote-photo', source.startsWith('https:'));
    if (img.getAttribute('src') !== source) img.src = source;
    img.alt = alt;
  }

  function show(index) {
    current = wrap(index);
    const before = wrap(current - 1);
    const after = wrap(current + 1);
    setPhoto(previous.querySelector('img'), before);
    setPhoto(following.querySelector('img'), after);
    previous.querySelector('span').textContent = count(before + 1);
    following.querySelector('span').textContent = count(after + 1);
    const focal = feature.querySelector('img');
    focal.getAnimations().forEach(animation => animation.cancel());
    setPhoto(focal, current);
    if (!stage.hidden && !viewer.open && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      focal.animate([{opacity:.4,transform:'scale(1.04)'},{opacity:1,transform:'scale(1)'}], {duration:410,easing:'ease-out'});
    }
    const title = photos[current][1];
    const pos = count(current + 1) + ' / ' + count(photos.length);
    select('.frame-name').textContent = title;
    select('[data-position]').textContent = pos;
    feature.setAttribute('aria-label', 'Open full photograph, ' + title);
    if (viewer.open) {
      setPhoto(viewer.querySelector('.negative img'), current);
      viewer.querySelector('.viewer-name').textContent = albumName + '  ·  ' + pos;
      [...thumbs.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
      const thumb = thumbs.children[current];
      thumbs.scrollLeft = thumb.offsetLeft - (thumbs.clientWidth - thumb.offsetWidth) / 2;
    }
  }

  function openPhoto(index) {
    viewer.showModal();
    document.documentElement.classList.add('viewing');
    show(index);
  }
  function makePrint(index, small) {
    const button = document.createElement('button');
    const image = new Image();
    image.loading = 'lazy';
    setPhoto(image, index);
    button.append(image);
    button.setAttribute('aria-label', (small ? 'Show ' : 'Open ') + photos[index][1]);
    if (!small) {
      const caption = document.createElement('span');
      caption.textContent = count(index + 1) + '   /   ' + photos[index][1];
      button.append(caption);
    }
    button.addEventListener('click', () => small ? show(index) : openPhoto(index));
    return button;
  }
  function chooseAlbum() {
    const tab = tabs.find(link => link.hash === location.hash) || tabs[0];
    if (photos && tab.hasAttribute('aria-current')) return;
    if (viewer.open) viewer.close();
    tabs.forEach(link => {
      if (tab === link) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    });
    photos = albums[tab.hash.slice(1)];
    albumName = tab.textContent;
    stage.setAttribute('aria-label', albumName);
    sheet.replaceChildren(...photos.map((_, i) => makePrint(i, false)));
    thumbs.replaceChildren(...photos.map((_, i) => makePrint(i, true)));
    show(0);
  }
  mode.addEventListener('click', () => {
    stage.hidden = !stage.hidden;
    sheet.hidden = !stage.hidden;
    mode.setAttribute('aria-pressed', String(stage.hidden));
    mode.querySelector('span').textContent = stage.hidden ? 'Album view' : 'All frames';
    mode.querySelector('path').setAttribute('d', stage.hidden ? 'M5 3h14v18H5z' : 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z');
  });
  const step = dir => show(current + dir);
  feature.addEventListener('click', () => openPhoto(current));
  document.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => step(Number(button.dataset.step)));
  });
  arrowKeys(() => viewer.open || (!stage.hidden && stage.getBoundingClientRect().bottom > header.offsetHeight), step);
  swipePhotos(select('.triptych'), step);
  swipePhotos(select('.negative'), step);
  window.addEventListener('hashchange', chooseAlbum);
  chooseAlbum();
})();
