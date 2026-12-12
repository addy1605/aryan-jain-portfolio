import { PERSON, CONTACT } from './config.js';
import { PROJECTS, PRINCIPLES, SKILLS, ALSO, HEADLINE_METRICS, TAG_LABELS } from './data.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => window.matchMedia('(max-width: 900px)').matches;

const VIEW_LABELS = { full: 'Kick-off', brain: 'In the brain', hands: 'In the hands', feet: 'At the feet' };

/* ---------------- Content ---------------- */

const tagHTML = (t) => `<span class="tag tag-${t}">${TAG_LABELS[t]}</span>`;
const statHTML = (m) =>
  `<li><span class="stat-value">${esc(m.value)}</span><span class="stat-label">${esc(m.label)}</span>${tagHTML(m.tag)}</li>`;
const listHTML = (items) => `<ol class="calls">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;

function renderContent() {
  const map = { name: PERSON.name, company: PERSON.company, role: PERSON.role, positioning: PERSON.positioning };
  $$('[data-bind]').forEach((el) => (el.textContent = map[el.dataset.bind] ?? ''));

  $('#headlineMetrics').innerHTML = HEADLINE_METRICS.map(statHTML).join('');
  $('#jumpList').innerHTML = PROJECTS.map(
    (p, i) => `<li><a href="#p-${p.id}"><span>${pad(i + 1)}</span>${esc(p.short)}</a></li>`
  ).join('');
  $('#principles').innerHTML = PRINCIPLES.map((p) => `<li><strong>${esc(p.title)}</strong> ${esc(p.text)}</li>`).join('');

  // Two scroll stops per project: in the brain (thinking), then in the hands (building).
  $('#work').innerHTML = PROJECTS.map((p, i) => {
    const n = pad(i + 1);
    const stats = p.build.metrics.length
      ? `<h4>Numbers</h4><ul class="stats stats-sm">${p.build.metrics.map(statHTML).join('')}</ul>`
      : '';
    return `
    <article class="step" id="p-${p.id}" data-shot="brain" data-index="${i}">
      <div class="card project">
        <div class="p-head">
          <span class="p-num" aria-hidden="true">${n}</span>
          <div>
            <p class="kicker"><span class="pill pill-brain">How I thought</span>${esc(p.category)}</p>
            <h3 class="p-title">${esc(p.title)}</h3>
            <p class="p-client">${esc(p.client)}</p>
          </div>
        </div>
        <h4>The problem</h4><p>${esc(p.think.problem)}</p>
        <h4>What I noticed</h4><p class="insight">${esc(p.think.insight)}</p>
        <h4>The calls I made</h4>${listHTML(p.think.decisions)}
      </div>
    </article>
    <article class="step" data-shot="hands" data-index="${i}" aria-label="${esc(p.title)}: what I built">
      <div class="card project">
        <p class="kicker"><span class="pill pill-hands">What I built</span>${n} ${esc(p.short)}</p>
        ${listHTML(p.build.items)}
        <h4>Tools in hand</h4><ul class="chips">${p.build.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        ${stats}
        <h4>Where it landed</h4><p class="outcome">${esc(p.build.outcome)}</p>
      </div>
    </article>`;
  }).join('');

  $('#skills').innerHTML = SKILLS.map(
    (g) => `<div class="skill-group"><h3>${esc(g.group)}</h3><ul class="chips">${g.items.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>`
  ).join('');
  $('#also').innerHTML = ALSO.map((a) => `<li><strong>${esc(a.title)}</strong>${esc(a.text)}</li>`).join('');

  const links = [
    CONTACT.email && `<a href="mailto:${esc(CONTACT.email)}">Email me</a>`,
    CONTACT.linkedin && `<a href="${esc(CONTACT.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`,
    CONTACT.github && `<a href="${esc(CONTACT.github)}" target="_blank" rel="noopener">GitHub</a>`,
    CONTACT.resume && `<a href="${esc(CONTACT.resume)}" target="_blank" rel="noopener">Résumé</a>`,
  ].filter(Boolean);
  $('#contactLinks').innerHTML = links.length ? links.join('') : '<p>Contact links are on their way.</p>';
}

/* ---------------- Scroll → camera ---------------- */

let scene = null;
let steps = [];
let centers = [];
let active = null;

function measure() {
  steps = $$('.story .step');
  centers = steps.map((el) => {
    const r = el.getBoundingClientRect();
    return r.top + window.scrollY + r.height / 2;
  });
}

const stepShot = (el) => scene.shotFor(el.dataset.shot, el.dataset.index ? Number(el.dataset.index) : -1);

function onScroll() {
  if (!steps.length) return;
  const y = window.scrollY + window.innerHeight * (isMobile() ? 0.62 : 0.5);
  let i = 0;
  while (i < centers.length - 1 && centers[i + 1] <= y) i++;

  let nearest;
  let t = 0;
  if (y <= centers[0] || i >= centers.length - 1) {
    nearest = steps[i];
  } else {
    t = clamp((y - centers[i]) / (centers[i + 1] - centers[i]), 0, 1);
    nearest = t < 0.5 ? steps[i] : steps[i + 1];
  }

  if (scene) {
    const a = stepShot(steps[i]);
    if (t > 0 && i < steps.length - 1) {
      const b = stepShot(steps[i + 1]);
      const e = smooth(clamp((t - 0.2) / 0.6, 0, 1));
      scene.setCamera(a.pos.lerp(b.pos, e), a.look.lerp(b.look, e));
    } else {
      scene.setCamera(a.pos, a.look);
    }
  }

  if (nearest !== active) setActive(nearest);

  const max = document.documentElement.scrollHeight - window.innerHeight;
  $('#clock').textContent = `${Math.round((max > 0 ? window.scrollY / max : 0) * 90)}'`;
}

function setActive(step) {
  active = step;
  const view = step.dataset.shot;
  const idx = step.dataset.index ? Number(step.dataset.index) : -1;
  document.body.dataset.view = view;
  $$('.step.is-active').forEach((s) => s.classList.remove('is-active'));
  step.classList.add('is-active');
  if (scene) scene.setView(view, idx);

  $('#camText').textContent = idx >= 0
    ? `${view === 'brain' ? 'Brain' : 'Hands'} ${pad(idx + 1)}/${pad(PROJECTS.length)} ${PROJECTS[idx].short}`
    : VIEW_LABELS[view];

  const group = step.closest('[data-nav-group]')?.dataset.navGroup;
  $$('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === group));
}

/* ---------------- Football ---------------- */

function kick() {
  const pitch = $('#pitch');
  if (active !== pitch) pitch.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  const go = () => {
    if (scene && !scene.kick()) return;
    const toast = $('#goalToast');
    toast.classList.remove('show');
    void toast.offsetWidth;
    setTimeout(() => toast.classList.add('show'), 700);
    setTimeout(() => {
      const c = $('#contact');
      c.classList.add('scored');
      c.focus({ preventScroll: true });
    }, 1000);
  };
  setTimeout(go, active === pitch ? 0 : 700);
}

/* ---------------- Events ---------------- */

function goTo(index) {
  const el = document.getElementById(`p-${PROJECTS[index].id}`);
  if (el) el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
}

function wireEvents() {
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); ticking = false; });
  }, { passive: true });

  const remeasure = () => { measure(); onScroll(); };
  window.addEventListener('resize', remeasure);
  window.addEventListener('load', remeasure);
  document.fonts?.ready.then(remeasure);
  if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe($('#story'));

  $('#kickBtn').addEventListener('click', kick);

  // Clicks that land on the 3D scene (outside the cards) can pick a sphere or the ball.
  window.addEventListener('pointerdown', (e) => {
    if (!scene || e.target.closest('.card, .bug, .jumpnav, a, button')) return;
    const hit = scene.pick(e.clientX, e.clientY);
    if (hit?.type === 'thought') goTo(hit.index);
    if (hit?.type === 'ball') kick();
  });
  window.addEventListener('pointermove', (e) => {
    if (scene) scene.setPointer((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  }, { passive: true });
}

/* ---------------- Boot ---------------- */

renderContent();
wireEvents();
measure();
onScroll();

try {
  const { createScene } = await import('./scene.js');
  scene = createScene($('#stage'), { jersey: PERSON.jersey, projects: PROJECTS, ownerName: PERSON.name });
  active = null;
  measure();
  onScroll();
  document.body.classList.add('scene-ready');
} catch (err) {
  console.error(err);
  document.body.classList.add('no-3d');
  $('#loader').textContent = 'The 3D stadium could not load on this device. Everything else still works.';
}
