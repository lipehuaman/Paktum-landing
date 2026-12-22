/* Feature videos: load and play only while visible, always start muted.
   Buttons: sound (clips with a voice-over only), play/pause and full screen. */
(() => {
  const T = {
    de: { play: 'Video abspielen', pause: 'Video pausieren', on: 'Ton einschalten', off: 'Ton ausschalten', full: 'Vollbild', exit: 'Vollbild beenden' },
    en: { play: 'Play video', pause: 'Pause video', on: 'Turn sound on', off: 'Turn sound off', full: 'Full screen', exit: 'Exit full screen' },
    es: { play: 'Reproducir vídeo', pause: 'Pausar vídeo', on: 'Activar sonido', off: 'Quitar sonido', full: 'Pantalla completa', exit: 'Salir de pantalla completa' }
  }[document.documentElement.lang.slice(0, 2)] || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const videos = [...document.querySelectorAll('video[data-src]')];
  const stopped = new WeakSet(); // paused by the visitor: do not restart on scroll
  const load = v => { if (!v.src) v.src = v.dataset.src; };
  const play = v => { load(v); v.play().catch(() => sync(v)); };
  const label = (b, text) => { b.setAttribute('aria-label', text); b.title = text; };

  function sync(v) {
    const box = v.closest('.win'), playBtn = box.querySelector('.vplay'), mute = box.querySelector('.vmute'), full = box.querySelector('.vfull');
    const isFull = document.fullscreenElement === box;
    playBtn.classList.toggle('paused', v.paused);
    label(playBtn, v.paused ? T.play : T.pause);
    if (mute) { mute.classList.toggle('on', !v.muted); label(mute, v.muted ? T.on : T.off); }
    full.classList.toggle('on', isFull);
    label(full, isFull ? T.exit : T.full);
    v.loop = v.muted; // with sound the clip plays once
  }

  videos.forEach(v => {
    const box = v.closest('.win'), mute = box.querySelector('.vmute'), full = box.querySelector('.vfull');
    ['play', 'pause', 'volumechange'].forEach(e => v.addEventListener(e, () => sync(v)));
    v.addEventListener('ended', () => stopped.add(v));
    box.querySelector('.vplay').addEventListener('click', () => {
      if (v.paused) { stopped.delete(v); play(v); } else { stopped.add(v); v.pause(); }
    });
    mute?.addEventListener('click', () => {
      const on = v.muted;
      if (on) {
        videos.forEach(o => { if (o !== v) o.muted = true; });
        if (v.readyState) v.currentTime = 0; // hear the text from the start
      }
      v.muted = !on;
      if (on) { stopped.delete(v); play(v); }
    });
    if (!document.fullscreenEnabled && !v.webkitEnterFullscreen) full.hidden = true;
    full.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (box.requestFullscreen) box.requestFullscreen().catch(() => {});
      else { play(v); v.webkitEnterFullscreen(); } // iPhone: the system player
    });
  });
  document.addEventListener('fullscreenchange', () => videos.forEach(sync));

  if (reduce || !('IntersectionObserver' in window)) {
    videos.forEach(v => { v.preload = 'metadata'; load(v); sync(v); });
    return;
  }
  const seen = new IntersectionObserver(entries => entries.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) { load(v); if (!stopped.has(v)) play(v); }
    else if (!v.paused && document.fullscreenElement !== v.closest('.win')) v.pause();
  }), { threshold: .35, rootMargin: '200px 0px 0px 0px' });
  videos.forEach(v => seen.observe(v));
})();
