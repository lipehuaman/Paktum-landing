(() => {
  const explorer = document.querySelector('.ref-explorer');
  if (!explorer) return;
  const viewport = explorer.querySelector('.ref-badge-viewport');
  const stage = explorer.querySelector('.ref-stage');
  const map = explorer.querySelector('.map-card');
  const rows = Array.from(explorer.querySelectorAll('.logo-card'));
  const dots = Array.from(explorer.querySelectorAll('.map-dot'));
  if (!rows.length || !viewport || !stage) return;
  // The info card lives under the section heading, not over the map.
  const popup = explorer.closest('.map-band').querySelector('.ref-info');
  const prompt = popup.parentElement.querySelector('.map-sub');
  const close = popup.querySelector('.ref-info-close');
  const selection = explorer.querySelector('.ref-map-selection');
  const status = explorer.querySelector('.ref-badge-status');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clubs = new Map(rows.map(row => {
    const dot = dots.find(item => item.dataset.club === row.dataset.club);
    const title = dot?.querySelector('title')?.textContent || '';
    return [row.dataset.club, {
      row, dot, name: row.getAttribute('aria-label'),
      city: title.split(' – ').slice(1).join(' – ')
    }];
  }));
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const badgeSize = 76;
  let edges = [];
  let points = [];
  let positions = [];
  let width = 0;
  let height = 0;
  let mapWidth = 0;
  let mapHeight = 0;
  let fit = 1;
  let compact = false;
  let group = 0;
  const groupSize = 12;
  const navigation = Array.from(explorer.querySelectorAll('[data-direction]'));
  navigation.forEach(button => { button.dataset.organisationLabel = button.getAttribute('aria-label'); });
  let selected = null;
  let current = 0;
  let opener = null;
  let gesture = null;
  let suppressClickUntil = 0;
  let motion = 0;
  let hoverActive = false;
  let camera = { x: 0, y: 0 };
  let target = { x: 0, y: 0 };
  let resting = { x: 0, y: 0 };

  rows.forEach((row, i) => {
    row.setAttribute('aria-pressed', 'false');
    row.setAttribute('aria-expanded', 'false');
    row.setAttribute('aria-controls', popup.id);
    row.setAttribute('aria-haspopup', 'dialog');
    row.tabIndex = i === 0 ? 0 : -1;
    row.querySelectorAll('img').forEach(img => { img.draggable = false; });
  });

  function stopMotion() {
    cancelAnimationFrame(motion);
    motion = 0;
    target = { ...camera };
  }

  function keepMapClear(node) {
    const rx = mapWidth / 2 + node.r + 12;
    const ry = mapHeight / 2 + node.r + 12;
    const distance = Math.hypot(node.x / rx, node.y / ry);
    if (distance < 1) {
      if (distance < .001) node.y = -ry;
      else { node.x /= distance; node.y /= distance; }
    }
  }

  function separate(nodes) {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        let dx = b.x - a.x, dy = b.y - a.y;
        let distance = Math.hypot(dx, dy);
        if (distance < .001) { dx = .01; dy = .01; distance = Math.hypot(dx, dy); }
        const minimum = (a.r + b.r) * 1.12;
        if (distance >= minimum) continue;
        const correction = (minimum - distance) / distance * .5;
        a.x -= dx * correction; a.y -= dy * correction;
        b.x += dx * correction; b.y += dy * correction;
      }
    }
  }

  function render() {
    const nodes = points.map((point, index) => {
      const x = point.x + camera.x;
      const y = point.y + camera.y;
      const relativeDistance = Math.hypot(x, y) / point.orbit;
      const radius = point.radius * clamp(1 + (1 - relativeDistance) * .7, .72, 1.2);
      return { index, x, y, ax: x, ay: y, r: radius };
    }).filter(node => !rows[node.index].hidden);
    // Size and spacing use the same metric: neighbouring centres are 1.18 times
    // their combined radii apart. Relaxing the lattice keeps small edge badges
    // packed, unlike shrinking circles on a fixed grid. The map is an obstacle.
    for (let iteration = 0; iteration < 40; iteration++) {
      edges.forEach(([a, b]) => {
        const first = nodes[a], second = nodes[b];
        if (!first || !second) return;
        const dx = second.x - first.x, dy = second.y - first.y;
        const distance = Math.hypot(dx, dy) || 1;
        const correction = (distance - (first.r + second.r) * 1.18) / distance * .27;
        first.x += dx * correction; first.y += dy * correction;
        second.x -= dx * correction; second.y -= dy * correction;
      });
      nodes.forEach(node => {
        node.x += (node.ax - node.x) * .012;
        node.y += (node.ay - node.y) * .012;
        keepMapClear(node);
      });
      separate(nodes);
    }
    // Resolve crowded areas after the springs settle, without anchor forces
    // pulling badges back into one another while the pointer moves.
    for (let iteration = 0; iteration < 28; iteration++) {
      nodes.forEach(keepMapClear);
      separate(nodes);
    }
    positions = Array(rows.length).fill(null);
    nodes.forEach(node => {
      positions[node.index] = node;
      const row = rows[node.index];
      row.style.transform = `translate3d(${width / 2 + node.x - badgeSize / 2}px, ${height / 2 + node.y - badgeSize / 2}px, 0) scale(${node.r * 2 / badgeSize})`;
      row.style.zIndex = row.dataset.club === selected ? '3' : '1';
    });
  }

  function moveTo(x, y, animate = true) {
    // The ring stays inside its frame; pointer movement gently shifts the lens.
    target = { x: clamp(x, -22 * fit, 22 * fit), y: clamp(y, -22 * fit, 22 * fit) };
    if (!animate || reducedMotion.matches) {
      cancelAnimationFrame(motion);
      motion = 0;
      camera = { ...target };
      render();
      return;
    }
    if (motion) return;
    let previous = performance.now();
    function frame(now) {
      const ease = 1 - Math.exp(-Math.min(40, now - previous) / 75);
      previous = now;
      camera.x += (target.x - camera.x) * ease;
      camera.y += (target.y - camera.y) * ease;
      if (Math.hypot(target.x - camera.x, target.y - camera.y) < .12) {
        camera = { ...target };
        motion = 0;
      } else motion = requestAnimationFrame(frame);
      render();
    }
    motion = requestAnimationFrame(frame);
  }

  function setCurrent(index) {
    current = index;
    rows.forEach((row, i) => { row.tabIndex = i === index ? 0 : -1; });
    status.textContent = compact
      ? `${group * groupSize + 1}–${Math.min((group + 1) * groupSize, rows.length)} / ${rows.length}`
      : `${String(index + 1).padStart(2, '0')} / ${rows.length}`;
  }

  function preview(id) {
    [...rows, ...dots].forEach(item => item.classList.toggle('is-preview', item.dataset.club === id));
  }

  // Closing the card also clears the selection, so the map goes back to
  // having no lit location.
  function closePopup(restoreFocus = false) {
    const wasOpen = !popup.hidden;
    popup.hidden = true;
    prompt.hidden = false;
    selected = null;
    [...rows, ...dots].forEach(item => {
      item.classList.remove('is-active');
      item.setAttribute('aria-pressed', 'false');
      item.setAttribute('aria-expanded', 'false');
    });
    if (wasOpen) selection.textContent = selection.dataset.prompt;
    if (restoreFocus && wasOpen && opener) opener.focus({ preventScroll: true });
  }

  function reveal(index) {
    if (compact && Math.floor(index / groupSize) !== group) {
      group = Math.floor(index / groupSize);
      resize();
    }
  }

  function select(id, source) {
    const club = clubs.get(id);
    if (!club) return;
    stopMotion();
    hoverActive = false;
    selected = id;
    opener = source || club.row;
    const index = rows.indexOf(club.row);
    setCurrent(index);
    reveal(index);
    preview(null);
    [...rows, ...dots].forEach(item => {
      const active = item.dataset.club === id;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
      item.setAttribute('aria-expanded', String(active));
    });
    selection.textContent = [club.name, club.city].filter(Boolean).join(' · ');
    popup.querySelector('.ref-info-name').textContent = club.name;
    popup.querySelector('.ref-info-location').textContent = club.city;
    const logo = club.row.firstElementChild.cloneNode(true);
    logo.querySelectorAll('img').forEach(img => { img.alt = ''; });
    if (logo.tagName === 'IMG') logo.alt = '';
    popup.querySelector('.ref-info-logo').replaceChildren(logo);
    popup.hidden = false;
    prompt.hidden = true;
    // Replay the entrance animation when switching straight to another club
    popup.classList.remove('is-entering');
    void popup.offsetWidth;
    popup.classList.add('is-entering');
    render();
    if (source?.matches(':focus-visible')) close.focus({ preventScroll: true });
  }

  [...rows, ...dots].forEach(item => {
    const id = item.dataset.club;
    item.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch' && !gesture?.dragged) preview(id);
    });
    item.addEventListener('pointerleave', () => preview(null));
    item.addEventListener('focus', () => preview(id));
    item.addEventListener('blur', () => preview(null));
    item.addEventListener('click', event => {
      if (performance.now() < suppressClickUntil && event.detail !== 0) return;
      select(id, item);
    });
  });
  rows.forEach((row, index) => {
    row.addEventListener('focus', () => {
      setCurrent(index);
      if (row.matches(':focus-visible') && !gesture) {
        stopMotion();
        reveal(index);
      }
    });
    row.addEventListener('keydown', event => {
      const vectors = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] };
      let next = index;
      if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = rows.length - 1;
      else if (vectors[event.key]) {
        const [dx,dy] = vectors[event.key];
        let best = Infinity;
        positions.forEach((point, i) => {
          if (!point) return;
          const x = point.x - positions[index].x, y = point.y - positions[index].y;
          if (x * dx + y * dy < 1) return;
          const score = Math.hypot(x,y) + Math.abs(x * dy - y * dx) * 2;
          if (score < best) { best = score; next = i; }
        });
      } else return;
      event.preventDefault();
      closePopup();
      reveal(next);
      rows[next].focus({ preventScroll: true });
    });
  });
  dots.forEach(dot => {
    dot.setAttribute('role', 'button');
    dot.setAttribute('aria-label', dot.querySelector('title')?.textContent || clubs.get(dot.dataset.club)?.name);
    dot.setAttribute('aria-pressed', 'false');
    dot.setAttribute('aria-expanded', 'false');
    dot.setAttribute('aria-controls', popup.id);
    dot.setAttribute('aria-haspopup', 'dialog');
    dot.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        select(dot.dataset.club, dot);
      }
    });
  });

  stage.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || event.buttons || gesture || !popup.hidden || reducedMotion.matches) return;
    const box = viewport.getBoundingClientRect();
    hoverActive = true;
    moveTo((event.clientX - box.x - width / 2) / width * 38,
      (event.clientY - box.y - height / 2) / height * 38);
  });
  stage.addEventListener('pointerleave', () => {
    if (!hoverActive || gesture || !popup.hidden) return;
    hoverActive = false;
    moveTo(resting.x, resting.y);
  });
  viewport.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || !popup.hidden) return;
    stopMotion();
    hoverActive = false;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, camera: { ...camera }, dragged: false };
  });
  viewport.addEventListener('pointermove', event => {
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    if (!gesture.dragged && Math.hypot(dx,dy) < 7) return;
    if (!gesture.dragged) {
      gesture.dragged = true;
      viewport.setPointerCapture(event.pointerId);
      viewport.classList.add('is-dragging');
      preview(null);
    }
    moveTo(gesture.camera.x + dx * .16, gesture.camera.y + dy * .16, false);
    resting = { ...camera };
  });
  function finishGesture(event) {
    // Touch starts with implicit capture on the badge. Transferring capture to
    // the viewport must not be mistaken for the end of the swipe.
    if (event.type === 'lostpointercapture' && event.target !== viewport) return;
    if (!gesture || gesture.id !== event.pointerId) return;
    const ended = gesture;
    const dragged = ended.dragged;
    gesture = null;
    viewport.classList.remove('is-dragging');
    if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
    if (dragged) {
      suppressClickUntil = performance.now() + 400;
      if (compact && event.type === 'pointerup' && Math.abs(event.clientX - ended.x) > 45) {
        changeGroup(event.clientX < ended.x ? 1 : -1);
      } else {
        resting = { x: 0, y: 0 };
        moveTo(0, 0);
      }
    }
  }
  window.addEventListener('pointerup', finishGesture);
  window.addEventListener('pointercancel', finishGesture);
  viewport.addEventListener('lostpointercapture', finishGesture);
  viewport.addEventListener('dragstart', event => event.preventDefault());
  viewport.addEventListener('click', event => {
    if (performance.now() < suppressClickUntil && event.detail !== 0) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  close.addEventListener('click', () => closePopup(true));
  document.addEventListener('pointerdown', event => {
    if (!popup.contains(event.target) && !event.target.closest('.logo-card, .map-dot')) closePopup();
    if (!stage.contains(event.target)) stopMotion();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !popup.hidden) {
      stopMotion();
      closePopup(true);
    }
  });
  function changeGroup(delta) {
    closePopup();
    preview(null);
    group = (group + delta + Math.ceil(rows.length / groupSize)) % Math.ceil(rows.length / groupSize);
    current = group * groupSize;
    camera = { x: 0, y: 0 };
    resting = { ...camera };
    stopMotion();
    resize();
    setCurrent(current);
  }
  navigation.forEach(button => {
    button.addEventListener('click', () => {
      const delta = button.dataset.direction === 'next' ? 1 : -1;
      if (compact) { changeGroup(delta); return; }
      const index = (current + delta + rows.length) % rows.length;
      select(rows[index].dataset.club, button);
    });
  });
  explorer.querySelector('.ref-reset').addEventListener('click', () => {
    if (compact) { changeGroup(-group); return; }
    closePopup();
    preview(null);
    hoverActive = false;
    resting = { x: 0, y: 0 };
    moveTo(0,0);
  });
  function resize() {
    width = viewport.clientWidth;
    height = viewport.clientHeight;
    mapWidth = map.clientWidth;
    mapHeight = map.clientHeight;
    const wasCompact = compact;
    compact = matchMedia('(max-width: 700px)').matches;
    if (wasCompact !== compact) group = Math.floor(current / groupSize);
    const diameter = Math.min(width, height);
    fit = diameter / 560;
    points = rows.map((row, i) => {
      row.hidden = compact && Math.floor(i / groupSize) !== group;
      const inner = i < groupSize;
      const count = compact || inner ? groupSize : rows.length - groupSize;
      const index = compact ? i % groupSize : inner ? i : i - groupSize;
      // The map takes ~54% of the stage, so the inner ring sits just outside
      // it with slightly smaller badges, leaving room for the outer ring.
      const orbit = diameter * (compact ? .382 : inner ? .335 : .425);
      const angle = index / count * Math.PI * 2 - Math.PI / 2 + (!compact && !inner ? Math.PI / count : 0);
      return {
        x: Math.cos(angle) * orbit, y: Math.sin(angle) * orbit,
        orbit, radius: orbit * Math.sin(Math.PI / count) / 1.18 * (!compact && inner ? .78 : 1)
      };
    });
    edges = [];
    const visible = points.filter((_, i) => !rows[i].hidden);
    visible.forEach((a, i) => visible.forEach((b, j) => {
      if (j > i && Math.hypot(a.x - b.x, a.y - b.y) < (a.radius + b.radius) * 1.4) edges.push([i, j]);
    }));
    navigation.forEach(button => {
      const label = compact ? button.dataset.groupLabel : button.dataset.organisationLabel;
      button.setAttribute('aria-label', label);
      button.title = label;
    });
    setCurrent(current);
    render();
  }
  explorer.classList.add('is-ready');
  setCurrent(0);
  selection.textContent = selection.dataset.prompt;
  new ResizeObserver(resize).observe(viewport);
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) { stopMotion(); render(); } });
  resize();
})();
(() => {
  const section = document.querySelector('.voices');
  if (!section || section.hidden) return;
  const windowEl = section.querySelector('.voices-window');
  const track = section.querySelector('.voices-track');
  const cards = [...track.children];
  const pause = section.querySelector('[data-voice-pause]');
  const status = section.querySelector('.voices-status');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let step = 1;
  let cycle = 1;
  let position = 0;
  let frame = null;
  let previousTime = null;
  let visible = false;
  let hovered = false;
  let focused = false;
  let paused = false;
  let pointerStart = null;
  let movement = null;
  let dragged = false;
  let modalOpen = false;

  // Long testimonials show only their first paragraph in the card, so they
  // don't stretch every card in the row; "weiterlesen" opens the full text in
  // a floating dialog. Runs before the loop copies are made so they get it too.
  const dialog = document.createElement('dialog');
  dialog.className = 'voice-modal';
  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.className = 'voice-modal-close';
  closeButton.setAttribute('aria-label', section.dataset.closeLabel || 'Close');
  closeButton.innerHTML = '<span aria-hidden="true">×</span>';
  closeButton.addEventListener('click', () => dialog.close());
  cards.forEach((card, index) => {
    if (card.querySelectorAll('blockquote p').length < 2) return;
    card.classList.add('has-more');
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'voice-more';
    more.dataset.voiceMore = index;
    more.setAttribute('aria-haspopup', 'dialog');
    more.innerHTML = `${section.dataset.moreLabel || 'Weiterlesen'}<span aria-hidden="true">→</span>`;
    card.querySelector('blockquote').after(more);
  });
  function openVoice(index) {
    const card = cards[index].cloneNode(true);
    card.removeAttribute('id');
    card.removeAttribute('aria-label');
    card.removeAttribute('aria-roledescription');
    card.classList.remove('has-more');
    card.querySelector('.voice-more')?.remove();
    dialog.replaceChildren(card, closeButton);
    dialog.setAttribute('aria-label', cards[index].querySelector('.voice-club').textContent);
    document.body.append(dialog);
    dialog.showModal();
    modalOpen = true;
    syncPlayback();
  }
  dialog.addEventListener('close', () => { modalOpen = false; syncPlayback(); });
  // A click on the backdrop lands on the dialog element itself
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  // Copies on both sides keep the same club sequence visible across the loop seam.
  function copies() {
    const fragment = document.createDocumentFragment();
    cards.forEach(card => {
      const clone = card.cloneNode(true);
      clone.removeAttribute('id');
      clone.setAttribute('aria-hidden', 'true');
      clone.inert = true;
      fragment.append(clone);
    });
    return fragment;
  }
  track.prepend(copies());
  track.append(copies());
  section.classList.add('is-enhanced');

  function normalize(value) { return ((value % cycle) + cycle) % cycle; }
  function render() {
    track.style.transform = `translate3d(${-cycle - normalize(position)}px, 0, 0)`;
    const index = Math.floor((normalize(position) + .5) / step) % cards.length;
    section.querySelector('[data-voice-current]').textContent = String(index + 1).padStart(2, '0');
  }
  function measure() {
    const oldStep = step;
    step = cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap);
    cycle = step * cards.length;
    position *= step / oldStep;
    if (movement) {
      movement.from *= step / oldStep;
      movement.to *= step / oldStep;
    }
    render();
  }
  function canPlay() {
    return visible && !hovered && !focused && !paused && !modalOpen && !document.hidden && !reducedMotion.matches && pointerStart === null;
  }
  function tick(time) {
    frame = null;
    const delta = previousTime === null ? 0 : Math.min(time - previousTime, 64);
    previousTime = time;
    if (movement) {
      movement.elapsed += delta;
      const progress = Math.min(movement.elapsed / 650, 1);
      position = movement.from + (movement.to - movement.from) * (1 - Math.pow(1 - progress, 3));
      if (progress === 1) { position = normalize(position); movement = null; }
    } else if (canPlay()) {
      position = normalize(position + delta * .024);
    }
    render();
    updateHover();
    if (movement || canPlay()) frame = requestAnimationFrame(tick);
    else previousTime = null;
  }
  // Hover is resolved geometrically: the cloned cards are inert, so they never receive mouse events.
  let mouse = null;
  function updateHover() {
    hovered = mouse !== null && [...track.children].some(card => {
      const rect = card.getBoundingClientRect();
      return mouse.x >= rect.left && mouse.x <= rect.right && mouse.y >= rect.top && mouse.y <= rect.bottom;
    });
  }
  function syncPlayback() {
    pause.disabled = reducedMotion.matches;
    pause.setAttribute('aria-label', paused ? pause.dataset.playLabel : pause.dataset.pauseLabel);
    pause.querySelector('[data-pause-icon]').toggleAttribute('hidden', paused);
    pause.querySelector('[data-play-icon]').toggleAttribute('hidden', !paused);
    if ((movement || canPlay()) && frame === null) frame = requestAnimationFrame(tick);
    else if (!movement && !canPlay() && frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
      previousTime = null;
    }
  }
  function advance(direction) {
    const from = movement ? movement.to : position;
    const target = direction > 0 ? (Math.floor((from + 1) / step) + 1) * step : (Math.ceil((from - 1) / step) - 1) * step;
    if (reducedMotion.matches) { position = normalize(target); movement = null; render(); }
    else movement = { from: position, to: target, elapsed: 0 };
    const index = Math.round(normalize(target) / step) % cards.length;
    status.textContent = `${index + 1} / ${cards.length}. ${cards[index].querySelector('.voice-club').textContent}. ${cards[index].querySelector('blockquote').textContent}`;
    syncPlayback();
  }
  section.querySelector('[data-voice-prev]').addEventListener('click', () => advance(-1));
  section.querySelector('[data-voice-next]').addEventListener('click', () => advance(1));
  pause.addEventListener('click', () => { paused = !paused; syncPlayback(); });
  windowEl.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    mouse = { x: event.clientX, y: event.clientY };
    updateHover();
    syncPlayback();
  });
  windowEl.addEventListener('pointerleave', () => { mouse = null; hovered = false; syncPlayback(); });
  // Only keyboard focus pauses; a mouse click on the arrows should not leave the carousel stopped.
  section.addEventListener('focusin', event => { focused = event.target.matches(':focus-visible'); syncPlayback(); });
  section.addEventListener('focusout', event => {
    if (!section.contains(event.relatedTarget)) { focused = false; syncPlayback(); }
  });
  section.addEventListener('keydown', event => {
    if (!event.target.closest('button') || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    advance(event.key === 'ArrowRight' ? 1 : -1);
  });
  windowEl.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    pointerStart = { x: event.clientX, y: event.clientY };
    dragged = false;
    windowEl.setPointerCapture(event.pointerId);
    syncPlayback();
  });
  windowEl.addEventListener('pointerup', event => {
    if (!pointerStart) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    pointerStart = null;
    dragged = Math.hypot(dx, dy) > 8;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) advance(dx < 0 ? 1 : -1);
    syncPlayback();
  });
  // Pointer capture (for swiping) retargets clicks to the window, and the loop
  // copies are inert, so "weiterlesen" is hit-tested geometrically — the same way
  // hover is. Keyboard activation still targets the button directly.
  windowEl.addEventListener('click', event => {
    let more = event.target.closest('.voice-more');
    if (!more && event.detail !== 0 && !dragged) {
      more = [...track.querySelectorAll('.voice-more')].find(button => {
        const rect = button.getBoundingClientRect();
        return event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
      });
    }
    if (more) openVoice(Number(more.dataset.voiceMore));
  });
  windowEl.addEventListener('pointercancel', () => { pointerStart = null; syncPlayback(); });
  document.addEventListener('visibilitychange', syncPlayback);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && movement) { position = normalize(movement.to); movement = null; render(); }
    syncPlayback();
  });
  new ResizeObserver(measure).observe(windowEl);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      syncPlayback();
    }, { threshold: .15 }).observe(section);
  } else visible = true;
  measure();
  syncPlayback();
})();
