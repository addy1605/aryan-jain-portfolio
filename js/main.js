import { PERSON, CONTACT } from './config.js';
import { PROJECTS, PRINCIPLES, SKILLS, ALSO, HEADLINE_METRICS, TAG_LABELS } from './data.js';
import { figureSVG, SHOTS, HEAD, thoughtPositions } from './figure.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const SVG_NS = 'http://www.w3.org/2000/svg';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobileQuery = window.matchMedia('(max-width: 900px)');

const SHOT_LABELS = { full: 'Full view', brain: 'Zoom: the brain', hands: 'Zoom: the hands', feet: 'Zoom: the feet' };

/* ---------------- Content ---------------- */

const tagHTML = (t) => `<span class="tag tag-${t}">${TAG_LABELS[t]}</span>`;
const metricHTML = (m) =>
  `<li><span class="metric-value">${esc(m.value)}</span><span class="metric-label">${esc(m.label)}</span>${tagHTML(m.tag)}</li>`;
const listHTML = (items) => `<ol class="steps-list">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;

function renderContent() {
  const map = { name: PERSON.name, company: PERSON.company, role: PERSON.role, positioning: PERSON.positioning };
  $$('[data-bind]').forEach((el) => (el.textContent = map[el.dataset.bind] ?? ''));

  $('#headlineMetrics').innerHTML = HEADLINE_METRICS.map(metricHTML).join('');

  $('#jumpList').innerHTML = PROJECTS.map(
    (p, i) => `<li><a href="#p-${p.id}"><span>${pad(i + 1)}</span>${esc(p.short)}</a></li>`
  ).join('');

  $('#principles').innerHTML = PRINCIPLES.map((p) => `<li><strong>${esc(p.title)}</strong><span>${esc(p.text)}</span></li>`).join('');

  // Two scroll stops per project: the brain (thinking), then the hands (building).
  $('#work').innerHTML = PROJECTS.map((p, i) => {
    const n = pad(i + 1);
    const metrics = p.build.metrics.length
      ? `<h4>Numbers</h4><ul class="metrics metrics-sm">${p.build.metrics.map(metricHTML).join('')}</ul>`
      : '';
    return `
    <article class="step project think" id="p-${p.id}" data-shot="brain" data-project="${p.id}" data-index="${i}">
      <div class="p-head">
        <span class="p-num" aria-hidden="true">${n}</span>
        <div>
          <p class="eyebrow"><span class="mode-pill brain-pill">Brain</span> ${esc(p.category)}</p>
          <h3 class="p-title">${esc(p.title)}</h3>
          <p class="p-client">${esc(p.client)}</p>
        </div>
      </div>
      <h4>The problem</h4><p>${esc(p.think.problem)}</p>
      <h4>What I noticed</h4><p class="insight">${esc(p.think.insight)}</p>
      <h4>The calls I made</h4>${listHTML(p.think.decisions)}
    </article>
    <article class="step project build" data-shot="hands" data-project="${p.id}" data-index="${i}" aria-label="${esc(p.title)}: what I built">
      <p class="eyebrow"><span class="mode-pill hands-pill">Hands</span> ${n} · ${esc(p.short)}</p>
      <h3 class="p-title sm">What I built</h3>
      ${listHTML(p.build.items)}
      <h4>Tools in hand</h4><ul class="chips">${p.build.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      ${metrics}
      <h4>Where it landed</h4><p class="outcome">${esc(p.build.outcome)}</p>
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

/* ---------------- Figure ---------------- */

let svg;

function mountFigure() {
  $('#figureWrap').innerHTML = figureSVG({ jerseyName: PERSON.jersey.name, jerseyNumber: PERSON.jersey.number });
  svg = $('#figure');
  const positions = thoughtPositions(PROJECTS.length);

  PROJECTS.forEach((p, i) => {
    const { x, y } = positions[i];
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', HEAD.x);
    line.setAttribute('y1', HEAD.y - 40);
    line.setAttribute('x2', x.toFixed(1));
    line.setAttribute('y2', y.toFixed(1));
    line.dataset.id = p.id;
    $('#links', svg).appendChild(line);

    const g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', 'thought');
    g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'link');
    g.setAttribute('aria-label', `Go to project ${i + 1}: ${p.title}`);
    g.dataset.goto = p.id;
    g.innerHTML = `
      <g class="thought-inner" style="transition-delay:${(i * 0.04).toFixed(2)}s">
        <circle r="26"/>
        <text class="t-num" text-anchor="middle" dy="6">${pad(i + 1)}</text>
        <text class="t-label" text-anchor="middle" y="46">${esc(p.short)}</text>
      </g>`;
    $('#thoughts', svg).appendChild(g);
  });
}

/* ---------------- Scroll-linked camera ---------------- */

let steps = [];
let centers = [];
const cam = { cur: [...SHOTS.full], target: [...SHOTS.full], raf: 0 };
let active = null;

function measure() {
  steps = $$('.story [data-shot]');
  centers = steps.map((el) => {
    const r = el.getBoundingClientRect();
    return r.top + window.scrollY + r.height / 2;
  });
}

function focusLine() {
  // Where the reader's eye is: the middle of the visible text area.
  if (mobileQuery.matches) {
    const stageH = $('#stage').offsetHeight;
    return window.scrollY + stageH + (window.innerHeight - stageH) * 0.45;
  }
  return window.scrollY + window.innerHeight * 0.5;
}

function onScroll() {
  if (!steps.length) return;
  const y = focusLine();
  let i = 0;
  while (i < centers.length - 1 && centers[i + 1] <= y) i++;

  let shot;
  let nearest;
  if (y <= centers[0]) {
    shot = SHOTS[steps[0].dataset.shot];
    nearest = steps[0];
  } else if (i >= centers.length - 1) {
    shot = SHOTS[steps[i].dataset.shot];
    nearest = steps[i];
  } else {
    const t = clamp((y - centers[i]) / (centers[i + 1] - centers[i]), 0, 1);
    // Hold on each step, then glide to the next.
    const e = smooth(clamp((t - 0.22) / 0.56, 0, 1));
    const a = SHOTS[steps[i].dataset.shot];
    const b = SHOTS[steps[i + 1].dataset.shot];
    shot = a.map((v, k) => v + (b[k] - v) * e);
    nearest = t < 0.5 ? steps[i] : steps[i + 1];
  }

  cam.target = shot;
  if (reduceMotion) {
    cam.cur = [...shot];
    svg.setAttribute('viewBox', cam.cur.join(' '));
  } else if (!cam.raf) {
    cam.raf = requestAnimationFrame(tick);
  }

  if (nearest !== active) setActive(nearest);

  const max = document.documentElement.scrollHeight - window.innerHeight;
  $('#progressBar').style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
}

function tick() {
  let moving = false;
  for (let k = 0; k < 4; k++) {
    const d = cam.target[k] - cam.cur[k];
    if (Math.abs(d) > 0.05) {
      cam.cur[k] += d * 0.18;
      moving = true;
    } else cam.cur[k] = cam.target[k];
  }
  svg.setAttribute('viewBox', cam.cur.map((v) => v.toFixed(2)).join(' '));
  cam.raf = moving ? requestAnimationFrame(tick) : 0;
}

function setActive(step) {
  active = step;
  const view = step.dataset.shot;
  document.body.dataset.view = view;
  $$('.step.is-active').forEach((s) => s.classList.remove('is-active'));
  step.classList.add('is-active');

  const pid = step.dataset.project;
  const idx = pid ? Number(step.dataset.index) : -1;
  const p = idx >= 0 ? PROJECTS[idx] : null;

  $$('.thought', svg).forEach((g) => g.classList.toggle('active', g.dataset.goto === pid));
  $$('#links line', svg).forEach((l) => l.classList.toggle('active', l.dataset.id === pid));
  $('#screenTitle', svg).textContent = p ? p.short : 'aryan.build';
  $('#camText').textContent = p
    ? `${view === 'brain' ? 'Brain' : 'Hands'} · ${pad(idx + 1)} ${p.short}`
    : SHOT_LABELS[view];

  const group = step.closest('[data-nav-group]')?.dataset.navGroup;
  $$('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === group));
}

/* ---------------- Football ---------------- */

let kicking = false;
function kick() {
  if (kicking) return;
  kicking = true;
  const ball = $('#ball', svg);
  const goal = $('#goal', svg);
  const pitch = $('#pitch');
  if (active !== pitch) pitch.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  ball.classList.add('kicked');
  setTimeout(() => goal.classList.add('show'), 650);
  setTimeout(() => {
    const c = $('#contact');
    c.classList.add('scored');
    c.focus({ preventScroll: true });
  }, 900);
  setTimeout(() => {
    ball.classList.remove('kicked');
    goal.classList.remove('show');
    kicking = false;
  }, 2600);
}

/* ---------------- Events ---------------- */

function goTo(id) {
  const el = document.getElementById(`p-${id}`);
  if (el) el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}

function wireEvents() {
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScroll();
      ticking = false;
    });
  }, { passive: true });

  const remeasure = () => { measure(); onScroll(); };
  window.addEventListener('resize', remeasure);
  window.addEventListener('load', remeasure);
  if (document.fonts?.ready) document.fonts.ready.then(remeasure);
  if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe($('#story'));

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-goto]');
    if (t) return goTo(t.dataset.goto);
    if (e.target.closest('#ball') || e.target.closest('#kickBtn')) kick();
  });

  document.addEventListener('keydown', (e) => {
    const el = e.target.closest?.('[data-goto], #ball');
    if (el && el.namespaceURI === SVG_NS && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
  });
}

/* ---------------- Boot ---------------- */

renderContent();
mountFigure();
wireEvents();
measure();
onScroll();
