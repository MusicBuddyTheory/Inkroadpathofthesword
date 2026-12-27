// Touch layer. Loads after main.js and feeds the same handlers the keyboard uses.
(() => {
  const root = document.getElementById('touch'), stick = document.getElementById('stick'), knob = stick.firstElementChild;

  // ---- detection and manual override: ?touch=1 | ?touch=0, or F2 to toggle
  const auto = () => matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent) ||
    ('ontouchstart' in window && Math.min(innerWidth, innerHeight) < 600);
  const forced = new URLSearchParams(location.search).get('touch');
  let manual = forced === null ? null : forced === '1';
  const enabled = () => manual ?? auto();
  const apply = () => { document.body.classList.toggle('touch', enabled()); releaseAll(); };

  // ---- input bridge
  const key = (type, code) => dispatchEvent(new KeyboardEvent(type, { code, bubbles: true, cancelable: true }));
  const move = { id: null, x: 0, y: 0 };
  const buttons = new Map();   // touch.identifier -> button element
  let look = null, aiming = null;

  const down = b => {
    b.classList.add('on');
    if (b.dataset.key) key('keydown', b.dataset.key);
    else if (b.dataset.zoom) dispatchEvent(new WheelEvent('wheel', { deltaY: +b.dataset.zoom, cancelable: true }));
    else if (playing && !talk && !wheel) press = performance.now();   // tap = slash, hold = overhead
  };
  const up = b => {
    b.classList.remove('on');
    if (b.dataset.key) key('keyup', b.dataset.key);
    else if (b.dataset.attack !== undefined) letGo();
  };

  function steer(t) {
    const r = stick.getBoundingClientRect(), max = r.width / 2;
    let dx = (t.clientX - r.left - max) / max, dy = (t.clientY - r.top - max) / max;
    const len = Math.hypot(dx, dy);
    if (len > 1) { dx /= len; dy /= len; }
    const dead = 0.18;
    move.x = len < dead ? 0 : dx; move.y = len < dead ? 0 : dy;
    knob.style.transform = `translate(${dx * max * 0.6}px, ${dy * max * 0.6}px)`;
  }
  function stopStick() { move.id = null; move.x = move.y = 0; knob.style.transform = ''; stick.classList.remove('on'); }
  function releaseAll() { buttons.forEach(up); buttons.clear(); stopStick(); look = aiming = null; }

  // movement is analog, merged with the gamepad reader; pushing the stick to the rim sprints
  const pad0 = pad;
  pad = dt => {
    const g = pad0(dt);
    if (move.id === null) return g;
    return { x: move.x, y: move.y, run: g.run || Math.hypot(move.x, move.y) > 0.95 };
  };

  // ---- multi-touch, one role per identifier
  addEventListener('touchstart', e => {
    if (!enabled() || !playing) return;
    for (const t of e.changedTouches) {
      const el = t.target, b = el.closest && el.closest('#touch button');
      if (b) { buttons.set(t.identifier, b); down(b); }
      else if (stick.contains(el) && move.id === null) { move.id = t.identifier; stick.classList.add('on'); steer(t); }
      else if (el === renderer.domElement) {
        if (wheel) { aiming = t.identifier; aim(t.clientX - innerWidth / 2, t.clientY - innerHeight / 2); }
        else if (!look) look = { id: t.identifier, x: t.clientX, y: t.clientY };
      } else continue;              // menus and dialogue keep normal taps
      e.preventDefault();           // no scrolling, no fake mouse click
    }
  }, { passive: false });

  addEventListener('touchmove', e => {
    if (!enabled() || !playing) return;
    for (const t of e.changedTouches) {
      if (t.identifier === move.id) steer(t);
      else if (t.identifier === aiming) aim(t.clientX - innerWidth / 2, t.clientY - innerHeight / 2);
      else if (look && t.identifier === look.id) {
        yaw -= (t.clientX - look.x) * 0.006;
        pitch = Math.max(-0.35, Math.min(1.35, pitch + (t.clientY - look.y) * 0.004));
        look.x = t.clientX; look.y = t.clientY;
      } else if (!buttons.has(t.identifier)) continue;
      e.preventDefault();
    }
  }, { passive: false });

  const end = e => {
    for (const t of e.changedTouches) {
      const b = buttons.get(t.identifier);
      if (b) { up(b); buttons.delete(t.identifier); }   // released even if the finger slid away
      if (t.identifier === move.id) stopStick();
      if (look && t.identifier === look.id) look = null;
      if (t.identifier === aiming) { aiming = null; pickWheel(); }
    }
  };
  addEventListener('touchend', end);
  addEventListener('touchcancel', end);
  addEventListener('blur', releaseAll);
  addEventListener('orientationchange', releaseAll);
  document.addEventListener('visibilitychange', () => document.hidden && releaseAll());
  addEventListener('keydown', e => { if (e.code === 'F2') { manual = !enabled(); apply(); } });
  root.addEventListener('contextmenu', e => e.preventDefault());

  // keep name labels out from under the thumbs
  const cull0 = cullTags;
  cullTags = () => {
    cull0();
    if (!enabled()) return;
    for (const [, d] of tags) {
      const x = parseFloat(d.style.left) / 100 * innerWidth, y = parseFloat(d.style.top) / 100 * innerHeight;
      if ((x > innerWidth - 230 && y > innerHeight - 310) || (x < 180 && y > innerHeight - 200)) d.style.display = 'none';
    }
  };
  apply();
})();
