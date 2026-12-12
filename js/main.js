import { PERSON, CONTACT } from './config.js';
import { PROJECTS, PRINCIPLES, SKILLS, ALSO, HEADLINE_METRICS, TAG_LABELS } from './data.js';
import { figureSVG, SHOTS, HEAD, thoughtPositions } from './figure.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const SVG_NS = 'http://www.w3.org/2000/svg';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const SHOT_LABELS = {
  full: 'Full view',
  brain: 'Zoom: the brain',
  hands: 'Zoom: the hands',
  feet: 'Zoom: the feet',
};

const state = {
  chapter: 'intro',
  chapterShot: 'full',
  openId: null,
  mode: 'think',
  lastFocus: null,
};

/* ---------------- Static content ---------------- */

function bindPerson() {
  const map = { name: PERSON.name, company: PERSON.company, role: PERSON.role, positioning: PERSON.positioning };
  $$('[data-bind]').forEach((el) => (el.textContent = map[el.dataset.bind] ?? ''));
}

const tagHTML = (t) => `<span class="tag tag-${t}">${TAG_LABELS[t]}</span>`;
const metricHTML = (m) =>
  `<li><span class="metric-value">${esc(m.value)}</span><span class="metric-label">${esc(m.label)}</span>${tagHTML(m.tag)}</li>`;

function renderStatic() {
  $('#headlineMetrics').innerHTML = HEADLINE_METRICS.map(metricHTML).join('');

  $('#projectList').innerHTML = PROJECTS.map(
    (p, i) => `
    <li><button class="project-btn" type="button" data-open="${p.id}">
      <span class="project-num">${pad(i + 1)}</span>
      <span class="project-name">${esc(p.title)}</span>
      <span class="project-meta">${esc(p.category)} · ${esc(p.subtitle)}</span>
    </button></li>`
  ).join('');

  $('#principles').innerHTML = PRINCIPLES.map((p) => `<li><strong>${esc(p.title)}</strong><span>${esc(p.text)}</span></li>`).join('');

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

/* ---------------- Figure + camera ---------------- */

let svg;
const cam = { cur: [...SHOTS.full], target: [...SHOTS.full], raf: 0 };

function mountFigure() {
  $('#figureWrap').innerHTML = figureSVG({ jerseyName: PERSON.jersey.name, jerseyNumber: PERSON.jersey.number });
  svg = $('#figure');

  const positions = thoughtPositions(PROJECTS.length);
  const thoughts = $('#thoughts', svg);
  const links = $('#links', svg);

  PROJECTS.forEach((p, i) => {
    const { x, y } = positions[i];

    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', HEAD.x);
    line.setAttribute('y1', HEAD.y - 40);
    line.setAttribute('x2', x.toFixed(1));
    line.setAttribute('y2', y.toFixed(1));
    line.dataset.id = p.id;
    links.appendChild(line);

    const g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', 'thought');
    g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `Project ${i + 1}: ${p.title}`);
    g.dataset.open = p.id;
    g.innerHTML = `
      <g class="thought-inner" style="transition-delay:${(i * 0.04).toFixed(2)}s">
        <circle r="26"/>
        <text class="t-num" text-anchor="middle" dy="6">${pad(i + 1)}</text>
        <text class="t-label" text-anchor="middle" y="46">${esc(p.short)}</text>
      </g>`;
    thoughts.appendChild(g);
  });
}

function setShot(name) {
  document.body.dataset.view = name;
  $('#camText').textContent = SHOT_LABELS[name];
  cam.target = [...SHOTS[name]];
  if (reduceMotion) {
    cam.cur = [...cam.target];
    svg.setAttribute('viewBox', cam.cur.join(' '));
    return;
  }
  if (!cam.raf) cam.raf = requestAnimationFrame(tick);
}

function tick() {
  let moving = false;
  for (let i = 0; i < 4; i++) {
    const d = cam.target[i] - cam.cur[i];
    if (Math.abs(d) > 0.05) {
      cam.cur[i] += d * 0.085;
      moving = true;
    } else {
      cam.cur[i] = cam.target[i];
    }
  }
  svg.setAttribute('viewBox', cam.cur.map((v) => v.toFixed(2)).join(' '));
  cam.raf = moving ? requestAnimationFrame(tick) : 0;
}

/* ---------------- Chapters (scroll) ---------------- */

function watchChapters() {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const sec = e.target;
        state.chapter = sec.id;
        state.chapterShot = sec.dataset.shot;
        $$('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === sec.id));
        if (!state.openId) setShot(state.chapterShot);
      });
    },
    { rootMargin: '-50% 0px -50% 0px' }
  );
  $$('.chapter').forEach((s) => io.observe(s));
}

/* ---------------- Project panel ---------------- */

const panel = () => $('#panel');

function listHTML(items) {
  return `<ol class="steps">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;
}

function renderPanel() {
  const idx = PROJECTS.findIndex((p) => p.id === state.openId);
  const p = PROJECTS[idx];
  $('#panelKicker').textContent = `${pad(idx + 1)} · ${p.category}`;
  $('#panelTitle').textContent = p.title;
  $('#panelClient').textContent = p.client;
  $('#panelCount').textContent = `${idx + 1} / ${PROJECTS.length}`;

  $$('.tabs [role=tab]').forEach((t) => {
    const on = t.dataset.mode === state.mode;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
  });

  const body = $('#panelBody');
  if (state.mode === 'think') {
    body.innerHTML = `
      <h4>The problem</h4><p>${esc(p.think.problem)}</p>
      <h4>What I noticed</h4><p class="insight">${esc(p.think.insight)}</p>
      <h4>The calls I made</h4>${listHTML(p.think.decisions)}
      <button class="switch-cta" type="button" data-mode="build">Now zoom to the hands →</button>`;
  } else {
    const metrics = p.build.metrics.length
      ? `<h4>Numbers</h4><ul class="panel-metrics">${p.build.metrics.map(metricHTML).join('')}</ul>`
      : '';
    body.innerHTML = `
      <h4>What I built</h4>${listHTML(p.build.items)}
      <h4>Tools in hand</h4><ul class="chips" style="margin-bottom:20px">${p.build.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      ${metrics}
      <h4>Where it landed</h4><p class="outcome">${esc(p.build.outcome)}</p>
      <button class="switch-cta" type="button" data-mode="think">← Back to the thinking</button>`;
  }
  body.scrollTop = 0;

  // Sync the figure: highlight the bubble, label the laptop screen.
  $$('.thought', svg).forEach((g) => g.classList.toggle('active', g.dataset.open === p.id));
  $$('#links line', svg).forEach((l) => l.classList.toggle('active', l.dataset.id === p.id));
  $$('.project-btn').forEach((b) => b.classList.toggle('active', b.dataset.open === p.id));
  $('#screenTitle', svg).textContent = p.short;
}

function openProject(id, mode = 'think') {
  if (!state.openId) state.lastFocus = document.activeElement;
  state.openId = id;
  state.mode = mode;
  panel().hidden = false;
  renderPanel();
  setShot(mode === 'think' ? 'brain' : 'hands');
  $('#panelTitle').focus({ preventScroll: true });
}

function setMode(mode) {
  state.mode = mode;
  renderPanel();
  setShot(mode === 'think' ? 'brain' : 'hands');
}

function step(dir) {
  const idx = PROJECTS.findIndex((p) => p.id === state.openId);
  const next = PROJECTS[(idx + dir + PROJECTS.length) % PROJECTS.length];
  state.openId = next.id;
  renderPanel();
  setShot(state.mode === 'think' ? 'brain' : 'hands');
}

function closeProject() {
  if (!state.openId) return;
  state.openId = null;
  panel().hidden = true;
  $$('.thought.active, #links line.active, .project-btn.active').forEach((el) => el.classList.remove('active'));
  $('#screenTitle', svg).textContent = 'aryan.build';
  setShot(state.chapterShot);
  if (state.lastFocus && document.contains(state.lastFocus)) state.lastFocus.focus({ preventScroll: true });
}

/* ---------------- Football ---------------- */

let kicking = false;
function kick() {
  if (kicking) return;
  kicking = true;
  const ball = $('#ball', svg);
  const goal = $('#goal', svg);
  if (state.openId) closeProject();
  if (state.chapter !== 'pitch') $('#pitch').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  setShot('feet');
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

function wireEvents() {
  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-open]');
    if (opener) return openProject(opener.dataset.open, 'think');
    const modeBtn = e.target.closest('[data-mode]');
    if (modeBtn && state.openId) return setMode(modeBtn.dataset.mode);
    if (e.target.closest('#ball') || e.target.closest('#kickBtn')) return kick();
  });

  // Keyboard for SVG buttons (thought bubbles, ball).
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return closeProject();
    const el = e.target.closest?.('[role=button]');
    if (el && el.namespaceURI === SVG_NS && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
    if (state.openId && e.target.closest?.('.tabs') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      setMode(state.mode === 'think' ? 'build' : 'think');
      $(`.tabs [data-mode=${state.mode}]`).focus();
    }
  });

  $('#panelClose').addEventListener('click', closeProject);
  $('#prevBtn').addEventListener('click', () => step(-1));
  $('#nextBtn').addEventListener('click', () => step(1));
}

/* ---------------- Boot ---------------- */

bindPerson();
renderStatic();
mountFigure();
wireEvents();
watchChapters();
setShot('full');
