/* Pixel Hata — зимовий ефект: сніг, замет і сніговик, якого можна зліпити.
   Сам вмикається 1 грудня і зникає 1 лютого. Щоб перевірити в інший час, додайте ?snow=1 до адреси.
   Щоб прибрати назавжди, видаліть рядок <script src="js/snow.js"> зі сторінок. */
(function () {
  const month = new Date().getMonth();
  const forced = /[?&]snow=1\b/.test(location.search);
  if (!forced && month !== 11 && month !== 0) return;

  const PX = 3;                       // розмір «пікселя»
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const SNOW = "#F2F3FA", SHADE = "#C3CBEC", DEEP = "#93A0D8";
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const css = document.createElement("style");
  css.textContent = `
  .snow-px{image-rendering:pixelated;display:block}
  .snow-fall{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
  .snow-cap{position:absolute;left:0;width:100%;height:18px;pointer-events:none;z-index:3}
  .snow-play{position:relative;z-index:2;height:340px;scroll-margin-top:90px}
  .snow-play canvas{width:100%;height:100%;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
  .snow-tip{position:absolute;left:16px;right:16px;top:22px;margin:0;text-align:center;pointer-events:none;color:var(--ink,#F2F3FA);font:600 17px/1.4 var(--f-display,sans-serif)}
  .has-snow .pills{padding-bottom:0}
  .snow-btn{flex:none;margin-left:auto;width:42px;height:42px;display:grid;place-items:center;border:1px solid var(--line2,#3A3D52);border-radius:50%}
  .snow-btn:hover{border-color:var(--ink,#F2F3FA)}
  .snow-btn:focus-visible{outline:2px solid var(--coral,#FF6A45);outline-offset:3px}
  .snow-btn canvas{width:22px;height:26px}
  @media (min-width:901px) and (max-width:1240px){.nav .in{column-gap:14px}.links{font-size:13px;column-gap:12px}}
  @media (max-width:520px){.nav .in{column-gap:8px;flex-wrap:nowrap}.snow-btn{width:38px;height:38px}}
  @media (max-width:430px){.brand .wm-code{font-size:14px}}
  @media (max-width:389px){.brand .wm-code{display:none}}`;
  document.head.appendChild(css);

  function pixelCanvas(cls) {
    const c = document.createElement("canvas");
    c.className = "snow-px " + cls; c.setAttribute("aria-hidden", "true");
    return c;
  }
  function fit(c) {
    const r = c.getBoundingClientRect();
    c.width = Math.max(1, Math.round(r.width / PX)); c.height = Math.max(1, Math.round(r.height / PX));
  }

  /* ---- сніг, що звисає з меню і лежить на чаті ---- */
  function cap(host, css) {
    if (!host) return;
    const c = pixelCanvas("snow-cap"); c.style.cssText = css; host.appendChild(c);
    let last = 0;
    const draw = () => {
      const w = Math.round(host.clientWidth / PX); if (!w || w === last) return; last = w;
      c.width = w; c.height = 6; const g = c.getContext("2d");
      for (let x = 0; x < w; x++) {
        const h = clamp(Math.round(2.4 + 1.5 * Math.sin(x * .11) + 1.3 * Math.sin(x * .29 + 1) + .8 * Math.sin(x * .053 + 2)), 1, 6);
        g.fillStyle = SNOW; g.fillRect(x, 0, 1, h);
        if (h > 1) { g.fillStyle = SHADE; g.fillRect(x, h - 1, 1, 1); }
      }
    };
    draw(); new ResizeObserver(draw).observe(host);
  }
  const nav = document.querySelector(".nav");
  cap(nav, "top:100%");
  cap(document.querySelector("#estimate .chat"), "top:0");

  /* ---- кнопка-сніговик у меню ---- */
  const hero = document.querySelector(".hero");
  const cta = nav && nav.querySelector(".in > .btn");
  if (nav) {
    const a = document.createElement("a");
    a.className = "snow-btn"; a.href = hero ? "#snow" : "index.html#snow";
    a.title = "Зліпити сніговика"; a.setAttribute("aria-label", "Зліпити сніговика");
    const c = pixelCanvas(""); c.width = 11; c.height = 13; a.appendChild(c);
    const g = c.getContext("2d"), p = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    p("#FF6A45", 4, 0, 3, 1); p("#FF6A45", 3, 1, 5, 1); p("#FF3D6E", 2, 2, 7, 1);
    p(SNOW, 3, 3, 5, 3); p("#0A0B12", 4, 4, 1, 1); p("#0A0B12", 6, 4, 1, 1);
    p("#7088FF", 3, 6, 5, 1); p(SNOW, 2, 7, 7, 1); p(SNOW, 1, 8, 9, 3); p(SNOW, 2, 11, 7, 1); p(SHADE, 3, 12, 5, 1);
    cta ? cta.before(a) : nav.querySelector(".in").appendChild(a);
  }
  if (!hero) return;

  /* ---- поле для ліплення ---- */
  hero.classList.add("has-snow");
  const fall = pixelCanvas("snow-fall"); hero.prepend(fall);
  const play = document.createElement("div"); play.className = "snow-play"; play.id = "snow";
  const cv = pixelCanvas(""); play.appendChild(cv);
  const tip = document.createElement("p"); tip.className = "snow-tip";
  tip.textContent = "Потягніть сніг убік і зліпіть сніговика";
  play.appendChild(tip); hero.appendChild(play);

  const g = cv.getContext("2d"), f = fall.getContext("2d");
  const RMAX = 11, RMIN = 3;
  let W = 0, H = 0, ground = [], base = [], flakes = [], balls = [], bits = [], held = null, playTop = 0;

  function resize() {
    const old = W; fit(cv); fit(fall); W = cv.width; H = cv.height;
    playTop = Math.round((play.getBoundingClientRect().top - hero.getBoundingClientRect().top) / PX);
    if (W !== old) {
      base = Array.from({ length: W }, (_, x) => 13 + 3 * Math.sin(x * .035) + 2 * Math.sin(x * .09 + 1));
      ground = base.slice();
      balls.forEach(b => { if (old) b.x = clamp(b.x * W / old, b.r, W - b.r); if (!b.on) b.fall = true; });
      if (!old) {                      // стартова кулька — підказка, що з нею можна гратись
        balls.push({ x: Math.round(W * .5), y: 0, r: 10, vy: 0, on: null, fall: true });
        balls[0].y = top(balls[0].x) - 10;
      }
      const n = clamp(Math.round(W * fall.height / 900), 30, 130);
      flakes = Array.from({ length: n }, () => ({ x: rnd(0, W), y: rnd(0, fall.height), v: rnd(5, 15), s: rnd(0, 6), a: rnd(.35, 1) }));
    }
  }
  const top = x => H - ground[clamp(Math.round(x), 0, W - 1)];
  const above = b => balls.find(o => o.on === b);
  const root = b => { while (b.on) b = b.on; return b; };
  const stack = b => { const s = [root(b)]; let n; while ((n = above(s[s.length - 1]))) s.push(n); return s; };

  function disc(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let y = -r; y <= r; y++) {
      const w = Math.floor(Math.sqrt((r + .4) * (r + .4) - y * y));
      g.fillStyle = SNOW; g.fillRect(cx - w, cy + y, 2 * w + 1, 1);
      const s = Math.max(1, Math.round(w * .3 + (y > 0 ? y * .25 : 0)));
      g.fillStyle = y > r * .75 ? DEEP : SHADE; g.fillRect(cx + w + 1 - s, cy + y, s, 1);
    }
  }
  const px = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h || 1); };

  function dress(s) {
    const head = s[s.length - 1], r = Math.round(head.r), x = Math.round(head.x), y = Math.round(head.y);
    const e = Math.max(1, Math.round(r * .35));
    px("#0A0B12", x - e - 1, y - 1, 1, 2); px("#0A0B12", x + e, y - 1, 1, 2);
    px("#FF6A45", x, y + 1, Math.max(3, Math.round(r * .8)), 1);
    if (s.length < 3) return;
    const m = s[1], my = Math.round(m.y), mr = Math.round(m.r), mx = Math.round(m.x);
    px("#5B3A2E", mx - mr - 6, my - 3, 7); px("#5B3A2E", mx + mr, my - 3, 7);
    px("#5B3A2E", mx - mr - 5, my - 5, 1, 2); px("#5B3A2E", mx + mr + 5, my - 5, 1, 2);
    px("#0A0B12", mx, my, 1); px("#0A0B12", mx, my + 3, 1);
    const w = Math.max(3, Math.round(r * .8));                       // шарф
    px("#7088FF", x - w, y + r - 1, w * 2 + 1, 2); px("#3550F0", x + w - 2, y + r + 1, 2, 4);
    const hw = Math.max(4, r), hy = y - r + 1;                       // дах-хата замість шапки
    for (let i = 0; i < hw; i++) px(i < hw / 2 ? "#FF3D6E" : "#FF6A45", x - hw + i, hy - i, (hw - i) * 2 + 1);
    px("#FFB36B", x + Math.round(hw / 2), hy - hw + 1, 2, 4);
  }

  function land(b) {
    b.vy = 0; b.fall = false;
    const s = stack(b);
    if (s.length >= 2) { tip.textContent = s.length === 2 ? "Ще одну кульку зверху" : "Зі святами від Pixel Hata!"; tip.hidden = false; }
    if (s.length === 3 && !calm) for (let i = 0; i < 50; i++)
      bits.push({ x: b.x, y: b.y - b.r, vx: rnd(-28, 28), vy: rnd(-50, -8), t: rnd(.8, 1.7), c: ["#FF6A45", "#FF3D6E", "#7088FF", "#FFB36B", SNOW][i % 5] });
    if (s.length === 3) setTimeout(() => { tip.hidden = true; }, 5000);
  }

  function step(dt) {
    for (const b of balls) {
      if (b === held || b.on || !b.fall) continue;
      b.vy += 260 * dt; const py = b.y; b.y += b.vy * dt;
      const under = balls.find(o => o !== b && o !== held && !o.fall && !above(o) && stack(o).length + stack(b).length <= 3 &&
        Math.abs(o.x - b.x) < o.r * .9 + 2 && py <= o.y && b.y >= o.y - (o.r + b.r) * .86);
      if (under) { b.on = under; b.r = Math.max(RMIN + 1, Math.min(b.r, under.r * .84)); land(b); continue; }
      const gy = top(b.x) - b.r + 2;
      if (b.y >= gy) { b.y = gy; land(b); }
    }
    for (const a of balls) for (const b of balls) {                  // кульки на землі не злипаються
      if (a === b || a.on || b.on || a.fall || b.fall || a === held || b === held) continue;
      const d = b.x - a.x, need = (a.r + b.r) * .95 - Math.abs(d);
      if (need > 0) { const k = (d >= 0 ? 1 : -1) * Math.min(need / 2, 20 * dt); a.x = clamp(a.x - k, a.r, W - a.r); b.x = clamp(b.x + k, b.r, W - b.r); a.y = top(a.x) - a.r + 2; b.y = top(b.x) - b.r + 2; }
    }
    for (const b of balls) if (!b.on && b !== held) for (let u = b, o; (o = above(u)); u = o) { o.x += (u.x - o.x) * Math.min(1, dt * 12); o.y = u.y - (u.r + o.r) * .86; }
    for (let x = 0; x < W; x++) if (ground[x] < base[x]) ground[x] += dt * .35;     // замет поволі відновлюється
    for (let x = 1; x < W - 1; x++) ground[x] += ((ground[x - 1] + ground[x + 1]) / 2 - ground[x]) * .25 * (ground[x] < base[x] - .3 ? 1 : 0);
    for (const p of bits) { p.vy += 60 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; }
    bits = bits.filter(p => p.t > 0);
    for (const s of flakes) {
      s.y += s.v * dt; s.x += Math.sin(s.y * .06 + s.s) * dt * 4;
      if (s.y > playTop + top(s.x)) { s.y = -2; s.x = rnd(0, W); }
    }
  }

  function draw() {
    f.clearRect(0, 0, fall.width, fall.height); f.fillStyle = SNOW;
    for (const s of flakes) { f.globalAlpha = s.a; f.fillRect(Math.round(s.x), Math.round(s.y), 1, 1); }
    g.clearRect(0, 0, W, H);
    for (let x = 0; x < W; x++) {
      const h = Math.max(1, Math.round(ground[x]));
      px(SNOW, x, H - h, 1, h); px(SHADE, x, H - Math.max(0, h - 5), 1, h); px(DEEP, x, H - Math.max(0, h - 10), 1, h);
    }
    for (const b of balls) if (!b.on) stack(b).forEach(o => disc(o.x, o.y, o.r));
    for (const b of balls) if (!b.on && above(b)) dress(stack(b));
    for (const p of bits) px(p.c, p.x, p.y, 1);
  }

  /* ---- миша і палець ---- */
  const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
  const hit = p => balls.slice().reverse().find(b => Math.hypot(b.x - p.x, b.y - p.y) < b.r + 3);
  const onSnow = p => p.y > top(p.x) - 4;

  cv.addEventListener("touchstart", e => { if (e.touches.length === 1 && hit(at(e.touches[0]))) e.preventDefault(); }, { passive: false });
  cv.addEventListener("pointerdown", e => {
    if (held || e.button > 0) return;
    const p = at(e); let b = hit(p);
    if (!b) {
      if (!onSnow(p)) return;
      b = { x: p.x, y: top(p.x) - RMIN, r: RMIN, vy: 0, on: null, fall: false };
      if (balls.length >= 12) { const old = balls.find(o => !o.on && !above(o)); if (!old) return; balls.splice(balls.indexOf(old), 1); }
      balls.push(b);
    }
    const up = above(b); if (up) { up.on = null; up.fall = true; }
    b.on = null; b.fall = false; b.vy = 0; b.px = p.x; b.id = e.pointerId; held = b; tip.hidden = true;
    cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing";
  });
  cv.addEventListener("pointermove", e => {
    const p = at(e);
    if (!held) { cv.style.cursor = hit(p) || onSnow(p) ? "grab" : ""; return; }
    if (e.pointerId !== held.id) return;
    const b = held, x = clamp(p.x, b.r, W - b.r), floor = top(x) - b.r + 2, y = clamp(p.y, b.r, floor);
    if (y >= floor - 3) {                                             // котимо по снігу — кулька росте
      const d = Math.abs(x - b.px);
      if (b.r < RMAX) {
        b.r = Math.min(RMAX, b.r + d * .07);
        for (let i = Math.floor(Math.min(x, b.px)); i <= Math.max(x, b.px); i++) if (ground[i] > 7) ground[i] -= .8;
      }
    }
    b.px = x; b.x = x; b.y = y;
  });
  const drop = e => {
    if (!held || e.pointerId !== held.id) return;
    const b = held; held = null; cv.style.cursor = "";
    if (b.r < RMIN + 1) { balls.splice(balls.indexOf(b), 1); return; }  // просто торкнулись — нічого не ліпимо
    b.fall = true; b.vy = 0;
  };
  cv.addEventListener("pointerup", drop); cv.addEventListener("pointercancel", drop);

  /* ---- цикл: стоїть, коли блок не видно ---- */
  let seen = true, last = 0, raf = 0;
  const loop = t => {
    raf = 0; const dt = Math.min(.04, (t - last) / 1000 || 0); last = t;
    step(dt); if (calm) flakes = []; draw();
    if (seen && !document.hidden) raf = requestAnimationFrame(loop);
  };
  const wake = () => { if (!raf && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  resize(); new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; wake(); }).observe(hero);
  document.addEventListener("visibilitychange", wake); wake();
  if (location.hash === "#snow") play.scrollIntoView();
})();
