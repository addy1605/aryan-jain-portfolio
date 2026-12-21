import { PERSON, CONTACT } from './config.js';
import { PROJECTS, PRINCIPLES, SKILLS, EXPERIENCE, CERTS } from './data.js';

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

const shotVec = (name) => {
  const s = SHOTS[name];
  const m = phone() ? 1 : 0;
  return [s.f[0], s.f[1], s.z[m], s.a[m][0], s.a[m][1]];
};

/* ---------- Content ---------- */
const listHTML = (items) => `<ol class="calls">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;

function render() {
  const [first, ...rest] = PERSON.name.split(' ');
  const map = { name: PERSON.name, first, last: rest.join(' '), company: PERSON.company, role: PERSON.role, positioning: PERSON.positioning };
  $$('[data-bind]').forEach((el) => (el.textContent = map[el.dataset.bind] ?? ''));

  $('#jumpList').innerHTML = PROJECTS.map((p, i) => `<li><a href="#p-${p.id}"><span>${pad(i + 1)}</span>${esc(p.short)}</a></li>`).join('');
  $('#principles').innerHTML = PRINCIPLES.map((p) => `<li><strong>${esc(p.title)}.</strong> ${esc(p.text)}</li>`).join('');
  $('#experience').innerHTML = EXPERIENCE.map((e) => `<li><strong>${esc(e.role)}</strong><span>${esc(e.when)}</span><em>${esc(e.org)}</em></li>`).join('');
  $('#certs').textContent = `Certifications: ${CERTS.join(', ')}`;
  $('#skills').innerHTML = SKILLS.map((g) => `<div class="skill-group"><h3>${esc(g.group)}</h3><p>${g.items.map(esc).join(', ')}</p></div>`).join('');

  // Each project: one stop in the brain (thinking), one at the hands (building).
  $('#work').innerHTML = PROJECTS.map((p, i) => {
    const n = pad(i + 1);
    return `
    <article class="step project" id="p-${p.id}" data-shot="brain" data-i="${i}">
      <div class="card">
        <div class="p-head"><span class="p-num" aria-hidden="true">${n}</span>
          <div><p class="kicker"><span class="pill pill-brain">How I thought</span>${esc(p.category)}</p>
          <h3 class="p-title">${esc(p.title)}</h3><p class="p-client">${esc(p.client)}</p></div></div>
        <h4>The problem</h4><p>${esc(p.think.problem)}</p>
        <h4>What I noticed</h4><p class="insight">${esc(p.think.insight)}</p>
        <h4>The calls I made</h4>${listHTML(p.think.decisions)}
      </div>
    </article>
    <article class="step project" data-shot="hands" data-i="${i}" aria-label="${esc(p.title)}: what I built">
      <div class="card">
        <p class="kicker"><span class="pill pill-hands">What I built</span>${n} ${esc(p.short)}</p>${p.shot ? `
        <img class="shot" src="${esc(p.shot)}" alt="Screen from ${esc(p.title)}" width="1280" height="800" loading="lazy" />` : ''}
        ${listHTML(p.build.items)}
        <h4>Tools</h4><ul class="chips">${p.build.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        <h4>Where it landed</h4><p>${esc(p.build.outcome)}</p>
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
let steps = [], centers = [], active = null;
const clockEl = $('#clock');

function measure() {
  steps = $$('.story .step');
  centers = steps.map((el) => { const r = el.getBoundingClientRect(); return r.top + scrollY + r.height / 2; });
}

function onScroll() {
  if (!steps.length) return;
  const y = scrollY + innerHeight * (phone() ? 0.7 : 0.5);
  let i = 0;
  while (i < centers.length - 1 && centers[i + 1] <= y) i++;
  let t = 0;
  if (y > centers[0] && i < centers.length - 1) t = clamp((y - centers[i]) / (centers[i + 1] - centers[i]), 0, 1);
  const a = shotVec(steps[i].dataset.shot);
  const b = i < steps.length - 1 ? shotVec(steps[i + 1].dataset.shot) : a;
  const e = smooth(clamp((t - 0.2) / 0.6, 0, 1));
  cam.tgt = a.map((v, k) => v + (b[k] - v) * e);
  if (reduce) cam.cur = [...cam.tgt];
  const near = t < 0.5 ? steps[i] : steps[i + 1] || steps[i];
  if (near !== active) activate(near);
  const max = document.documentElement.scrollHeight - innerHeight;
  const clock = `${Math.round((max > 0 ? scrollY / max : 0) * 90)}'`;
  if (clockEl.textContent !== clock) clockEl.textContent = clock;
}

function activate(step) {
  active = step;
  const view = step.dataset.shot;
  const i = step.dataset.i != null ? Number(step.dataset.i) : null;
  document.body.dataset.view = view;
  $$('.step.on').forEach((s) => s.classList.remove('on'));
  step.classList.add('on');
  $$('.orb').forEach((o) => o.classList.toggle('active', Number(o.dataset.go) === i));
  if (i != null) ring.target = -(i / PROJECTS.length) * Math.PI * 2;
  if (view === 'hands') setScreen(i);
  $('#now').textContent = i != null ? `${view === 'brain' ? 'Brain' : 'Hands'} ${pad(i + 1)}/${pad(PROJECTS.length)} ${PROJECTS[i].short}` : LABELS[view];
  const g = step.closest('[data-nav-group]')?.dataset.navGroup;
  $$('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === g));
}

/* ---------- Ring of projects above the head ---------- */
const ring = { angle: 0, target: null };
let orbs = [], balls = [], sizes = [], panelLeft = 0;

function placeRing(s, tx, ty, small = false) {
  const vw = innerWidth;
  const hx = tx + HEAD_TOP[0] * s, hy = ty + HEAD_TOP[1] * s;
  const cardH = sizes[0]?.[1] || 50;
  let rx = phone() ? Math.min(vw * 0.36, 170) : clamp(Math.min(hx - 110, panelLeft - hx - 120), 140, 400);
  let ry = phone() ? 46 : Math.min(rx * 0.2, 80);
  if (small) { rx = phone() ? Math.min(vw * 0.32, 130) : Math.min(rx, 230); ry = phone() ? 30 : 46; }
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
    const o = phone() ? Math.max(0, (d - 0.3) / 0.7) : 0.15 + 0.85 * d * d;
    orbs[i].style.setProperty('--o', o.toFixed(3));
    orbs[i].classList.toggle('front', d > 0.62);
    orbs[i].style.visibility = o < 0.02 ? 'hidden' : '';
    orbs[i].style.zIndex = Math.round(d * 10);
    // a ball rolling round the orbit turns by distance travelled / its radius
    balls[i].style.transform = `rotate(${((-ring.angle * rx) / 29 * 57.3).toFixed(1)}deg)`;
  }
}

let last = performance.now();
let lastT = '', lastGx = '';
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  const k = reduce ? 1 : 1 - Math.exp(-dt * 8);
  cam.cur = cam.cur.map((v, i) => v + (cam.tgt[i] - v) * k);
  const [fx, fy, z, ax, ay] = cam.cur;
  const s = (z * innerHeight) / 1536;
  const tx = ax * innerWidth - fx * s, ty = ay * innerHeight - fy * s;
  const t = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
  if (t !== lastT) { world.style.transform = t; lastT = t; }
  const gx = `${Math.round(ax * 100)}%`;
  if (gx !== lastGx) { document.documentElement.style.setProperty('--gx', gx); lastGx = gx; }

  const v = document.body.dataset.view;
  const ringOn = v === 'brain' || v === 'full';
  if (ringOn) {
    if (ring.target != null) {
      const d = ((ring.target - ring.angle + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      ring.angle += d * Math.min(1, dt * 4);
      if (Math.abs(d) < 0.002) ring.target = null;
    } else if (!reduce && !ring.hover) ring.angle -= dt * 0.12;
    placeRing(s, tx, ty, v === 'full');
  }
  requestAnimationFrame(frame);
}

/* ---------- Instant jumps (menu, project list, footballs) ----------
   A broadcast-style cut: the picture dips for a moment, the page jumps, the camera is already there. */
function jumpTo(el, block = 'start') {
  if (!el) return;
  const go = () => {
    el.scrollIntoView({ behavior: 'auto', block });
    onScroll();
    cam.cur = [...cam.tgt];
    if (ring.target != null) { ring.angle = ring.target; ring.target = null; } // the orbit is already in place after the cut
    document.body.classList.remove('cut');
  };
  if (reduce) return go();
  document.body.classList.add('cut');
  setTimeout(go, 140);
}

/* ---------- Kick ---------- */
let kicking = false;
function kick() {
  if (kicking) return;
  kicking = true;
  const pitch = $('#pitch');
  const img = $('#ball img');
  const go = () => {
    $('#ball').classList.add('kicked');
    if (reduce) {
      $('#goal').classList.add('show');
      setTimeout(() => { $('#goal').classList.remove('show'); $('#ball').classList.remove('kicked'); kicking = false; }, 1200);
      return scored();
    }
    // a lofted shot away from the camera, drawn to stay on screen at the feet close-up:
    // it rises, peaks, drops toward the far side and gets smaller with distance; spin slows as it travels
    const shot = img.animate([
      { transform: 'translate(0,0) rotate(0) scale(1)', offset: 0 },
      { transform: 'translate(-45px,-190px) rotate(-200deg) scale(0.8)', offset: 0.2 },
      { transform: 'translate(-95px,-310px) rotate(-360deg) scale(0.62)', offset: 0.42 },
      { transform: 'translate(-145px,-350px) rotate(-470deg) scale(0.48)', offset: 0.62 },
      { transform: 'translate(-190px,-325px) rotate(-540deg) scale(0.37)', offset: 0.82, opacity: 1 },
      { transform: 'translate(-220px,-290px) rotate(-575deg) scale(0.3)', offset: 1, opacity: 0 },
], { duration: 1300, easing: 'cubic-bezier(.2,.55,.4,1)', fill: 'forwards' });
    setTimeout(() => $('#goal').classList.add('show'), 1050);
    setTimeout(scored, 1250);
    shot.finished.then(() => new Promise((r) => setTimeout(r, 900))).then(() => {
      $('#goal').classList.remove('show');
      shot.cancel();
      // the ball rolls back to his feet from the left: one turn per circumference travelled
      return img.animate([
        { transform: 'translate(-520px,0) rotate(-372deg)', opacity: 0 },
        { transform: 'translate(-420px,0) rotate(-300deg)', opacity: 1, offset: 0.12 },
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
      ], { duration: 1100, easing: 'cubic-bezier(.2,.7,.25,1)' }).finished;
    }).then(() => { $('#ball').classList.remove('kicked'); kicking = false; });
  };
  const scored = () => { const c = $('#contact'); c.classList.add('scored'); c.focus({ preventScroll: true }); };
  if (active !== pitch) { jumpTo(pitch, 'center'); setTimeout(go, reduce ? 50 : 320); }
  else go();
}

/* ---------- Boot ---------- */
render();
setScreen(null);
orbs = $$('.orb');
balls = orbs.map((o) => o.querySelector('.orb-ball'));
const remeasure = () => {
  sizes = orbs.map((o) => [o.offsetWidth, o.offsetHeight]);
  panelLeft = $('#story').getBoundingClientRect().left;
  measure(); onScroll();
};
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', remeasure);
addEventListener('load', remeasure);
document.fonts?.ready.then(remeasure);
new ResizeObserver(remeasure).observe($('#story'));
remeasure();
cam.cur = [...cam.tgt];
requestAnimationFrame(frame);

$('#ring').addEventListener('pointerover', () => (ring.hover = true));
$('#ring').addEventListener('pointerout', () => (ring.hover = false));
document.addEventListener('click', (e) => {
  const g = e.target.closest('[data-go]');
  if (g) { e.preventDefault(); jumpTo(document.getElementById(`p-${PROJECTS[Number(g.dataset.go)].id}`), 'center'); return; }
  if (e.target.closest('#ball, #kickBtn')) { kick(); return; }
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
