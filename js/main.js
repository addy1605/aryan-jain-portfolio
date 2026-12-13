import { PERSON, CONTACT } from './config.js';
import { PROJECTS, PRINCIPLES, SKILLS, HEADLINE_METRICS, TAG_LABELS } from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- Content ---------------- */

const tagHTML = (t) => `<span class="tag tag-${t}">${TAG_LABELS[t]}</span>`;
const statHTML = (m) => `<li><span class="stat-value">${esc(m.value)}</span><span class="stat-label">${esc(m.label)}</span>${tagHTML(m.tag)}</li>`;

function renderContent() {
  const [first, ...rest] = PERSON.name.split(' ');
  const map = { name: PERSON.name, first, last: rest.join(' '), role: PERSON.role, positioning: PERSON.positioning };
  $$('[data-bind]').forEach((el) => (el.textContent = map[el.dataset.bind] ?? ''));

  $('#ring').innerHTML = PROJECTS.map((p, i) => `
    <button class="orb" type="button" role="listitem" data-open="${i}" aria-label="Project ${i + 1}: ${esc(p.title)}">
      <span class="orb-num">${pad(i + 1)}</span>
      <span class="orb-title">${esc(p.short)}</span>
      <span class="orb-cat">${esc(p.category)}</span>
    </button>`).join('');

  $('#projectIndex').innerHTML = PROJECTS.map((p, i) => `
    <li><button class="row" type="button" data-open="${i}">
      <span class="row-num">${pad(i + 1)}</span>
      <span class="row-title">${esc(p.title)}<span class="row-sub">${esc(p.subtitle)}</span></span>
      <span class="row-cat">${esc(p.category)}</span>
    </button></li>`).join('');

  $('#headlineMetrics').innerHTML = HEADLINE_METRICS.map(statHTML).join('');
  $('#principles').innerHTML = PRINCIPLES.map((p) => `<li><strong>${esc(p.title)}</strong>${esc(p.text)}</li>`).join('');
  $('#skills').innerHTML = SKILLS.map((g) => `<div class="skill-group"><h4>${esc(g.group)}</h4><p>${g.items.map(esc).join(', ')}</p></div>`).join('');

  const links = [
    CONTACT.email && `<a href="mailto:${esc(CONTACT.email)}">Email me</a>`,
    CONTACT.linkedin && `<a href="${esc(CONTACT.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`,
    CONTACT.github && `<a href="${esc(CONTACT.github)}" target="_blank" rel="noopener">GitHub</a>`,
    CONTACT.resume && `<a href="${esc(CONTACT.resume)}" target="_blank" rel="noopener">Résumé</a>`,
  ].filter(Boolean);
  $('#contactLinks').innerHTML = links.length ? links.join('') : '<p>Contact links are on their way.</p>';
}

/* ---------------- Ring of projects above the head ---------------- */

const ring = { angle: 0, target: null, paused: false, cx: 0, cy: 0, rx: 0, ry: 0 };
let orbs = [];

function layoutRing() {
  const hero = $('.hero');
  const img = $('#aryan');
  const H = hero.clientHeight, W = hero.clientWidth;
  const mobile = W <= 860;
  const ih = img.getBoundingClientRect().height || H * 0.58;
  // The photo is anchored so his head (41% across the image) sits at headX.
  const headX = W * (mobile ? 0.52 : 0.5);
  const headTop = H - ih + ih * 0.016;
  hero.style.setProperty('--photo-left', `${headX}px`);
  hero.style.setProperty('--head-x', `${headX}px`);

  orbs = $$('.orb');
  sizes = orbs.map((el) => [el.offsetWidth, el.offsetHeight]);
  const cardH = Math.max(...sizes.map((s) => s[1]));
  const topLimit = mobile ? 70 : 96; // keep clear of the nav (and hero copy on phones)
  ring.rx = Math.min(W * (mobile ? 0.34 : 0.4), 600);
  ring.ry = Math.min(ring.rx * (mobile ? 0.78 : 0.2), 120);
  ring.cy = headTop - ring.ry - cardH * 0.5 - (mobile ? 10 : 18);
  const backTop = ring.cy - ring.ry - cardH * 0.3;
  if (backTop < topLimit) {
    const lack = topLimit - backTop;
    ring.ry = Math.max(30, ring.ry - lack / 2);
    ring.cy = headTop - ring.ry - cardH * 0.5 - (mobile ? 10 : 18);
  }
  ring.cx = headX;
  ring.mobile = mobile;
  const line = $('#orbitLine');
  line.setAttribute('cx', ring.cx);
  line.setAttribute('cy', ring.cy);
  line.setAttribute('rx', ring.rx);
  line.setAttribute('ry', ring.ry);
  placeOrbs();
}

let sizes = [];
function placeOrbs() {
  const n = orbs.length;
  for (let i = 0; i < n; i++) {
    const el = orbs[i];
    const [w, h] = sizes[i] || [0, 0];
    const th = ring.angle + (i / n) * Math.PI * 2;
    const depth = (Math.cos(th) + 1) / 2; // 1 = front, 0 = back
    const x = ring.cx + ring.rx * Math.sin(th);
    const y = ring.cy + ring.ry * Math.cos(th);
    const s = 0.5 + 0.5 * depth;
    el.style.transform = `translate3d(${(x - w / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
    const op = ring.mobile ? Math.max(0, (depth - 0.35) / 0.65) : 0.12 + 0.88 * depth * depth;
    el.style.opacity = op.toFixed(3);
    el.style.visibility = op < 0.03 ? 'hidden' : 'visible';
    el.style.zIndex = depth > 0.55 ? 4 : 2; // front of the ring passes in front of Aryan
  }
}

let last = performance.now();
function tick(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (ring.target !== null) {
    const d = ((ring.target - ring.angle + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    ring.angle += d * Math.min(1, dt * 6);
    if (Math.abs(d) < 0.002) ring.target = null;
  } else if (!ring.paused && !reduceMotion) {
    ring.angle -= dt * 0.16;
  }
  placeOrbs();
  requestAnimationFrame(tick);
}

function bringToFront(i) {
  ring.target = -(i / orbs.length) * Math.PI * 2;
}

/* ---------------- Parallax ---------------- */

function parallax(e) {
  if (reduceMotion) return;
  const x = e.clientX / window.innerWidth - 0.5;
  const y = e.clientY / window.innerHeight - 0.5;
  $$('[data-depth]').forEach((el) => {
    const d = Number(el.dataset.depth);
    el.style.setProperty('--px', `${(x * 30 * d).toFixed(1)}px`);
    el.style.setProperty('--py', `${(y * 16 * d).toFixed(1)}px`);
  });
}

/* ---------------- Case study ---------------- */

let openIdx = -1;
let lastFocus = null;

function renderCase(i) {
  const p = PROJECTS[i];
  $('#caseNum').textContent = `${pad(i + 1)} / ${pad(PROJECTS.length)}`;
  $('#caseCat').textContent = p.category;
  $('#caseTitle').textContent = p.title;
  $('#caseClient').textContent = p.client;
  $('#caseThink').innerHTML = `
    <h4>The problem</h4><p>${esc(p.think.problem)}</p>
    <h4>What I noticed</h4><p class="insight">${esc(p.think.insight)}</p>
    <h4>The calls I made</h4><ol class="calls">${p.think.decisions.map((d) => `<li>${esc(d)}</li>`).join('')}</ol>`;
  const stats = p.build.metrics.length ? `<h4>Numbers</h4><ul class="stats">${p.build.metrics.map(statHTML).join('')}</ul>` : '';
  $('#caseBuild').innerHTML = `
    <ol class="calls">${p.build.items.map((d) => `<li>${esc(d)}</li>`).join('')}</ol>
    <h4>Tools</h4><ul class="chips">${p.build.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
    ${stats}
    <h4>Where it landed</h4><p>${esc(p.build.outcome)}</p>`;
  $('#case').scrollTop = 0;
}

function openCase(i) {
  if (openIdx < 0) lastFocus = document.activeElement;
  openIdx = i;
  renderCase(i);
  $('#case').hidden = false;
  document.body.style.overflow = 'hidden';
  $('#caseTitle').focus({ preventScroll: true });
}

function closeCase() {
  if (openIdx < 0) return;
  openIdx = -1;
  $('#case').hidden = true;
  document.body.style.overflow = '';
  lastFocus?.focus({ preventScroll: true });
}

const step = (d) => { openIdx = (openIdx + d + PROJECTS.length) % PROJECTS.length; renderCase(openIdx); };

/* ---------------- Wire up ---------------- */

renderContent();

const img = $('#aryan');
if (img.complete) layoutRing(); else img.addEventListener('load', layoutRing);
window.addEventListener('resize', layoutRing);
document.fonts?.ready.then(layoutRing);
requestAnimationFrame(tick);

$('#ring').addEventListener('pointerenter', () => (ring.paused = true), true);
$('#ring').addEventListener('pointerleave', () => (ring.paused = false), true);
$('#ring').addEventListener('focusin', (e) => {
  const b = e.target.closest('.orb');
  if (b) { ring.paused = true; bringToFront(Number(b.dataset.open)); }
});
$('#ring').addEventListener('focusout', () => (ring.paused = false));

document.addEventListener('click', (e) => {
  const o = e.target.closest('[data-open]');
  if (o) {
    const i = Number(o.dataset.open);
    if (o.classList.contains('orb')) { bringToFront(i); setTimeout(() => openCase(i), reduceMotion ? 0 : 380); }
    else openCase(i);
  }
});
window.addEventListener('pointermove', parallax, { passive: true });
document.addEventListener('keydown', (e) => {
  if (openIdx < 0) return;
  if (e.key === 'Escape') closeCase();
  if (e.key === 'ArrowRight') step(1);
  if (e.key === 'ArrowLeft') step(-1);
});
$('#caseClose').addEventListener('click', closeCase);
$('#casePrev').addEventListener('click', () => step(-1));
$('#caseNext').addEventListener('click', () => step(1));
