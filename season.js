// Christmas and New Year dressing for the home page: garland, lights, snow, fireworks.
// Loaded only in season; the dates are in index.html.
(() => {
  const season = document.documentElement.dataset.season;
  const christmas = season === 'christmas';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = list => list[Math.floor(Math.random() * list.length)];

  function fit(canvas, w, h, maxRatio) {
    const r = Math.min(devicePixelRatio || 1, maxRatio);
    canvas.width = w * r;
    canvas.height = h * r;
    const c = canvas.getContext('2d');
    c.scale(r, r);
    return c;
  }

  /* Garland */

  const COLOURS = {
    gold: ['#fff6d8', '#ffc65a', '#b86a12', '#ffb545'],
    ruby: ['#ffd9cf', '#f0503c', '#7d1410', '#ff5a3c'],
    ice: ['#f0fdff', '#6fe3ff', '#1c7fa8', '#3fe0ff'],
  };
  const ORDER = christmas ? ['gold', 'ruby', 'gold', 'ice'] : ['gold', 'gold', 'ice'];

  function bauble(c, x, y, r, [light, mid, dark]) {
    c.strokeStyle = '#d9b25f';
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(x, y - r - 16); c.lineTo(x, y - r - 3); c.stroke();
    c.fillStyle = '#d9b25f';
    c.fillRect(x - r * .2, y - r - 4, r * .4, 5);
    const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r);
    g.addColorStop(0, light); g.addColorStop(.38, mid); g.addColorStop(1, dark);
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.strokeStyle = '#ffffff30';
    c.beginPath(); c.arc(x, y, r - 1.5, .25 * Math.PI, .8 * Math.PI); c.stroke();
  }

  function garland() {
    const box = document.querySelector('.garland');
    const w = box.clientWidth, h = box.clientHeight;
    const small = w <= 640, k = small ? .72 : 1;
    const swags = Math.max(2, Math.round(w / 330));
    const span = w / swags, sag = small ? 26 : 44, top = small ? 5 : 8;
    const at = x => {
      const t = (x % span) / span * 2 - 1;
      return top + sag * (1 - t * t);
    };
    const canvas = document.createElement('canvas');
    const c = fit(canvas, w, h, 2);

    // fir needles, dark ones at the back and frosted ones in front
    c.lineCap = 'round';
    const layers = christmas
      ? [['#0b2219', '#0f2d20'], ['#17452f', '#1d5437'], ['#2b7049', '#3b8a5b', '#8fc0ae']]
      : [['#0b2219', '#0f2d20'], ['#17452f', '#1d5437'], ['#2b7049', '#3b8a5b', '#c9a85a']];
    layers.forEach((greens, layer) => {
      for (let x = -10; x < w + 10; x += 1.15 / k) {
        const px = Math.max(0, x), y = at(px), slope = Math.atan2(at(px + 2) - y, 2);
        const side = Math.random() < .5 ? -1 : 1;
        const a = slope + side * rand(.35, 1.45);
        const len = rand(11, 21) * k * (1 - layer * .14);
        c.strokeStyle = pick(greens);
        c.lineWidth = rand(.9, 1.7) * k;
        c.beginPath();
        c.moveTo(x, y + rand(-3, 3));
        c.quadraticCurveTo(x + Math.cos(a) * len * .5, y + Math.sin(a) * len * .5 + 1, x + Math.cos(a) * len, y + Math.sin(a) * len + 2);
        c.stroke();
      }
    });
    for (let i = 1; i < swags; i++) {
      bauble(c, i * span - 11 * k, top + 40 * k, 11 * k, christmas ? COLOURS.ruby : COLOURS.ice);
      bauble(c, i * span + 12 * k, top + 52 * k, 13 * k, COLOURS.gold);
    }

    // glass bulbs hanging from it
    let bulbs = '';
    const n = Math.round(span / (small ? 38 : 48));
    for (let i = 0; i < swags * n; i++) {
      const x = (i + .5) * span / n, y = at(x) + 9 * k, name = ORDER[i % ORDER.length];
      if (Math.min(x % span, span - x % span) < 30 * k) continue; // room for the baubles
      const time = `animation-duration:${rand(2.4, 5).toFixed(1)}s;animation-delay:-${rand(0, 5).toFixed(1)}s`;
      bulbs += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rand(-9, 9).toFixed(1)}) scale(${k})">
        <circle class="glow" style="${time}" cy="13" r="40" fill="url(#glow-${name})"/>
        <path d="M0 5C5 8 6.5 12 6 16C5.5 21 2.5 25 0 28C-2.5 25-5.5 21-6 16C-6.5 12-5 8 0 5Z" fill="url(#glass-${name})"/>
        <path d="M-2.6 11C-3.8 14-3.6 17-2.4 20" stroke="#fff" stroke-opacity=".75" stroke-width="1.3" stroke-linecap="round" fill="none"/>
        <rect x="-3.4" width="6.8" height="7.5" rx="1.5" fill="#1c2a24"/><path d="M-3.4 2.5h6.8M-3.4 5h6.8" stroke="#4c6357" stroke-width=".8"/></g>`;
    }
    const defs = Object.entries(COLOURS).map(([name, [light, mid, dark, glow]]) =>
      `<radialGradient id="glow-${name}"><stop stop-color="${glow}" stop-opacity=".62"/><stop offset=".35" stop-color="${glow}" stop-opacity=".2"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
       <radialGradient id="glass-${name}" cx=".42" cy=".55" r=".65"><stop stop-color="${light}"/><stop offset=".5" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`).join('');
    box.innerHTML = `<svg viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${bulbs}</svg>`;
    box.prepend(canvas);
  }

  /* Sky: snow at Christmas, gold dust and fireworks at New Year */

  // soft round flakes, drawn once and then stamped
  function dot(colour, core) {
    const s = document.createElement('canvas');
    s.width = s.height = 32;
    const c = s.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, colour); g.addColorStop(core, colour); g.addColorStop(1, colour + '00');
    c.fillStyle = g;
    c.fillRect(0, 0, 32, 32);
    return s;
  }
  const flakes = christmas ? [dot('#ffffff', .35), dot('#dcefff', .1)] : [dot('#ffd98a', .15), dot('#fff3d0', .1)];
  const SPARKS = ['#ffd27a', '#fff1cf', '#5fe4ff', '#ff9d6b'];

  const glows = SPARKS.map(colour => dot(colour, .05));

  function sky(canvas, fireworks) {
    let w, h, c, bits, bursts = [], next = 0, last = 0, frame = 0, visible = false;

    function size() {
      w = canvas.clientWidth; h = canvas.clientHeight;
      c = fit(canvas, w, h, 1.5);
      const count = Math.min(260, Math.round(w * h / (christmas ? 4200 : 9000)));
      bits = Array.from({ length: count }, () => {
        const near = Math.random() ** 3;
        return { x: rand(0, w), y: rand(0, h), r: 1.5 + near * 5.5, v: (christmas ? 16 : -5) - near * (christmas ? -38 : 9), sway: rand(5, 18), at: rand(0, TAU), a: rand(.45, .95) - near * .25, img: near > .35 ? 1 : 0 };
      });
    }

    function burst(x, y) {
      const power = rand(.8, 1.2) * Math.min(1, w / 900 + .25), colour = Math.floor(rand(0, SPARKS.length));
      bursts.push({ x, y, age: 0, colour, size: power, sparks: Array.from({ length: 84 }, () => {
        const a = rand(0, TAU), v = 330 * power * Math.sqrt(rand(.06, 1));
        return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(1.2, 2.2), trail: [] };
      }) });
    }

    function step(dt) {
      for (const b of bits) {
        b.y += b.v * dt; b.at += dt * .7;
        if (b.y > h + 8) { b.y = -8; b.x = rand(0, w); }
        if (b.y < -8) { b.y = h + 8; b.x = rand(0, w); }
      }
      if (!fireworks) return;
      next -= dt;
      if (next <= 0) {
        burst((Math.random() < .5 ? rand(.06, .3) : rand(.7, .94)) * w, rand(.2, .42) * Math.min(h, 620));
        next = rand(1, 2.2);
      }
      bursts = bursts.filter(b => (b.age += dt) < 2.2);
      const drag = Math.exp(-1.9 * dt);
      for (const b of bursts) for (const s of b.sparks) {
        s.trail.push(s.x, s.y);
        if (s.trail.length > 24) s.trail.splice(0, 2);
        s.vx *= drag; s.vy = s.vy * drag + 42 * dt;
        s.x += s.vx * dt; s.y += s.vy * dt;
      }
    }

    function draw() {
      c.clearRect(0, 0, w, h);
      for (const b of bits) {
        c.globalAlpha = christmas ? b.a : b.a * (.55 + .45 * Math.sin(b.at * 2.5));
        c.drawImage(flakes[b.img], b.x + Math.sin(b.at) * b.sway - b.r, b.y - b.r, b.r * 2, b.r * 2);
      }
      c.globalCompositeOperation = 'lighter';
      c.lineCap = 'round';
      for (const b of bursts) {
        const flash = Math.max(0, 1 - b.age / .5), r = 150 * b.size;
        c.globalAlpha = flash * .45;
        c.drawImage(glows[b.colour], b.x - r, b.y - r, r * 2, r * 2);
        c.strokeStyle = SPARKS[b.colour];
        c.lineWidth = 1.5;
        for (const s of b.sparks) {
          const left = 1 - b.age / s.life, t = s.trail;
          if (left <= 0) continue;
          for (let i = 0; i + 7 < t.length; i += 6) {
            c.globalAlpha = left * (i + 6) / 24;
            c.beginPath(); c.moveTo(t[i], t[i + 1]); c.lineTo(t[i + 6], t[i + 7]); c.stroke();
          }
          c.globalAlpha = Math.min(1, left * 1.6);
          c.drawImage(glows[b.colour], s.x - 4, s.y - 4, 8, 8);
          c.drawImage(flakes[0], s.x - 1.8, s.y - 1.8, 3.6, 3.6);
        }
      }
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
    }

    function tick(now) {
      step(Math.min(.05, (now - last) / 1000));
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    }

    function posed() { // one quiet picture for visitors who turn motion off
      bursts = [];
      if (fireworks && w > 640) { // on a phone the still sparks would sit on the words
        for (const [x, y] of [[.17, .2], [.84, .26]]) burst(x * w, y * Math.min(h, 620));
        next = 9;
        for (let i = 0; i < 26; i++) step(1 / 30);
      }
      draw();
    }

    function run() {
      cancelAnimationFrame(frame);
      if (still) return posed();
      if (visible && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(tick); }
    }

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(canvas);
    document.addEventListener('visibilitychange', run);
    return () => { size(); run(); };
  }

  /* Put it on the page */

  const hero = document.querySelector('.hero'), contact = document.querySelector('.contact');
  const add = (tag, name, parent) => {
    const el = document.createElement(tag);
    el.className = name;
    el.setAttribute('aria-hidden', 'true');
    parent.prepend(el);
    return el;
  };
  add('div', 'garland', document.body);
  const heroSky = add('canvas', 'sky', document.body);
  const skies = [sky(heroSky, !christmas), sky(add('canvas', 'sky', contact), false)];

  let width = 0;
  function layout() {
    if (innerWidth === width) return; // phones resize the height while scrolling
    width = innerWidth;
    heroSky.style.height = hero.offsetTop + hero.offsetHeight + 'px';
    garland();
    skies.forEach(resize => resize());
  }
  layout();
  addEventListener('resize', layout);
  document.fonts.ready.then(() => { width = 0; layout(); });
})();
