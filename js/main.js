import { PERSON, CONTACT } from './config.js';
import { PROJECTS, PRINCIPLES, SKILLS, LINEUP, EXPERIENCE, CERTS } from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// stacked phone layout; a phone held sideways is short and wide, so it gets the side-by-side layout instead
const phone = () => window.innerWidth <= 860 && !(window.innerWidth > window.innerHeight && window.innerHeight <= 520);

/* ---------- Camera framings over the scene ----------
   The scene is 3840 x 1836 px; Aryan's original 1024-wide photo starts at x = OX.
   f: point to frame (photo x + OX, y), z: scene height as a multiple of the viewport height,
   a: where that point sits on screen (fractions of width / height). */
const OX = 1408;
const SHOTS = {
  full: { f: [OX + 512, 790], z: [0.8, 0.46], a: [[0.33, 0.6], [0.5, 0.41]] },
  brain: { f: [OX + 500, 175], z: [2.2, 1.55], a: [[0.33, 0.62], [0.5, 0.36]] },
  hands: { f: [OX + 510, 640], z: [2.3, 1.3], a: [[0.33, 0.5], [0.5, 0.21]] },
  feet: { f: [OX + 400, 1340], z: [2.0, 1.45], a: [[0.33, 0.56], [0.5, 0.3]] },
};
const HEAD_TOP = [OX + 500, 72]; // top of his hair
const LABELS = { full: 'Kick-off', brain: 'In the brain', hands: 'In the hands', feet: 'At the feet' };

// Window facts, refreshed by measure()
const view = { w: innerWidth, h: innerHeight, phone: phone(), max: 1 };

const shotVec = (name) => {
  const s = SHOTS[name];
  const m = view.phone ? 1 : 0;
  return [s.f[0], s.f[1], s.z[m], s.a[m][0], s.a[m][1]];
};

/* ---------- Content ---------- */
const listHTML = (items) => `<ol class="calls">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;

// Crests: original shields. Aryan's carries the 7; the opposition's carries a sign for the problem.
const ICONS = {
  grid: '<path d="M13 15h22v20H13zM13 22h22M13 28h22M20 15v20M28 15v20"/>',
  cursor: '<path d="M18 14l14 12-7 1-3 7zM13 36L35 13"/>',
  pin: '<path d="M24 37s-9-9-9-15a9 9 0 0 1 18 0c0 6-9 15-9 15z"/><circle cx="24" cy="22" r="3"/>',
  rings: '<circle cx="19.500" cy="25" r="7.500"/><circle cx="28.500" cy="25" r="7.500"/>',
  blocks: '<path d="M14 15h8v8h-8zM26 15h8v8h-8zM14 27h8v8h-8zM26 27h8v8h-8z"/>',
};
const SHIELD = 'M24 3l19 6v17c0 11-8 18-19 23C13 44 5 37 5 26V9z';
const crest = (icon) => icon
  ? `<svg class="crest" viewBox="0 0 48 52" aria-hidden="true"><path d="${SHIELD}" fill="#1a212b" stroke="#9ba6b4" stroke-width="2"/><g fill="none" stroke="#d3d9e1" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${ICONS[icon]}</g></svg>`
  : `<svg class="crest" viewBox="0 0 48 52" aria-hidden="true"><path d="${SHIELD}" fill="#d62b35" stroke="#eef1f5" stroke-width="2"/><text x="24" y="35" text-anchor="middle" font-size="27" font-weight="900" fill="#fff">7</text></svg>`;
const fixture = (p) => `<p class="fixture"><span class="side">${crest()}${esc(PERSON.firstName)}</span><span class="vs">v</span><span class="side">${crest(p.match.icon)}${esc(p.match.opponent)}</span></p>`;
const SHIRT = '<svg viewBox="0 0 44 40" aria-hidden="true"><path d="M14 3L3 9l4 10 5-2v20h20V17l5 2 4-10-11-6c-2 4-14 4-16 0z"/></svg>';
const CUPS = [
  '<path d="M20 8h24v14c0 9-5 15-12 15s-12-6-12-15zM20 12h-8c0 9 3 14 10 15M44 12h8c0 9-3 14-10 15M32 37v10M22 54h20l-3-7H25z"/>',
  '<path d="M32 6l6 11 12 2-9 9 2 12-11-6-11 6 2-12-9-9 12-2zM32 36v11M22 54h20l-3-7H25z"/>',
  '<path d="M14 24a18 18 0 1 1 36 0 18 18 0 0 1-36 0zM14 24h36M32 6c-9 10-9 26 0 36M32 6c9 10 9 26 0 36M32 42v5M22 54h20l-3-7H25z"/>',
];

function render() {
  const [first, ...rest] = PERSON.name.split(' ');
  const map = { name: PERSON.name, first, last: rest.join(' '), company: PERSON.company, role: PERSON.role, positioning: PERSON.positioning };
  $$('[data-bind]').forEach((el) => (el.textContent = map[el.dataset.bind] ?? ''));

  $('#jumpList').innerHTML = PROJECTS.map((p) => `<li><a href="#p-${p.id}">${crest(p.match.icon)}<span><strong>${esc(p.short)}</strong><small>v ${esc(p.match.opponent)}</small></span></a></li>`).join('');
  $('#principles').innerHTML = PRINCIPLES.map((p) => `<li><strong>${esc(p.title)}.</strong> ${esc(p.text)}</li>`).join('');
  $('#experience').innerHTML = EXPERIENCE.map((e) => `<li><span class="spell">${esc(e.spell)}</span><strong>${esc(e.role)}</strong><em>${esc(e.org)}</em><span class="when">${esc(e.when)}</span></li>`).join('');
  $('#certs').innerHTML = CERTS.map((c, i) => `<li><svg viewBox="0 0 64 60" aria-hidden="true">${CUPS[i % CUPS.length]}</svg><strong>${esc(c.name)}</strong><span>${esc(c.by)}</span></li>`).join('');

  $('#board').innerHTML = LINEUP.map((row) => `<div class="line">${row.map((p) => `<button type="button" class="player" data-skill="${esc(p.skill)}" aria-pressed="false"><span class="shirt">${SHIRT}<b>${p.n}</b></span>${esc(p.label || p.skill)}</button>`).join('')}</div>`).join('');
  const picked = new Set(LINEUP.flat().map((p) => p.skill));
  $('#skills').innerHTML = SKILLS.map((g) => `<div class="skill-group"><h4>${esc(g.group)}</h4><p>${g.items.filter((s) => !picked.has(s)).map(esc).join(', ')}</p></div>`).join('');

  // Each project: one stop in the brain (thinking), one at the hands (building).
  $('#work').innerHTML = PROJECTS.map((p, i) => {
    const n = pad(i + 1);
    return `
    <article class="step project" id="p-${p.id}" data-shot="brain" data-i="${i}" data-say="${esc(p.match.say[0])}">
      <div class="card">
        <p class="kicker"><span class="pill pill-brain">Match report</span>${esc(p.category)}</p>
        <h3 class="p-title">${esc(p.title)}</h3><p class="p-client">${esc(p.client)}</p>
        ${fixture(p)}
        <h4>The opposition <small>the problem</small></h4><p>${esc(p.think.problem)}</p>
        <h4>Reading the game <small>what I noticed</small></h4><p class="insight">${esc(p.think.insight)}</p>
        <h4>Key moments <small>the calls I made</small></h4><ol class="moments">${p.think.decisions.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
      </div>
    </article>
    <article class="step project" data-shot="hands" data-i="${i}" data-say="${esc(p.match.say[1])}" aria-label="${esc(p.title)}: what I built">
      <div class="card">
        <p class="kicker"><span class="pill pill-hands">On the ball</span>${n} ${esc(p.short)}: what I built</p>${p.shot ? `
        <img class="shot" src="${esc(p.shot)}" alt="Screen from ${esc(p.title)}" width="1280" height="800" loading="lazy" />` : ''}
        ${listHTML(p.build.items)}
        <h4>Kit bag <small>tools</small></h4><ul class="chips">${p.build.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        <div class="fulltime"><h4>Full time <small>where it landed</small></h4><p>${esc(p.build.outcome)}</p></div>
      </div>
    </article>`;
  }).join('');

  $('#ring').innerHTML = PROJECTS.map((p, i) => `
    <button class="orb" type="button" tabindex="-1" data-go="${i}" aria-label="Go to project ${i + 1}: ${esc(p.title)}">
      <span class="orb-shadow"></span><img class="orb-ball" src="img/ball.webp" width="160" height="160" alt="" />
      <span class="orb-label"><b>${pad(i + 1)}</b> ${esc(p.short)}</span>
    </button>`).join('');

  const links = [
    CONTACT.email && `<a href="mailto:${esc(CONTACT.email)}">Email me</a>`,
    CONTACT.linkedin && `<a href="${esc(CONTACT.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`,
    CONTACT.github && `<a href="${esc(CONTACT.github)}" target="_blank" rel="noopener">GitHub</a>`,
    CONTACT.resume && `<a href="${esc(CONTACT.resume)}" target="_blank" rel="noopener">Résumé</a>`,
  ].filter(Boolean);
  $('#contactLinks').innerHTML = links.length ? links.join('') : '<p>Contact links are on their way.</p>';
}

/* ---------- Laptop screen ---------- */
let screenFor; // undefined until first draw, so the idle screen is drawn on load
function setScreen(i) {
  if (screenFor === i) return;
  screenFor = i;
  const box = $('#screenInner');
  box.classList.add('fade');
  setTimeout(() => {
    if (i == null) {
      box.innerHTML = `<div class="sc-boot"><span>${esc(PERSON.firstName)}'s workbench</span><b>ready</b></div>`;
    } else {
      const p = PROJECTS[i];
      box.innerHTML = p.shot
        ? `<div class="sc-shot" style="background-image:url('${esc(p.shot)}')"></div>`
        : `
        <div class="sc-bar"><i></i><i></i><i></i>build log</div>
        <p class="sc-title"><span class="sc-num">${pad(i + 1)}</span> ${esc(p.title)}</p>
        <ul class="sc-list">${p.build.items.slice(0, 3).map((t) => `<li>${esc(t.length > 92 ? t.slice(0, 90) + '…' : t)}</li>`).join('')}</ul>
        <div class="sc-chips">${p.build.stack.slice(0, 6).map((s) => `<span>${esc(s)}</span>`).join('')}</div>`;
    }
    box.classList.remove('fade');
  }, reduce ? 0 : 200);
}

/* ---------- Camera ---------- */
const world = $('#world');
const cam = { cur: shotVec('full'), tgt: shotVec('full') };
let steps = [], active = null, lastClock = '';
const clockEl = $('#clock'), tickEl = $('#tickClock');

// Everything that needs layout is read here, once per resize, never while scrolling.
let tops = [];
function measure() {
  // On phones the address bar hides and shows while scrolling. That is not a real resize: keep the old height so the picture doesn't re-zoom.
  if (innerWidth !== view.w || Math.abs(innerHeight - view.h) > 160 || !steps.length) { view.w = innerWidth; view.h = innerHeight; }
  view.phone = phone();
  view.max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  steps = $$('.story .step');
  tops = steps.map((el) => el.getBoundingClientRect().top + scrollY);
  tops.push(Infinity);
}

/* The camera holds one shot for the whole of a step, however tall it is, and moves only around the join between two steps. */
function update() {
  if (!steps.length) return;
  const sy = scrollY;
  const y = sy + view.h * (view.phone ? 0.7 : 0.5);
  const span = view.h * 0.32;
  let i = 0;
  while (y >= tops[i + 1]) i++;
  let a = i, b = i, e = 0;
  if (i > 0 && y - tops[i] < span) { a = i - 1; e = smooth((y - tops[i] + span) / (2 * span)); }
  else if (tops[i + 1] - y < span) { b = i + 1; e = smooth((y - tops[i + 1] + span) / (2 * span)); }
  const A = shotVec(steps[a].dataset.shot), B = shotVec(steps[b].dataset.shot);
  if (party != null && Math.abs(sy - party) > 40) party = null;
  cam.tgt = party != null ? shotVec('full') : A.map((v, k) => v + (B[k] - v) * e);
  if (reduce) cam.cur = [...cam.tgt];
  if (steps[i] !== active) activate(steps[i]);
  const clock = `${Math.round(clamp(sy / view.max, 0, 1) * 90)}'`;
  if (clock !== lastClock) { lastClock = clock; clockEl.textContent = clock; tickEl.textContent = clock; }
  wake();
}

// Commentary: a lower-third line for whatever is on screen
function say(text) {
  const el = $('#tickSay');
  if (!text || el.textContent === text) return;
  el.textContent = text;
  if (!reduce) el.animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
}

/* ---------- Crowd cards ----------
   Every seat holds up a card: red, or white where the letters are. They go up as a wave across the stand. */
const FONT = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  N: ['10001', '11001', '10101', '10101', '10011', '10001', '10001'],
  7: ['11111', '00001', '00010', '00100', '00100', '01000', '01000'],
};
const crowd = { cv: $('#crowd'), cards: [], t: 0, up: false, raf: 0 };
function seatCrowd() {
  const PX = 16, PY = 24; // one letter pixel = 2 x 2 cards
  const block = (word, x0, cols, start) => {
    for (let c = 0; c < cols * 2; c++) for (let r = 0; r < 22; r++) {
      const col = (c >> 1) - start, row = (r >> 1) - 2;
      const on = FONT[word[Math.floor(col / 6)]]?.[row]?.[((col % 6) + 6) % 6] === '1' && col >= 0;
      // the odd empty seat, more of them toward the edges
      const edge = Math.min(c, cols * 2 - 1 - c, r + 1, 22 - r);
      if (!on && Math.random() < (edge < 3 ? 0.4 : 0.05)) continue;
      const l = 0.8 + Math.random() * 0.2;
      crowd.cards.push({ x: x0 + c * (PX / 2), y: 10 + r * (PY / 2) + Math.random() * 1.5, fill: on ? `rgb(${245 * l | 0},${242 * l | 0},${234 * l | 0})` : `rgb(${190 * l | 0},${32 * l | 0},${42 * l | 0})`, d: Math.random() * 0.12 });
    }
  };
  block(PERSON.jersey.name, 0, 36, 5);
  block(PERSON.jersey.number, 1056, 34, 15);
}
function drawCrowd() {
  const g = crowd.cv.getContext('2d');
  g.clearRect(0, 0, crowd.cv.width, crowd.cv.height);
  if (crowd.t <= 0) return;
  for (const c of crowd.cards) {
    const k = clamp((crowd.t * 1.4 - (c.x / 1620) - c.d) / 0.22, 0, 1); // 0 = in the lap, 1 = held up
    if (!k) continue;
    g.fillStyle = c.fill;
    g.fillRect(c.x, c.y + (1 - k) * 8, 7, 10.5 * k);
  }
}
function setCrowd(up) {
  if (crowd.up === up) return;
  crowd.up = up;
  if (!crowd.cards.length) seatCrowd();
  crowd.cv.style.display = 'block';
  if (reduce) { crowd.t = up ? 1 : 0; return drawCrowd(); }
  cancelAnimationFrame(crowd.raf);
  let prev = performance.now();
  const tick = (now) => {
    crowd.t = clamp(crowd.t + ((up ? 1 : -2) * (now - prev)) / 1300, 0, 1);
    prev = now;
    drawCrowd();
    if (crowd.t === 0) crowd.cv.style.display = 'none'; // nothing to show: take it off the graphics card
    if (crowd.t !== (up ? 1 : 0)) crowd.raf = requestAnimationFrame(tick);
  };
  crowd.raf = requestAnimationFrame(tick);
}

/* After the first goal the camera pulls back so you can see the stands. Scrolling takes the camera back at once. */
let party = null; // scroll position it started from
async function celebrate() {
  party = scrollY;
  update();
  setCrowd(true);
  say('The whole stand is on its feet!');
  for (let i = 0; i < 34 && party != null; i++) await wait(100);
  party = null;
  update();
  setCrowd(active?.id === 'career');
  if (active?.id === 'pitch') say('What a finish. Time to talk to Aryan.');
}

function activate(step) {
  active = step;
  setCrowd(step.id === 'career' || party != null);
  const shot = step.dataset.shot;
  const i = step.dataset.i != null ? Number(step.dataset.i) : null;
  document.body.dataset.view = shot;
  $$('.orb').forEach((o) => o.classList.toggle('active', Number(o.dataset.go) === i));
  if (i != null) ring.target = -(i / PROJECTS.length) * Math.PI * 2;
  if (shot === 'hands') setScreen(i);
  $('#now').textContent = i != null ? `${shot === 'brain' ? 'Brain' : 'Hands'} ${pad(i + 1)}/${pad(PROJECTS.length)} ${PROJECTS[i].short}` : step.dataset.label || LABELS[shot];
  say(step.dataset.say);
  const g = step.closest('[data-nav-group]')?.dataset.navGroup;
  $$('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === g));
}

/* ---------- Ring of projects above the head ---------- */
const ring = { angle: 0, target: null };
let orbs = [], balls = [], shadows = [], sizes = [], panelLeft = 0;
const was = [];
let lamps = $('#lamps');

function placeRing(s, tx, ty, small = false) {
  const vw = view.w;
  const hx = tx + HEAD_TOP[0] * s, hy = ty + HEAD_TOP[1] * s;
  const cardH = sizes[0]?.[1] || 50;
  let rx = view.phone ? Math.min(vw * 0.36, 170) : clamp(Math.min(hx - 110, panelLeft - hx - 120), 140, 400);
  let ry = view.phone ? 46 : Math.min(rx * 0.2, 80);
  if (small) { rx = view.phone ? Math.min(vw * 0.32, 130) : Math.min(rx, 230); ry = view.phone ? 30 : 46; }
  const k = small ? 0.78 : 1;
  const cy = hy - ry - cardH * 0.6 * k;
  const n = orbs.length;
  for (let i = 0; i < n; i++) {
    const th = ring.angle + (i / n) * Math.PI * 2;
    const d = (Math.cos(th) + 1) / 2;
    const [w, h] = sizes[i];
    const x = hx + rx * Math.sin(th), y = cy + ry * Math.cos(th);
    orbs[i].style.transform = `translate3d(${(x - w / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px, 0) scale(${((0.6 + 0.4 * d) * k).toFixed(3)})`;
    // depth fades the ball, not its label: back balls go unlabelled, front ones keep a full-contrast label
    const o = view.phone ? Math.max(0, (d - 0.3) / 0.7) : 0.15 + 0.85 * d * d;
    balls[i].style.opacity = shadows[i].style.opacity = o.toFixed(2);
    // these restyle the page, so they are only written when they really change
    const front = d > 0.62, zi = Math.round(d * 10), st = was[i] || (was[i] = {});
    if (st.front !== front) orbs[i].classList.toggle('front', (st.front = front));
    if (st.zi !== zi) orbs[i].style.zIndex = st.zi = zi;
    // a ball rolling round the orbit turns by distance travelled / its radius
    balls[i].style.transform = `rotate(${((-ring.angle * rx) / 29 * 57.3).toFixed(1)}deg)`;
  }
}

/* The frame loop runs only while something is moving, then goes to sleep. */
let last = 0, awake = false, dirty = false, lastT = '';
function wake() {
  if (awake) return;
  awake = true;
  last = performance.now();
  requestAnimationFrame(frame);
}
function frame(now) {
  if (dirty) { dirty = false; update(); }
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  // quick enough to feel attached to the scroll, soft enough to hide a mouse wheel's steps
  const k = reduce ? 1 : 1 - Math.exp(-dt * (party != null ? 3.5 : 18));
  let moving = false;
  cam.cur = cam.cur.map((v, i) => {
    const d = cam.tgt[i] - v;
    if (Math.abs(d) < (i < 2 ? 0.05 : 0.0002)) return cam.tgt[i];
    moving = true;
    return v + d * k;
  });
  const [fx, fy, z, ax, ay] = cam.cur;
  const s = (z * view.h) / 1536;
  const tx = ax * view.w - fx * s, ty = ay * view.h - fy * s;
  const t = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
  if (t !== lastT) { world.style.transform = t; if (lamps) lamps.style.transform = t; lastT = t; }

  const v = document.body.dataset.view;
  const ringOn = v === 'brain' || v === 'full';
  if (ringOn) {
    if (ring.target != null) {
      const d = ((ring.target - ring.angle + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      ring.angle += d * Math.min(1, dt * 5);
      if (Math.abs(d) < 0.002) ring.target = null;
    } else if (!reduce && !ring.hover) ring.angle -= dt * 0.12;
    placeRing(s, tx, ty, v === 'full');
    moving ||= !reduce;
  }
  if (moving || dirty) requestAnimationFrame(frame);
  else awake = false;
}

/* ---------- Instant jumps (menu, project list, footballs) ----------
   A broadcast-style cut: the picture dips for a moment, the page jumps, the camera is already there. */
function jumpTo(el, block = 'start') {
  if (!el) return;
  const go = () => {
    // a card taller than the window starts at its top, not in its middle; on phones it sits under the picture
    const card = el.querySelector('.card');
    const r = card?.getBoundingClientRect();
    if (r && phone()) scrollTo(0, scrollY + r.top - innerHeight * 0.45);
    else if (r && r.height > innerHeight - 150) scrollTo(0, scrollY + r.top - 84);
    else el.scrollIntoView({ behavior: 'auto', block });
    update();
    cam.cur = [...cam.tgt];
    if (ring.target != null) { ring.angle = ring.target; ring.target = null; } // the orbit is already in place after the cut
    document.body.classList.remove('cut');
  };
  if (reduce) return go();
  document.body.classList.add('cut');
  setTimeout(go, 140);
}

/* ---------- Team sheet ---------- */
function showPlayer(skill) {
  const p = LINEUP.flat().find((x) => x.skill === skill);
  $$('.player').forEach((b) => b.setAttribute('aria-pressed', b.dataset.skill === skill));
  $('#played').innerHTML = `<strong>${esc(p.skill)}</strong> played in ${p.in.map((id) => `<a href="#p-${id}">${esc(PROJECTS.find((x) => x.id === id).short)}</a>`).join(', ')}`;
}

/* ---------- Penalty ----------
   Five places to aim; the keeper guesses one. Contact details stay visible either way. */
const ZONES = [[15, 22], [85, 22], [15, 62], [85, 62], [50, 19]]; // % of the shootout box
const DIVES = [[-34, -10, -62], [34, -10, 62], [-27, 7, -78], [27, 7, 78], [0, -16, 0]]; // keeper: x% and y% of the box height/width, tilt
let kicking = false, shots = 0, goals = 0;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function kick(zone = Math.floor(Math.random() * 5)) {
  if (kicking) return;
  kicking = true;
  const pitch = $('#pitch');
  if (active !== pitch) { jumpTo(pitch, 'center'); await wait(reduce ? 50 : 420); }
  const box = $('#shootout'), pen = $('#penBall'), keeper = $('#keeper'), ball = $('#ball'), img = $('#ball img');
  const guess = Math.floor(Math.random() * 5);
  const saved = guess === zone;
  const w = box.clientWidth, h = box.clientHeight;
  box.classList.add('busy');
  $('#penSay').textContent = 'Up steps number 7…';

  const dx = ((ZONES[zone][0] - 50) / 100) * w, dy = ((ZONES[zone][1] - 90) / 100) * h;
  const [kx, ky, tilt] = DIVES[guess];
  const fly = { duration: reduce ? 1 : 620, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' };
  const a1 = pen.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) rotate(${dx < 0 ? -420 : 420}deg) scale(.62)` }], fly);
  const a2 = keeper.animate([{ transform: 'none' }, { transform: `translate(${(kx / 100) * w}px, ${(ky / 100) * h}px) rotate(${tilt}deg)` }], { ...fly, delay: reduce ? 0 : 90 });
  // the ball at his feet goes at the same time: up, away from the camera, smaller with distance
  let far;
  if (!reduce) {
    ball.classList.add('kicked');
    far = img.animate([
      { transform: 'translate(0,0) rotate(0) scale(1)', offset: 0 },
      { transform: 'translate(-45px,-190px) rotate(-200deg) scale(0.8)', offset: 0.2 },
      { transform: 'translate(-95px,-310px) rotate(-360deg) scale(0.62)', offset: 0.42 },
      { transform: 'translate(-145px,-350px) rotate(-470deg) scale(0.48)', offset: 0.62 },
      { transform: 'translate(-190px,-325px) rotate(-540deg) scale(0.37)', offset: 0.82, opacity: 1 },
      { transform: 'translate(-220px,-290px) rotate(-575deg) scale(0.3)', offset: 1, opacity: 0 },
    ], { duration: 1100, easing: 'cubic-bezier(.2,.55,.4,1)', fill: 'forwards' });
  }
  await a1.finished;
  shots++;
  if (!saved) {
    goals++;
    $('#goal').style.left = `${cam.cur[3] * 100}%`;
    $('#goal').classList.add('show');
    $('#contact').classList.add('scored');
  }
  $('#penSay').textContent = `${saved ? 'Saved! The keeper guessed right.' : 'Goal! Now say hello.'} You've scored ${goals} of ${shots}.`;
  say(saved ? 'Saved! Great hands. Go again.' : 'What a finish. Time to talk to Aryan.');
  await wait(1500);
  $('#goal').classList.remove('show');
  if (!saved && goals === 1 && !reduce && active === pitch) await celebrate();
  a1.cancel(); a2.cancel();
  if (far) {
    far.cancel();
    // the ball rolls back to his feet from the left: one turn per circumference travelled
    await img.animate([
      { transform: 'translate(-520px,0) rotate(-372deg)', opacity: 0 },
      { transform: 'translate(-420px,0) rotate(-300deg)', opacity: 1, offset: 0.12 },
      { transform: 'translate(0,0) rotate(0)', opacity: 1 },
    ], { duration: 900, easing: 'cubic-bezier(.2,.7,.25,1)' }).finished;
    ball.classList.remove('kicked');
  }
  box.classList.remove('busy');
  kicking = false;
}

/* ---------- Boot ---------- */
render();
setScreen(null);
showPlayer('Next.js');
orbs = $$('.orb');
balls = orbs.map((o) => o.querySelector('.orb-ball'));
shadows = orbs.map((o) => o.querySelector('.orb-shadow'));
const remeasure = () => {
  sizes = orbs.map((o) => [o.offsetWidth, o.offsetHeight]);
  panelLeft = $('#story').getBoundingClientRect().left;
  measure(); update();
};
addEventListener('scroll', () => { dirty = true; wake(); }, { passive: true });
addEventListener('resize', remeasure);
addEventListener('load', remeasure);
document.fonts?.ready.then(remeasure);
new ResizeObserver(remeasure).observe($('#story'));
remeasure();
cam.cur = [...cam.tgt];
wake();

// lights: clear the opening when it ends, or straight away if someone starts using the page
const lightsOn = () => { document.documentElement.classList.remove('lights-off'); lamps?.remove(); lamps = null; };
if (!document.documentElement.classList.contains('lights-off')) lightsOn();
$('#night').addEventListener('animationend', (e) => { if (e.animationName === 'dawn') setTimeout(lightsOn, 400); });
['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((t) => addEventListener(t, lightsOn, { once: true, passive: true }));

$('#ring').addEventListener('pointerover', () => (ring.hover = true));
$('#ring').addEventListener('pointerout', () => (ring.hover = false));
document.addEventListener('click', (e) => {
  const g = e.target.closest('[data-go]');
  if (g) { e.preventDefault(); jumpTo(document.getElementById(`p-${PROJECTS[Number(g.dataset.go)].id}`), 'center'); return; }
  const z = e.target.closest('.zone');
  if (z) { kick(Number(z.dataset.zone)); return; }
  if (e.target.closest('#ball')) { kick(); return; }
  const pl = e.target.closest('.player');
  if (pl) { showPlayer(pl.dataset.skill); return; }
  const a = e.target.closest('a[href^="#"]');
  if (a && a.getAttribute('href').length > 1) {
    const el = document.querySelector(a.getAttribute('href'));
    if (!el || a.classList.contains('skip')) return;
    e.preventDefault();
    // a project link lands on that project's card; a section link on the section's first card
    const target = el.classList.contains('step') ? el : el.querySelector('.step') || el;
    jumpTo(target, 'center');
    history.replaceState(null, '', a.getAttribute('href'));
  }
});
