/* Pixel Hata — зимовий ефект.
   1. Меню: сніг звисає знизу, кнопка-сніговик веде до гірки.
   2. Перший екран: гірка із санчатами і сніговик, у якого можна кинути сніжок.
   3. Уся сторінка: сніг лежить на блоках і осипається, чоловічки ходять і лазять, їх можна переносити,
      зі снігу ліпляться сніговики. Кнопки, посилання і форми ефект не перехоплює.
   Сам вмикається 1 грудня і зникає 1 лютого. Перевірити в інший час: ?snow=1 в адресі.
   Прибрати назавжди: видалити рядок <script src="js/snow.js"> зі сторінок. */
(function () {
const month = new Date().getMonth(), season = /[?&]snow=1\b/.test(location.search) || month === 11 || month === 0;
if (!season) return;

/* ===== 1. Кнопка-сніговик у меню ===== */
(function () {
  const css = document.createElement('style');
  css.textContent = `
  .snow-btn { flex: none; margin-left: auto; width: 42px; height: 42px; display: grid; place-items: center; border: 1px solid var(--line2,#3A3D52); border-radius: 50%; }
  .snow-btn:hover { border-color: var(--ink,#F2F3FA); } .snow-btn:focus-visible { outline: 2px solid var(--coral,#FF6A45); outline-offset: 3px; }
  @media (min-width:901px) and (max-width:1240px) { .nav .in { column-gap: 14px; } .links { font-size: 13px; column-gap: 12px; } }
  @media (max-width:520px) { .nav .in { column-gap: 8px; flex-wrap: nowrap; } .snow-btn { width: 38px; height: 38px; } }
  @media (max-width:430px) { .brand .wm-code { font-size: 14px; } }
  @media (max-width:389px) { .brand .wm-code { display: none; } }`;
  document.head.append(css);
  const row = document.querySelector('.nav .in'); if (!row) return;
  const a = document.createElement('a'); a.className = 'snow-btn'; a.href = document.querySelector('.hero') ? '#snow' : 'index.html#snow';
  a.title = 'До сніговика'; a.setAttribute('aria-label', 'До сніговика');
  a.innerHTML = '<svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true"><circle cx="12" cy="20.5" r="6.8" fill="#EDF0FC"/><circle cx="12" cy="11" r="4.8" fill="#fff"/><path d="M8.2 7.2h7.6l-.8-5.4H9z" fill="#FF3D6E"/><path d="M6.4 7.4h11.2" stroke="#FF3D6E" stroke-width="1.6" stroke-linecap="round"/><path d="M8.4 14.8c2.2 1.2 5 1.2 7.2 0" stroke="#7088FF" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="10.3" cy="10.4" r=".8" fill="#0A0B12"/><circle cx="13.7" cy="10.4" r=".8" fill="#0A0B12"/><path d="M12 11.6l-4 1 4 .5z" fill="#FF6A45"/></svg>';
  const cta = row.querySelector(':scope > .btn'); cta ? cta.before(a) : row.append(a);
})();

/* ===== 2. Гірка на першому екрані ===== */
(function () {
  const top = document.querySelector('.hero');
  if (!top || !season) return;

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  const css = document.createElement('style');
  css.textContent = `
  .hero.winter { padding-bottom: 176px; } .hero.winter .pills { padding-bottom: 40px; }
  .winter-spot { position: absolute; left: 0; right: 0; bottom: 0; height: 250px; pointer-events: none; scroll-margin-top: 90px; }
  .hero:not(.winter) .winter-cv, .hero:not(.winter) .winter-tip { display: none; }
  .winter-cv { position: absolute; inset: 0; z-index: 0; width: 100%; height: 100%; touch-action: pan-y; -webkit-user-select: none; user-select: none; }
  .winter-tip { position: absolute; left: 12px; right: 12px; bottom: 7px; z-index: 1; margin: 0; text-align: center; pointer-events: none;
    font-size: 13px; font-weight: 700; color: #2B3A8F; }
  @media (min-width: 700px) { .hero.winter { padding-bottom: 214px; } }`;
  document.head.append(css);
  top.classList.add('winter');
  const spot = document.createElement('div'); spot.className = 'winter-spot'; spot.id = 'snow'; top.append(spot);
  const cv = document.createElement('canvas');
  cv.className = 'winter-cv'; cv.setAttribute('aria-hidden', 'true');
  top.prepend(cv);
  const tip = document.createElement('p');
  tip.className = 'winter-tip'; tip.textContent = 'Киньте сніжок у сніговика або санчата';
  addEventListener('ph-snow', (e) => { top.classList.toggle('winter', e.detail); if (e.detail) resize(); });
  top.append(tip);

  const g = cv.getContext('2d');
  let W = 0, H = 0, S = 0, y0 = 0, K = 1, hits = 0, now = 0, nextSled = .3;
  let flakes = [], bits = [], sleds = [], fallen = [], balls = [], trees = [];
  const man = { gone: 0 };                        // gone > 0 — розсипався, стільки секунд до повернення

  // м'яка сніжинка: один розмитий кружечок, намальований наперед
  const dot = document.createElement('canvas'); dot.width = dot.height = 32;
  { const d = dot.getContext('2d'), r = d.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(246,248,255,.75)'); r.addColorStop(1, 'rgba(246,248,255,0)');
    d.fillStyle = r; d.fillRect(0, 0, 32, 32); }

  const ease = (u) => u * u * (3 - 2 * u);
  const hill = (x) => { const u = clamp(x / W, -.2, 1.2);
    return y0 + S * (.27 + .44 * ease(clamp(u, 0, 1)) - .085 * Math.exp(-Math.pow((u - .56) / .055, 2))); };
  const front = (x) => y0 + S * (.835 + .025 * Math.sin(x / 85 + 1) + .018 * Math.sin(x / 37));
  const manX = () => W * .8;

  function resize() {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height; S = W < 700 ? 176 : 214; y0 = H - S; K = W < 700 ? 1 : 1.25;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({ length: calm ? 0 : clamp(Math.round(W * H / 3800), 34, 130) }, () => ({ x: rnd(0, W), y: rnd(0, H), z: rnd(.35, 1), p: rnd(0, TAU) }));
    trees = [.04, .11, .3, .41, .69, .93, .985].filter((u, i) => W > 500 || i % 2 === 0).map((u, i) => ({ x: u * W, s: (i % 2 ? .8 : 1.1) * K }));
    draw();
  }

  /* ---------- малювання ---------- */
  function circle(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  function line(c, w, pts) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }
  function snowball(x, y, r) {
    const q = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.05);
    q.addColorStop(0, '#ffffff'); q.addColorStop(.6, '#EDF0FC'); q.addColorStop(1, '#A9B4E2'); circle(x, y, r, q);
  }
  function land(fn, c1, c2) {
    const q = g.createLinearGradient(0, y0 + S * .25, 0, H); q.addColorStop(0, c1); q.addColorStop(1, c2);
    g.fillStyle = q; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 6; x += 6) g.lineTo(x, fn(x)); g.lineTo(W, H); g.fill();
  }
  function tree(t) {
    const y = hill(t.x) + 5, s = t.s;
    line('#2A2440', 3 * s, [[t.x, y], [t.x, y - 8 * s]]);
    for (let i = 0; i < 3; i++) {
      const w = (15 - i * 3.6) * s, b = y - (6 + i * 10) * s, h = 17 * s;
      g.fillStyle = ['#27356F', '#2F4084', '#394C99'][i];
      g.beginPath(); g.moveTo(t.x - w, b); g.quadraticCurveTo(t.x, b + 4 * s, t.x + w, b); g.quadraticCurveTo(t.x + w * .25, b - h * .5, t.x, b - h); g.quadraticCurveTo(t.x - w * .25, b - h * .5, t.x - w, b); g.fill();
      g.fillStyle = 'rgba(243,246,255,.9)';
      g.beginPath(); g.moveTo(t.x, b - h); g.quadraticCurveTo(t.x + w * .2, b - h * .55, t.x + w * .55, b - h * .28); g.quadraticCurveTo(t.x, b - h * .5, t.x - w * .5, b - h * .3); g.quadraticCurveTo(t.x - w * .2, b - h * .55, t.x, b - h); g.fill();
    }
  }
  // людина: 0,0 — місце, де сидить; pose: sit | fly | up
  function person(p, pose) {
    const w = Math.sin(now * 9 + p.seed);
    if (pose === 'up') line('#3a2a20', 4.6, [[-2.5, 0], [-3, 10]]), line('#3a2a20', 4.6, [[2.5, 0], [3, 10]]);
    else line('#3a2a20', 4.8, pose === 'fly' ? [[0, -1], [8, 3 + w * 2], [12, -2]] : [[0, -2], [8, -4], [13, 1]]);
    line(p.scarf, 3, [[-1, -13], [-8, -14 + w * 1.6], [-14, -12 - w * 2.4]]);          // шарф на вітрі
    line(p.coat, 10.5, [[0, -4], [1, -10]]);
    if (pose === 'sit') line(p.coat, 4, [[1, -10], [9, -6]]);
    else { line(p.coat, 4, [[1, -10], [9, -17 - w * 2]]); line(p.coat, 4, [[0, -10], [-8, -17 + w * 2]]); }
    circle(2, -19, 5.4, '#f0c9a4');
    g.fillStyle = p.hat; g.beginPath(); g.arc(1.6, -20, 5.9, Math.PI * .97, TAU * .985); g.fill();
    circle(0, -27, 2.4, '#fffaf1'); circle(4.6, -18.6, .8, '#2b1d14');
    if (pose !== 'sit') { g.strokeStyle = '#2b1d14'; g.lineWidth = .9; g.beginPath(); g.arc(4, -17, 1.8, .2, 2); g.stroke(); }
  }
  function sledge() {
    line('#8a5a2b', 2.2, [[-13, 5], [15, 5], [19, 2], [19, -2]]);
    line('#8a5a2b', 1.8, [[-8, 5], [-8, 0]]); line('#8a5a2b', 1.8, [[9, 5], [9, 0]]);
    line('#FFB36B', 3.2, [[-13, 0], [15, 0]]);
  }
  function at(x, y, a, k, fn, alpha) { g.save(); g.globalAlpha = alpha === undefined ? 1 : clamp(alpha, 0, 1); g.translate(x, y); g.rotate(a); g.scale(k, k); fn(); g.restore(); }
  const tilt = (x) => Math.atan2(hill(x + 7) - hill(x - 7), 14);

  function hat() {
    g.fillStyle = '#FF3D6E'; g.beginPath(); g.moveTo(-8, 0); g.lineTo(-6, -14); g.lineTo(6, -14); g.lineTo(8, 0); g.fill();
    g.fillStyle = '#FFB36B'; g.fillRect(-7.7, -5, 15.4, 3.4); line('#FF3D6E', 3, [[-11, 0], [11, 0]]);
  }
  function snowman() {
    const x = manX(), y = front(x) + 5, k = K;
    const grow = (d) => { if (!man.gone) return 1; const t = clamp((1.5 - man.gone - d) / .45, 0, 1); return t <= 0 ? 0 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2); };
    const a = Math.max(0, grow(0)), b = Math.max(0, grow(.3)), c = Math.max(0, grow(.6)), sway = Math.sin(now * 1.3) * .012;
    if (!a) return;
    g.fillStyle = 'rgba(43,58,143,.2)'; g.beginPath(); g.ellipse(x + 5, y, 27 * k * a, 5 * k, 0, 0, TAU); g.fill();
    at(x, y, sway, k, () => {
      snowball(0, -17, 19 * a);
      if (b) { line('#6b4a33', 2, [[11, -44], [25, -53], [29, -51]]); line('#6b4a33', 2, [[25, -53], [26, -59]]); line('#6b4a33', 2, [[-11, -44], [-24, -39], [-28, -42]]);
        snowball(0, -43, 14 * b); circle(1, -47, 1.4, '#3a2719'); circle(1, -40, 1.4, '#3a2719'); }
      if (c) {
        snowball(0, -63, 10.5 * c);
        if (c > .85) {
          line('#7088FF', 4.4, [[-8, -54], [0, -52], [8, -54]]); line('#7088FF', 4, [[5, -53], [8, -42]]);
          circle(-3.6, -65, 1.3, '#2b1d14'); circle(3.6, -65, 1.3, '#2b1d14');
          g.fillStyle = '#e08a3c'; g.beginPath(); g.moveTo(0, -63.6); g.lineTo(-10, -60.5); g.lineTo(0, -60.6); g.fill();
          g.strokeStyle = '#2b1d14'; g.lineWidth = 1; g.beginPath(); g.arc(1, -60.5, 4, .4, 2); g.stroke();
          at(1, -71, .1, 1, hat);
        }
      }
    });
  }

  function draw() {
    g.clearRect(0, 0, W, H);
    const flake = (f) => { const r = 1.6 + f.z * 3.4; g.globalAlpha = .25 + f.z * .6; g.drawImage(dot, f.x - r, f.y - r, r * 2, r * 2); };
    flakes.forEach((f) => { if (f.z < .7) flake(f); }); g.globalAlpha = 1;
    g.fillStyle = 'rgba(112,136,255,.13)'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, y0 + S * (.36 + .09 * Math.sin(x / W * 5 + 2.4))); g.lineTo(W, H); g.fill();
    trees.forEach(tree);
    land(hill, '#F6F8FF', '#AEBBEA');
    for (const s of sleds) at(s.x, s.y - 5 * K, s.a, K, () => { sledge(); if (s.p) s.p.forEach((p, i) => { g.save(); g.translate(i * -9 + (s.p.length > 1 ? 4 : 0), 0); person(p, 'sit'); g.restore(); }); });
    for (const f of fallen) at(f.x, f.y, f.a, K, () => { person(f.p, f.st === 'up' ? 'up' : 'fly'); if (f.st !== 'fly') circle(1, -26, 3.6, '#fffaf1'); }, f.st === 'up' ? f.t / .6 : 1);
    land(front, '#FFFFFF', '#DCE3FA');
    snowman();
    for (const b of bits) {
      if (b.fn) at(b.x, b.y, b.a, K, b.fn, b.t / .6);
      else { g.globalAlpha = clamp(b.t / .5, 0, 1); b.r > 3 ? snowball(b.x, b.y, b.r) : circle(b.x, b.y, b.r, '#fffaf1'); }
    }
    g.globalAlpha = 1;
    for (const b of balls) snowball(b.x, b.y, b.r);
    flakes.forEach((f) => { if (f.z >= .7) flake(f); }); g.globalAlpha = 1;
  }

  /* ---------- рух ---------- */
  const guy = () => ({ coat: pick(['#FF6A45', '#3550F0', '#FF3D6E', '#7A5CE0', '#1E9CC4']), hat: pick(['#FFB36B', '#FF3D6E', '#3BD1FF', '#B49BFF']), scarf: pick(['#FFB36B', '#F2F3FA', '#FF7D5C']), seed: rnd(0, 9) });
  function puff(x, y, n, pow) {
    for (let i = 0; i < n; i++) { const a = rnd(Math.PI, TAU), v = rnd(.3, 1) * pow; bits.push({ x: x + rnd(-3, 3), y: y + rnd(-3, 3), vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(1, 2.8) * K, t: rnd(.4, .9), floor: H + 9 }); }
  }
  function scored() {
    hits++; tip.textContent = 'Влучань: ' + hits;
    if (navigator.vibrate) try { navigator.vibrate(18); } catch (e) {}
  }
  function smash() {
    const x = manX(), y = front(x) + 5, k = K; man.gone = 4.6;
    [[-17, 19, 13], [-43, 14, 10], [-63, 10, 7]].forEach(([dy, r, n]) => {
      for (let i = 0; i < n; i++) { const a = rnd(0, TAU), q = rnd(0, r * .7); bits.push({ x: x + Math.cos(a) * q * k, y: y + (dy + Math.sin(a) * q) * k, vx: Math.cos(a) * rnd(20, 95), vy: rnd(-150, -20) + dy * .5, r: rnd(2.5, r * .42) * k, t: rnd(2.2, 3.1), floor: y + rnd(-3, 8) }); }
    });
    bits.push({ fn: hat, x, y: y - 71 * k, vx: rnd(-50, -20), vy: -210, a: 0, va: -5, t: 3.1, floor: y + 3 });
    bits.push({ fn: () => { g.fillStyle = '#e08a3c'; g.beginPath(); g.moveTo(5, -2); g.lineTo(-6, 0); g.lineTo(5, 2); g.fill(); }, x: x - 5, y: y - 62 * k, vx: rnd(30, 70), vy: -160, a: 0, va: 8, t: 3.1, floor: y + 5 });
    puff(x, y - 40 * k, 26, 150); scored();
  }
  function knock(s) {
    s.p.forEach((p, i) => fallen.push({ p, st: 'fly', x: s.x - i * 9 * K, y: s.y - 14 * K, vx: s.v * .55 - i * 22, vy: -135 - i * 25, a: 0, va: 7 + i * 2, t: 0 }));
    puff(s.x, s.y - 16 * K, 22, 130); s.p = null; scored();
  }
  function arrive(b) {
    const mx = manX(), my = front(mx) + 5;
    if (!man.gone && Math.abs(b.tx - mx) < 24 * K && b.ty > my - 88 * K && b.ty < my + 6) return smash();
    let best = null, bd = 34 * K;
    for (const s of sleds) if (s.p) { const d = Math.hypot(s.x - b.tx, s.y - 15 * K - b.ty); if (d < bd) { bd = d; best = s; } }
    if (best) return knock(best);
    puff(b.tx, b.ty, 12, 80);
  }

  function step(dt) {
    now += dt;
    for (const f of flakes) { f.y += (12 + f.z * 26) * dt; f.x += Math.sin(now * .8 + f.p) * 9 * f.z * dt; if (f.y > H + 5) { f.y = -5; f.x = rnd(0, W); } }
    if (!calm && (nextSled -= dt) <= 0) {
      const p = [guy()]; if (Math.random() < .35) p.push(guy());
      sleds.push({ x: -30, y: 0, a: 0, v: 48 * K, vy: 0, p }); nextSled = rnd(2.4, 4.2) * (W > 900 ? .7 : 1);
    }
    for (const s of sleds) {
      const a = tilt(s.x);
      s.v = clamp(s.v + (Math.sin(a) * 150 - s.v * .16) * dt, 42 * K, 190 * K); s.x += s.v * dt;
      const gy = hill(s.x);
      if (!s.y) s.y = gy;
      s.vy += 420 * dt; const ny = s.y + s.vy * dt;                // на горбочку санчата підстрибують
      if (ny >= gy) { const air = s.vy > 60 && s.fly; s.vy = Math.tan(a) * s.v; s.y = gy; if (air) puff(s.x, gy, 5, 45); s.fly = false; s.a += (a - s.a) * Math.min(1, dt * 12); }
      else { s.y = ny; s.fly = gy - ny > 2; }
    }
    sleds = sleds.filter((s) => s.x < W + 45);
    for (const f of fallen) {
      if (f.st === 'fly') { f.vy += 420 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt; if (f.vy > 0 && f.y >= hill(f.x) - 2) { f.y = hill(f.x) - 1; f.st = 'sit'; f.a = -.15; f.t = 1.1; puff(f.x, f.y, 14, 80); } }
      else { f.t -= dt; if (f.st === 'sit' && f.t <= 0) { f.st = 'up'; f.t = 2; f.a = 0; f.y = hill(f.x) - 8 * K; } }
    }
    fallen = fallen.filter((f) => f.st !== 'up' || f.t > 0);
    for (const b of bits) {
      b.t -= dt; b.vy += 330 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.fn) b.a += b.va * dt;
      if (b.y > b.floor) { b.y = b.floor; b.vy *= -.25; b.vx *= .6; if (b.fn) b.va *= .4; }
    }
    bits = bits.filter((b) => b.t > 0);
    for (const b of balls) { b.t += dt / .3; const t = Math.min(1, b.t); b.x = b.sx + (b.tx - b.sx) * t; b.y = b.sy + (b.ty - b.sy) * t - Math.sin(t * Math.PI) * 34; b.r = (10 - 4.5 * t) * K; if (b.t >= 1) arrive(b); }
    balls = balls.filter((b) => b.t < 1);
    if (man.gone) man.gone = Math.max(0, man.gone - dt);
  }

  // click, а не touchstart: гортання пальцем по шапці працює як звичайно
  cv.addEventListener('click', (e) => {
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (y < y0 - 20 || balls.length > 5) return;
    balls.push({ sx: clamp(W / 2 + (x - W / 2) * .4, 20, W - 20), sy: H + 8, tx: x, ty: y, x, y: H + 8, r: 10 * K, t: 0 });
  });

  let seen = false, raf = 0, last = 0;
  const loop = (t) => { raf = 0; if (!top.classList.contains('winter')) return setTimeout(wake, 600); const dt = Math.min(.04, Math.max(0, (t - last) / 1000)); last = t; step(dt); draw(); wake(); };
  const wake = () => { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(loop); };
  resize(); new ResizeObserver(resize).observe(top);
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; last = performance.now(); wake(); }).observe(cv);
  document.addEventListener('visibilitychange', () => { last = performance.now(); wake(); });
  window.PH_SCENE = { look: () => ({ y0, S, manX: manX(), manY: front(manX()), gone: man.gone, hits, sleds: sleds.map((s) => ({ x: s.x, y: s.y, p: !!s.p })) }) };
})();

/* ===== 3. Сніг на всій сторінці ===== */
(function () {
  const view = document.querySelector('main'), menuEl = view, nav = document.querySelector('.nav');
  const CARDS = 'main .card:not(form), main .chat';
  if (!view || !season || !document.querySelector(CARDS)) return;

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2, COL = 4, MAXH = 13, BUF = 260, GRAV = 760;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const store = { get() { try { return localStorage.getItem('ph_snow'); } catch { return null; } }, set(v) { try { localStorage.setItem('ph_snow', v); } catch {} } };
  let on = store.get() !== 'off';

  const css = document.createElement('style');
  css.textContent = `
  main { position: relative; }
  .snowy .work, .snowy .ready, .snowy .duo, .snowy .ns, .snowy .rules { row-gap: 40px; }
  .snow-cv { position: absolute; left: 0; top: 0; z-index: 5; pointer-events: none; }
  .snow-cap { position: absolute; left: 0; top: 100%; width: 100%; height: 18px; pointer-events: none; }
  .snow-line { margin: 0 0 28px; display: flex; gap: 14px; align-items: center; font-size: 14px; line-height: 1.45; color: var(--muted); }
  .snow-line button { flex: none; min-height: 42px; padding: 0 16px; border: 1px solid var(--line2); border-radius: 99px; background: transparent; color: var(--ink); font: 600 13px var(--f-body); cursor: pointer; }`;
  document.head.append(css);

  const cv = document.createElement('canvas'); cv.className = 'snow-cv'; cv.setAttribute('aria-hidden', 'true'); view.append(cv);
  const g = cv.getContext('2d');
  const capCv = document.createElement('canvas'); capCv.className = 'snow-cap'; capCv.setAttribute('aria-hidden', 'true'); if (nav) nav.append(capCv);
  const lineEl = document.createElement('div'); lineEl.className = 'snow-line'; lineEl.innerHTML = '<span></span><button type="button"></button>';
  const box = document.querySelector(CARDS).closest('.in'); box.prepend(lineEl);
  // сітка hero-секцій (.est-wrap тощо) не ламається: рядок займає всю ширину
  lineEl.style.gridColumn = '1 / -1';
  const btn = lineEl.querySelector('button');

  const dot = document.createElement('canvas'); dot.width = dot.height = 32;
  { const d = dot.getContext('2d'), r = d.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(246,248,255,.75)'); r.addColorStop(1, 'rgba(246,248,255,0)'); d.fillStyle = r; d.fillRect(0, 0, 32, 32); }

  let sy = 0, off = 0, W = 0, VH = 0, CH = 0, oy = 0, dpr = 1, menuTop = 0, now = 0;
  let plats = [], flakes = [], bits = [], men = [], balls = [], shots = [], held = null, started = false;
  const kept = new WeakMap();                         // сніг кожної картки переживає перемальовування меню

  /* ---------- картки як полички ---------- */
  function measure() {
    const vr = view.getBoundingClientRect(); if (!vr.width) return;
    off = vr.top + scrollY; sy = scrollY - off;
    const hero = view.querySelector('.hero'); menuTop = hero ? hero.offsetTop + hero.offsetHeight : 0;
    const next = [];
    for (const el of document.querySelectorAll(CARDS)) {
      const r = el.getBoundingClientRect(); if (r.width < 80) continue;
      // кути картки заокруглені, тож замет починається трохи далі від краю
      const id = el, inset = Math.min(14, (parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0) * .5), n = Math.max(2, Math.round((r.width - inset * 2) / COL) + 1);
      let p = kept.get(id);
      if (!p) { p = { id, s: rnd(0, 50) }; kept.set(id, p); }
      const dy = p.y === undefined ? 0 : r.top - vr.top - p.y, dx = p.x === undefined ? 0 : r.left - vr.left + inset - p.x;
      p.x = r.left - vr.left + inset; p.y = r.top - vr.top; p.w = r.width - inset * 2; p.b = p.y + r.height; p.L = p.x - inset; p.R = p.x + p.w + inset;
      if (!p.h || p.h.length !== n) p.h = Float32Array.from({ length: n }, (_, i) => 5 + 2 * Math.sin(i * .17 + p.s) + 1.4 * Math.sin(i * .41 + p.s * 2));
      if (dx || dy) for (const o of [...men, ...balls]) if (o.plat === p && o !== held) { o.x += dx; o.y += dy; }
      next.push(p);
    }
    plats = next;
    for (const o of [...men, ...balls]) if (o.plat && !plats.includes(o.plat)) { o.plat = null; o.st = 'fly'; }
    for (const p of plats) {                       // сусідня картка знизу в тій самій колонці
      p.down = plats.filter((q) => q !== p && Math.abs(q.x - p.x) < 30 && Math.abs(q.R - p.R) < 30 && q.y > p.b && q.y - p.b < 150).sort((a, b) => a.y - b.y)[0] || null;
    }
    for (const p of plats) p.up = plats.find((q) => q.down === p) || null;
    if (!started && plats.length > 1) populate();
  }
  function size() {
    W = view.clientWidth; VH = innerHeight; if (!W) return;
    CH = VH + BUF * 2; dpr = Math.min(W > 800 ? 1.5 : 2, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(CH * dpr); cv.style.width = W + 'px'; cv.style.height = CH + 'px';
    if (!calm) { const n = clamp(Math.round(W * VH / 4200), 60, 190); flakes = Array.from({ length: n }, () => ({ x: rnd(0, W), y: sy + rnd(0, VH), z: rnd(.3, 1), p: rnd(0, TAU), land: Math.random() < .5 })); }
    measure();
  }
  const inside = (p, x) => x > p.x && x < p.x + p.w;
  const snowAt = (p, x) => p.h[clamp(Math.round((x - p.x) / COL), 0, p.h.length - 1)] * edge(p, x);
  const edge = (p, x) => { const d = Math.min(x - p.x, p.x + p.w - x); return d < 10 ? Math.sqrt(clamp(d / 10, 0, 1)) : 1; };
  const topAt = (p, x) => p.y - snowAt(p, x);
  function addSnow(p, x, v, wide) { const c = Math.round((x - p.x) / COL), w = wide || 3; for (let i = -w; i <= w; i++) if (p.h[c + i] !== undefined) p.h[c + i] = clamp(p.h[c + i] + v * (1 - Math.abs(i) / (w + 1)), 0, MAXH + 3); }
  const near = (y, m) => y > sy - m && y < sy + VH + m;
  // хто під ногами: поличка, верх якої перетнули між y0 і y1
  const hitPlat = (x, y0, y1) => plats.find((p) => inside(p, x) && y0 <= topAt(p, x) + 1 && y1 >= topAt(p, x));

  /* ---------- люди ---------- */
  const makeMan = (p) => ({ x: p.x + rnd(24, p.w - 24), y: 0, vx: 0, vy: 0, a: 0, va: 0, dir: pick([-1, 1]), st: 'walk', plat: p, t: rnd(1, 5), seed: rnd(0, 9),
    coat: pick(['#FF6A45', '#3550F0', '#FF3D6E', '#7A5CE0', '#1E9CC4']), hat: pick(['#FFB36B', '#FF3D6E', '#3BD1FF', '#B49BFF']), scarf: pick(['#FFB36B', '#F2F3FA', '#FF7D5C']) });
  function populate() {
    started = true;
    const vis = plats.slice(0, W > 700 ? 10 : 6), n = W > 700 ? 8 : 5;
    for (let i = 0; i < n; i++) men.push(makeMan(vis[i % vis.length]));
    const a = plats[1], x = a.x + a.w * .72; let under = null;      // один сніговик уже стоїть — видно, що так можна
    for (const r of [8, 6.6, 5.4]) { const b = { x, y: 0, r, vx: 0, vy: 0, st: under ? 'on' : 'rest', on: under, plat: under ? null : a }; balls.push(b); under = b; }
    const c = plats[0]; balls.push({ x: c.x + c.w * .3, y: 0, r: 7, vx: 0, vy: 0, st: 'rest', on: null, plat: c });
  }
  function relocate(m) {                          // хто лишився далеко за екраном — прилітає на парасольці туди, де гортають
    const c = plats.filter((p) => p.y > Math.max(menuTop, sy) + 60 && p.y < sy + VH - 40), p = c.length && pick(c);
    if (p) Object.assign(m, { plat: null, x: p.x + rnd(24, p.w - 24), y: p.y - rnd(70, 105), st: 'fly', soft: 1, a: 0, va: 0, vx: 0, vy: 40, dir: pick([-1, 1]) });
  }
  function startClimb(m, side) {
    const p = m.plat, opts = []; if (p.down) opts.push(p.down); if (p.up) opts.push(p.up, p.up);
    if (!opts.length || Math.random() < .25) return false;
    const to = pick(opts), upper = to === p.up ? to : p;
    Object.assign(m, { st: 'climb', to, side, upper, lower: upper === to ? p : to, x: side < 0 ? upper.L - 4 : upper.R + 4 });
    return true;
  }
  function stepMan(m, dt) {
    if (m === held) return;
    if (m.st === 'walk') {
      const p = m.plat; m.t -= dt;
      if (m.t < -1.6) m.t = rnd(2, 7);              // коротка зупинка: стоїть і махає
      if (m.t > 0 && !calm) {
        m.x += m.dir * 19 * dt;
        const wall = balls.find((b) => b.plat === p && (b.x - m.x) * m.dir > 0 && Math.abs(b.x - m.x) < b.r + 7);
        if (wall) m.dir *= -1;
        if (m.x < p.x + 8 || m.x > p.x + p.w - 8) { const s = m.x < p.x + 8 ? -1 : 1; if (!startClimb(m, s)) { m.x = s < 0 ? p.x + 8 : p.x + p.w - 8; m.dir = -s; } }
      }
      if (m.st === 'walk') m.y = topAt(p, m.x) + 1.5;
      if ((p.y < sy + 90 && p.y > menuTop + 200 || p.y > sy + VH + 60) && Math.random() < dt * 3) relocate(m);
    } else if (m.st === 'climb') {
      const goal = m.to.y, d = goal > m.y ? 1 : -1; m.x = m.side < 0 ? m.upper.L - 4 : m.upper.R + 4;
      m.y += d * 52 * dt;
      if ((goal - m.y) * d <= 2) Object.assign(m, { st: 'walk', plat: m.to, x: m.side < 0 ? m.to.x + 9 : m.to.x + m.to.w - 9, dir: -m.side, t: rnd(3, 8) });
      if (!near(m.y, 90) && Math.random() < dt * 3) relocate(m);
    } else if (m.st === 'fly') {
      m.vy += GRAV * dt; if (m.soft) { m.vy = Math.min(m.vy, 95); m.vx = Math.sin(now * 1.6 + m.seed) * 16; } const y0 = m.y; m.x += m.vx * dt; m.y += m.vy * dt; m.a += m.va * dt;
      if (m.x < 8 || m.x > W - 8) { m.x = clamp(m.x, 8, W - 8); m.vx *= -.5; }
      const p = m.vy > 0 && hitPlat(m.x, y0, m.y);
      if (p) { const hard = m.vy > 330 || Math.abs(m.va) > 3; puff(m.x, topAt(p, m.x), hard ? 12 : 5, hard ? 80 : 40); addSnow(p, m.x, -1.5, 3); Object.assign(m, { soft: 0, plat: p, st: hard ? 'sit' : 'walk', t: hard ? 1.3 : 3, a: 0, va: 0, vx: 0, vy: 0 }); }
      else if (m.y > sy + VH + 260) relocate(m);
    } else if (m.st === 'sit') { m.y = topAt(m.plat, m.x) + 1.5; if ((m.t -= dt) <= 0) { m.st = 'walk'; m.t = -.01; } }
  }

  /* ---------- сніжки й сніговики ---------- */
  const above = (b) => balls.find((o) => o.on === b);
  const base = (b) => { while (b.on) b = b.on; return b; };
  const tower = (b) => { const s = [base(b)]; let n; while ((n = above(s[s.length - 1]))) s.push(n); return s; };
  function puff(x, y, n, v) { for (let i = 0; i < n; i++) { const a = rnd(Math.PI, TAU), q = rnd(.3, 1) * v; bits.push({ x: x + rnd(-3, 3), y: y - rnd(0, 3), vx: Math.cos(a) * q, vy: Math.sin(a) * q * 1.4, r: rnd(.8, 2.2), t: rnd(.5, 1), s: 0 }); } }
  function smash(b) {
    const s = tower(b);
    for (const o of s) for (let i = 0; i < 9; i++) bits.push({ x: o.x + rnd(-o.r, o.r) * .7, y: o.y + rnd(-o.r, o.r) * .7, vx: rnd(-95, 95), vy: rnd(-190, -20), r: rnd(1.4, o.r * .42), t: 3, s: .7 });
    if (s.length > 2) bits.push({ hat: 1, x: s[2].x, y: s[2].y - 6, vx: rnd(-45, 45), vy: -230, a: 0, va: rnd(-7, 7), t: 2.4, r: 3, s: 0 });
    balls = balls.filter((o) => !s.includes(o));
  }
  function knock(m, vx) { if (m.st === 'fly') return; Object.assign(m, { st: 'fly', soft: 0, plat: null, y: m.y - 4, vx: vx || rnd(-60, 60), vy: -210, va: rnd(6, 10) * (vx < 0 ? -1 : 1) }); puff(m.x, m.y - 12, 14, 95); }
  function stepBall(b, dt) {
    if (b === held) return;
    if (b.st === 'on') { const u = b.on; b.x += (u.x - b.x) * Math.min(1, dt * 14); b.y = u.y - (u.r + b.r) * .84; return; }
    if (b.st === 'rest') { b.y = topAt(b.plat, b.x) - b.r + 2.5; return; }
    b.vy += GRAV * dt; const y0 = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.x < b.r || b.x > W - b.r) { b.x = clamp(b.x, b.r, W - b.r); b.vx *= -.4; }
    const own = tower(b), fast = Math.abs(b.vx) > 150;
    if (Math.hypot(b.vx, b.vy) > 170) for (const m of men) if (m !== held && m.st !== 'fly' && Math.hypot(m.x - b.x, m.y - 12 - b.y) < b.r + 11) { knock(m, b.vx * .4); if (own.length === 1) { puff(b.x, b.y, 10, 90); balls = balls.filter((o) => o !== b); } return; }
    for (const o of balls) {
      if (own.includes(o) || o === held || o.st === 'fly') continue;
      const d = Math.hypot(o.x - b.x, o.y - b.y);
      if (fast && d < o.r + b.r) { smash(o); puff(b.x, b.y, 10, 100); if (own.length === 1) balls = balls.filter((q) => q !== b); return; }
      if (!fast && b.vy > 0 && !above(o) && tower(o).length + own.length <= 3 && Math.abs(o.x - b.x) < o.r + 5 && y0 <= o.y && b.y >= o.y - (o.r + b.r) * .84) {
        Object.assign(b, { st: 'on', on: o, vx: 0, vy: 0, plat: null, r: Math.max(4, Math.min(b.r, o.r * .84)) });
        const s = tower(b); puff(b.x, b.y, 5, 40); if (s.length === 3) { for (let i = 0; i < 26; i++) bits.push({ x: b.x, y: b.y - 8, vx: rnd(-85, 85), vy: rnd(-250, -60), r: rnd(1, 2), t: rnd(.7, 1.4), s: 0, c: pick(['#FF6A45', '#FF3D6E', '#7088FF', '#FFB36B']) }); say('Зі святами від Pixel Hata!'); }
        return;
      }
    }
    const p = b.vy > 0 && hitPlat(b.x, y0 + b.r - 3, b.y + b.r - 2.5);
    if (p) { if (b.vy > 620 || fast) { if (own.length > 1) smash(b); else { puff(b.x, b.y, 12, 90); addSnow(p, b.x, 2, 4); balls = balls.filter((o) => o !== b); } } else { Object.assign(b, { st: 'rest', plat: p, vx: 0, vy: 0, x: clamp(b.x, p.x + b.r, p.x + p.w - b.r) }); puff(b.x, b.y + b.r, 5, 40); } }
    else if (b.y > sy + VH + 400) balls = balls.filter((o) => !own.includes(o));
  }

  /* ---------- сніг осипається ---------- */
  function slide(p, side, part) {                // з якого краю і яку частку картки
    const n = p.h.length, w = Math.round(n * part), from = side < 0 ? 0 : n - w;
    for (let i = from; i < from + w; i += 2) { const v = p.h[i]; if (v < 3) continue; p.h[i] *= .3; if (p.h[i + 1] !== undefined) p.h[i + 1] *= .3;
      bits.push({ x: p.x + i * COL, y: p.y - v * .5, vx: side * rnd(15, 60), vy: rnd(-50, 10), r: clamp(v * .32, 1.4, 4), t: 3, s: v * .22, skip: p }); }
  }
  function shake(id) { const p = kept.get(id); if (p && p.h) { slide(p, -1, .22); slide(p, 1, .22); } }

  /* ---------- крок ---------- */
  function step(dt) {
    now += dt;
    const yMin = Math.max(menuTop, sy - 20), yMax = sy + VH + 20;
    const vis = plats.filter((p) => near(p.y, 60));
    for (const f of flakes) {
      const y0 = f.y; f.y += (20 + f.z * 34) * dt; f.x += Math.sin(now * .7 + f.p) * 10 * f.z * dt;
      if (f.land) { const p = vis.find((q) => inside(q, f.x) && y0 <= topAt(q, f.x) && f.y >= topAt(q, f.x)); if (p) { addSnow(p, f.x, .55 + f.z * .5, 3); f.y = yMax + 99; } }
      if (f.y > yMax || f.y < yMin - 60) { const again = f.y > yMax + 90; const far = f.y > yMax + 40 || f.y < yMin - 60; f.y = far && !(again && Math.random() < .5) ? rnd(yMin, yMax) : yMin - rnd(0, 50); f.x = rnd(0, W); f.land = Math.random() < .5; f.new = 0; }
      f.new = Math.min(1, (f.new === undefined ? 1 : f.new) + dt * 1.5);
    }
    for (const p of vis) {
      let sum = 0; const h = p.h, n = h.length;
      for (let i = 1; i < n - 1; i++) { h[i] += ((h[i - 1] + h[i + 1]) / 2 - h[i]) * Math.min(.5, dt * 2.2); sum += h[i]; }
      h[0] += (h[1] - h[0]) * .1; h[n - 1] += (h[n - 2] - h[n - 1]) * .1;
      if (sum / n > MAXH * .8) slide(p, pick([-1, 1]), rnd(.35, .7));
    }
    men.forEach((m) => stepMan(m, dt)); [...balls].forEach((b) => { if (balls.includes(b)) stepBall(b, dt); });
    for (const b of bits) {
      const y0 = b.y; b.t -= dt; b.vy += GRAV * .62 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.hat) b.a += b.va * dt;
      const p = b.vy > 0 && vis.find((q) => q !== b.skip && inside(q, b.x) && y0 <= topAt(q, b.x) + 1 && b.y >= topAt(q, b.x));
      if (p) { if (b.hat) { b.y = topAt(p, b.x); b.vy *= -.3; b.vx *= .6; b.va *= .4; } else { if (b.s) addSnow(p, b.x, b.s, 2); b.t = 0; } }
    }
    bits = bits.filter((b) => b.t > 0); if (bits.length > 420) bits.splice(0, bits.length - 420);
    for (const s of shots) {
      s.t += dt / .3; const u = Math.min(1, s.t), o = s.aim, tx = o ? o.x : s.tx, ty = o ? o.y - (o.coat ? 12 : 0) : s.ty;
      s.x = s.sx + (tx - s.sx) * u; s.y = s.sy + (ty - s.sy) * u - Math.sin(u * Math.PI) * 40; s.r = 9 - 4.5 * u;
      if (s.t >= 1) { if (o && o.coat && men.includes(o)) knock(o, (tx - s.sx) * .4 || 30); else if (o && balls.includes(o)) smash(o); puff(tx, ty, 10, 85); }
    }
    shots = shots.filter((s) => s.t < 1);
   
  }

  /* ---------- малювання ---------- */
  const circle = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const line = (c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); };
  function orb(x, y, r) { const q = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.05); q.addColorStop(0, '#ffffff'); q.addColorStop(.6, '#EDF0FC'); q.addColorStop(1, '#A9B4E2'); circle(x, y, r, q); }
  function pile(p) {
    const h = p.h, n = h.length, trace = (d) => {
      g.beginPath(); g.moveTo(p.x - 2, p.y + 3 + d);
      for (let i = 0; i < n; i++) { const x = p.x + i * (p.w / (n - 1)); g.lineTo(x, p.y - h[i] * edge(p, x) + d); }
      g.lineTo(p.x + p.w + 2, p.y + 3 + d);
      for (let i = n - 1; i >= 0; i -= 2) { const x = p.x + i * (p.w / (n - 1)); g.lineTo(x, p.y + d + clamp(1 + h[i] * .22 + 1.7 * Math.sin(i * .37 + p.s) + Math.sin(i * .15 + p.s * 3), .5, 6)); }
      g.closePath();
    };
    trace(2); g.fillStyle = 'rgba(4,6,20,.4)'; g.fill();
    trace(0); const q = g.createLinearGradient(0, p.y - MAXH, 0, p.y + 6); q.addColorStop(0, '#ffffff'); q.addColorStop(.6, '#EFF2FD'); q.addColorStop(1, '#B7C2EC'); g.fillStyle = q; g.fill();
  }
  function man(m) {
    g.save(); g.translate(m.x, m.y); 
    const carried = m === held, st = carried ? 'hang' : m.st, w = Math.sin(now * (st === 'walk' ? 9 : 12) + m.seed), walking = st === 'walk' && m.t > 0 && !calm;
    if (st === 'fly') { g.translate(0, -12); g.rotate(m.a); g.translate(0, 12); }
    if (st === 'hang') g.rotate(Math.sin(now * 7) * .16);
    if (st === 'climb') g.scale(m.side < 0 ? 1 : -1, 1); else g.scale(m.dir, 1);
    if (m.soft && st === 'fly') { line('#8a5a2b', 1.3, [[6, -18], [6, -36]]); g.fillStyle = m.coat; g.beginPath(); g.moveTo(-7, -33); g.quadraticCurveTo(-5, -46, 6, -46); g.quadraticCurveTo(17, -46, 19, -33); g.quadraticCurveTo(14.7, -36, 10.4, -33); g.quadraticCurveTo(6, -36, 1.7, -33); g.quadraticCurveTo(-2.6, -36, -7, -33); g.fill(); }
    const L = '#5A6088';
    if (st === 'sit') line(L, 3.4, [[-1, -3], [6, -2], [9, -4]]);
    else if (st === 'climb') { line(L, 3.2, [[0, -8], [4, -4 + w * 2], [3, w * 2]]); line(L, 3.2, [[0, -8], [4, -5 - w * 2], [3, -1 - w * 2]]); }
    else { const k = walking ? w * 3.4 : st === 'hang' || st === 'fly' ? w * 4 : 1.8; line(L, 3.2, [[0, -8], [k, 0]]); line(L, 3.2, [[0, -8], [-k, 0]]); }
    const by = st === 'sit' ? 4 : 0;
    line(m.scarf, 2.2, [[-1, -16 + by], [-6, -16 + by + w], [-9, -14 + by - w]]);
    line(m.coat, 7.6, [[0, -9.5 + by], [0, -13.5 + by]]);
    const arms = st === 'climb' ? [[5, -20 + w * 3], [5, -20 - w * 3]] : st === 'hang' || st === 'fly' ? [[-7, -20 + w * 2], [7, -20 - w * 2]] : walking ? [[4 - w * 3, -8], [-3 + w * 3, -8]] : st === 'sit' ? [[5, -4], [-6, -2]] : [[7, -20 + w * 2.5], [-5, -8]];
    arms.forEach((a) => line(m.coat, 2.8, [[0, -14 + by], a]));
    circle(.6, -20 + by, 4.1, '#f0c9a4'); g.fillStyle = m.hat; g.beginPath(); g.arc(.4, -20.8 + by, 4.5, Math.PI * .97, TAU * .985); g.fill();
    circle(0, -26 + by, 1.8, '#fffaf1'); circle(2.4, -19.8 + by, .7, '#2b1d14');
    if (st === 'sit') circle(0, -25 + by, 3, '#fffaf1');
    g.restore();
  }
  function hat(x, y, r, a) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#FF3D6E'; g.fillRect(-r * .75, -r * 1.35, r * 1.5, r * 1.4); g.fillStyle = '#FFB36B'; g.fillRect(-r * .75, -r * .45, r * 1.5, r * .32); line('#FF3D6E', 1.6, [[-r * 1.15, 0], [r * 1.15, 0]]); g.restore(); }
  function dress(s) {
    const t = s[s.length - 1], r = t.r, x = t.x, y = t.y;
    circle(x - r * .35, y - r * .15, .9, '#2b1d14'); circle(x + r * .35, y - r * .15, .9, '#2b1d14');
    g.fillStyle = '#e08a3c'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - r * 1.1, y + r * .3); g.lineTo(x, y + r * .4); g.fill();
    if (s.length < 3) return;
    const m = s[1]; line('#8a6a4d', 1.3, [[m.x + m.r * .8, m.y], [m.x + m.r + 6, m.y - 5]]); line('#8a6a4d', 1.3, [[m.x - m.r * .8, m.y], [m.x - m.r - 6, m.y - 2]]);
    circle(m.x, m.y - 1.5, .8, '#3a2719'); circle(m.x, m.y + 2, .8, '#3a2719');
    line('#7088FF', 2.4, [[x - r * .7, y + r * .8], [x + r * .7, y + r * .8]]); line('#7088FF', 2.2, [[x + r * .4, y + r * .8], [x + r * .65, y + r * 1.9]]);
    hat(x, y - r * .72, r, .08);
  }
  function draw() {
    const want = clamp(sy - BUF, 0, Math.max(0, view.offsetHeight - CH));
    if (Math.abs(want - oy) > BUF * .6 || (want === 0 && oy)) { oy = want; cv.style.transform = `translateY(${oy}px)`; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, CH); g.save(); g.translate(0, -oy);
    g.beginPath(); g.rect(0, menuTop, W, view.offsetHeight); g.clip();
    const seen = (y) => y > oy - 60 && y < oy + CH + 60;
    const body = plats.filter((p) => seen(p.y) || seen(p.b));      // текст і ціни на картках сніжинки не затуляють
    for (const f of flakes) { if (body.some((p) => f.y > p.y + 1 && f.y < p.b + 2 && f.x > p.L - 2 && f.x < p.R + 2)) continue; const r = 1.5 + f.z * 3; g.globalAlpha = (.25 + f.z * .5) * (f.new === undefined ? 1 : f.new); g.drawImage(dot, f.x - r, f.y - r, r * 2, r * 2); }
    g.globalAlpha = 1;
    for (const m of men) if (m.st === 'climb' && m !== held && seen(m.y)) line('#FFB36B', 1.4, [[m.side < 0 ? m.upper.x + 3 : m.upper.x + m.upper.w - 3, m.upper.y - 1], [m.x + m.side * -3.4, m.upper.y + 14], [m.x + m.side * -3.4, m.lower.y - 3]]);
    for (const p of plats) if (seen(p.y)) pile(p);
    for (const b of balls) if (!b.on && seen(b.y)) { const s = tower(b); s.forEach((o) => orb(o.x, o.y, o.r)); if (s.length > 1) dress(s); }
    for (const m of men) if (seen(m.y)) man(m);
    for (const b of bits) { g.globalAlpha = clamp(b.t / .4, 0, 1); if (b.hat) hat(b.x, b.y, 5.4, b.a); else b.r > 2.4 ? orb(b.x, b.y, b.r) : circle(b.x, b.y, b.r, b.c || '#fffaf1'); }
    g.globalAlpha = 1; for (const s of shots) orb(s.x, s.y, s.r);
    g.restore();
  }
  function drawCap() {                            // сніг, що звисає з меню
    const w = capCv.clientWidth; if (!w) return; capCv.width = w * 2; capCv.height = 36; const c = capCv.getContext('2d'); c.scale(2, 2);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0);
    for (let x = w; x >= 0; x -= 4) c.lineTo(x, clamp(6.5 + 3.4 * Math.sin(x * .021) + 2.6 * Math.sin(x * .057 + 1) + 1.8 * Math.sin(x * .13 + 2), 1.5, 15));
    c.closePath(); const q = c.createLinearGradient(0, 0, 0, 15); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#C3CDF1'); c.fillStyle = q; c.fill();
  }

  /* ---------- палець і миша ---------- */
  const world = (e) => { const r = view.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const busy = (t) => t && t.closest && t.closest('button, a, input, textarea, select, label, summary, form, .log');
  function find(p, R) {
    let best = null, d = R;
    for (const m of men) { const q = Math.hypot(m.x - p.x, m.y - 13 - p.y); if (q < d) { d = q; best = m; } }
    for (const b of balls) { const q = Math.hypot(b.x - p.x, b.y - p.y) - b.r * .5; if (q < d) { d = q; best = b; } }
    return best;
  }
  const onSnow = (p) => plats.find((q) => inside(q, p.x) && p.y > q.y - 24 && p.y < q.y + 9);
  let press = null;
  function down(e, touch) {
    if (!on || busy(e.target)) return false;
    const p = world(e), o = find(p, touch ? 22 : 15), s = o ? null : onSnow(p);
    if (!o && !s) return false;
    press = { o, s, x: p.x, y: p.y, t: performance.now(), lift: touch ? 20 : 0, tr: [], moved: false };
    return !!o;                                   // фігурку схопили — сторінка не гортається
  }
  function take(o) {
    held = o;
    if (o.coat) { o.st = 'held'; o.soft = 0; o.plat = null; o.a = 0; } else { o.on = null; o.plat = null; o.st = 'held'; }
  }
  function move(e) {
    if (!press) return false;
    const p = world(e), dx = p.x - press.x, dy = p.y - press.y;
    if (!press.moved) {
      if (Math.hypot(dx, dy) < 6) return !!press.o;
      if (press.s && Math.abs(dy) > Math.abs(dx)) { press = null; return false; }   // вертикально — це гортання
      press.moved = true;
      if (press.s) { if (balls.length > 20) { const old = balls.find((b) => b.st === 'rest' && !above(b)); if (old) balls.splice(balls.indexOf(old), 1); }
        press.o = { x: p.x, y: press.s.y - 4, r: 3, vx: 0, vy: 0, on: null, plat: null, st: 'held' }; balls.push(press.o); press.roll = press.s; press.last = p.x; }
      take(press.o);
    }
    const o = held; if (!o) return false;
    if (press.roll) {
      const q = press.roll;
      if (p.y < q.y - 40 || p.y > q.y + 34) press.roll = null;      // підняли з картки
      else { o.x = clamp(p.x, q.x + o.r, q.x + q.w - o.r); o.y = topAt(q, o.x) - o.r + 2; const d = Math.abs(o.x - press.last); press.last = o.x; if (o.r < 8.5 && snowAt(q, o.x) > 1) { o.r = Math.min(8.5, o.r + d * .045); addSnow(q, o.x, -d * .05, 2); } }
    }
    if (!press.roll) { o.x = clamp(p.x, 6, W - 6); o.y = p.y - press.lift + (o.coat ? 14 : 0); }
    press.tr.push({ x: p.x, y: p.y, t: performance.now() }); if (press.tr.length > 6) press.tr.shift();
    return true;
  }
  function up() {
    if (!press) return; const q = press; press = null;
    if (!q.moved) { if (performance.now() - q.t < 450 && shots.length < 5) shots.push({ sx: clamp(W / 2 + (q.x - W / 2) * .4, 20, W - 20), sy: sy + VH + 8, tx: q.x, ty: q.y, aim: q.o, t: 0, x: q.x, y: sy + VH, r: 9 }); return true; }
    const o = held; held = null; if (!o) return true;
    const a = q.tr[0], b = q.tr[q.tr.length - 1], dt = a && b ? (b.t - a.t) / 1000 : 0, idle = b ? performance.now() - b.t > 90 : true;
    o.vx = dt && !idle && !q.roll ? clamp((b.x - a.x) / dt, -900, 900) : 0; o.vy = dt && !idle && !q.roll ? clamp((b.y - a.y) / dt, -900, 700) : 0; o.st = 'fly';
    if (o.coat) o.va = Math.abs(o.vx) > 220 ? o.vx / 45 : 0;
    else if (o.r < 3.8) balls = balls.filter((x) => x !== o);
    return true;
  }
  // touch-події, а не pointer: лише так можна вирішити, гортати сторінку чи нести фігурку
  view.addEventListener('touchstart', (e) => { if (e.touches.length > 1) { up(); return; } const t = e.touches[0]; if (down({ clientX: t.clientX, clientY: t.clientY, target: e.target }, true)) e.preventDefault(); }, { passive: false });
  view.addEventListener('touchmove', (e) => { const t = e.touches[0]; if (move(t) && e.cancelable) e.preventDefault(); }, { passive: false });
  view.addEventListener('touchend', (e) => { if (press && up() && e.cancelable) e.preventDefault(); });
  view.addEventListener('touchcancel', () => { if (held) up(); press = null; });
  view.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0 && down(e, false)) e.preventDefault(); });
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; if (press) { if (move(e)) getSelection().removeAllRanges(); view.style.cursor = 'grabbing'; return; } const p = world(e); view.style.cursor = on && e.target.closest && e.target.closest('main') && !busy(e.target) && (find(p, 15) || onSnow(p)) ? 'grab' : ''; });
  addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') { up(); view.style.cursor = ''; } });
  // натиснули щось на картці — з неї посипався сніг
  view.addEventListener('click', (e) => { const c = on && e.target.closest(CARDS); if (c && e.target.closest('button, a, summary')) shake(c); }, true);

  /* ---------- вмикання, цикл ---------- */
  let sayT = 0;
  function say(t) { const s = lineEl.firstChild; clearTimeout(sayT); s.textContent = t; sayT = setTimeout(label, 5000); }
  function label() { lineEl.firstChild.textContent = on ? 'Чоловічків можна переносити, а зі снігу на блоках ліпити сніговиків' : 'Сніг вимкнено'; btn.textContent = on ? 'Без снігу' : 'Увімкнути сніг'; }
  let raf = 0, last = 0;
  const active = () => on && !document.hidden;
  const loop = (t) => { raf = 0; sy = scrollY - off; const dt = clamp((t - last) / 1000, 0, .04); last = t; if (plats.length) { step(dt); draw(); } wake(); };
  function wake() { if (!raf && active()) { raf = requestAnimationFrame(loop); } }
  function apply() { view.classList.toggle('snowy', on); cv.style.display = capCv.style.display = on ? '' : 'none'; label(); dispatchEvent(new CustomEvent('ph-snow', { detail: on })); size(); last = performance.now(); wake(); drawCap(); }
  btn.onclick = () => { on = !on; store.set(on ? 'on' : 'off'); apply(); };
  let mt = 0; new MutationObserver(() => { clearTimeout(mt); mt = setTimeout(measure, 60); }).observe(view, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] });
  if (nav) new ResizeObserver(drawCap).observe(nav);
  let lastW = 0; new ResizeObserver(() => { if (view.clientWidth !== lastW) { lastW = view.clientWidth; size(); } else measure(); }).observe(view);
  addEventListener('resize', () => { if (Math.abs(innerHeight - VH) > 120) size(); });
  document.addEventListener('visibilitychange', () => { last = performance.now(); wake(); });
  window.PH_SNOW = { look: () => ({ off, men: men.map((m) => ({ x: m.x, y: m.y, st: m.st })), balls: balls.map((b) => ({ x: b.x, y: b.y, r: b.r, st: b.st })), plats: plats.map((p) => ({ x: p.x, y: p.y, w: p.w, b: p.b })), bits: bits.length }) };
  apply();
})();
if (location.hash === '#snow') { const t = document.getElementById('snow'); if (t) t.scrollIntoView(); }
})();
