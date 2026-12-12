// The illustrated figure. Everything lives in one SVG so the "camera"
// can move by changing the viewBox.

export const HEAD = { x: 300, y: 190 };

// Camera framings in SVG units: [x, y, width, height]
export const SHOTS = {
  full: [40, 20, 520, 950],
  brain: [10, -165, 580, 510],
  hands: [165, 370, 270, 175],
  feet: [130, 620, 400, 340],
};

// Hand-placed cloud of thoughts: up the left side, over the top, down the right.
const CLOUD = [
  { x: 92, y: 282 }, { x: 66, y: 162 }, { x: 84, y: 42 },
  { x: 166, y: -66 }, { x: 255, y: -112 }, { x: 345, y: -112 }, { x: 434, y: -66 },
  { x: 516, y: 42 }, { x: 534, y: 162 }, { x: 508, y: 282 },
];

export function thoughtPositions(count) {
  if (count <= CLOUD.length) return CLOUD.slice(0, count);
  const cx = 300, cy = 255;
  const out = [];
  for (let i = 0; i < count; i++) {
    const deg = 195 + i * (150 / Math.max(count - 1, 1));
    const rad = (deg * Math.PI) / 180;
    const outer = i % 2 === 0;
    const rx = outer ? 268 : 182;
    const ry = outer ? 205 : 178;
    out.push({ x: cx + rx * Math.cos(rad), y: cy + ry * Math.sin(rad) });
  }
  return out;
}

const SKIN = '#a8693f';
const SKIN_DARK = '#8a522f';
const HAIR = '#1b120d';
const RED = '#e1262f';
const RED_DARK = '#b3151d';
const CHALK = '#f4efe4';

function ball() {
  // Pentagons clipped to the ball.
  const pent = (cx, cy, r, rot) => {
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const a = ((rot + i * 72 - 90) * Math.PI) / 180;
      pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    return `<polygon points="${pts.join(' ')}" fill="#141414"/>`;
  };
  let ring = '';
  for (let i = 0; i < 5; i++) {
    const a = ((i * 72 - 90 + 36) * Math.PI) / 180;
    ring += pent(31 * Math.cos(a), 31 * Math.sin(a), 11, i * 72 + 36);
  }
  return `
  <g id="ball" class="ball" transform="translate(448 902)" tabindex="0" role="button" aria-label="Kick the ball to reveal contact details">
    <g class="ball-spin">
      <circle r="34" fill="#fff" stroke="#141414" stroke-width="2"/>
      <g clip-path="url(#ballClip)">
        ${pent(0, 0, 12, 0)}
        ${ring}
        <g stroke="#141414" stroke-width="1.6">
          ${[0, 72, 144, 216, 288].map((d) => {
            const a = ((d - 90) * Math.PI) / 180;
            return `<line x1="${(12 * Math.cos(a)).toFixed(1)}" y1="${(12 * Math.sin(a)).toFixed(1)}" x2="${(22 * Math.cos(a)).toFixed(1)}" y2="${(22 * Math.sin(a)).toFixed(1)}"/>`;
          }).join('')}
        </g>
      </g>
      <circle r="34" fill="url(#ballShade)"/>
    </g>
  </g>`;
}

export function figureSVG({ jerseyName, jerseyNumber }) {
  return `
<svg id="figure" viewBox="${SHOTS.full.join(' ')}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="figTitle">
  <title id="figTitle">Illustration of Aryan in a red number ${jerseyNumber} football jersey, holding a laptop, with a football at his feet</title>
  <defs>
    <radialGradient id="mindGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f6c453" stop-opacity=".55"/>
      <stop offset="60%" stop-color="#f6c453" stop-opacity=".12"/>
      <stop offset="100%" stop-color="#f6c453" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ballShade" cx="35%" cy="30%" r="75%">
      <stop offset="0%" stop-color="#fff" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000" stop-opacity=".28"/>
    </radialGradient>
    <linearGradient id="screenGlow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#18233a"/>
      <stop offset="100%" stop-color="#0e1526"/>
    </linearGradient>
    <clipPath id="ballClip"><circle r="34"/></clipPath>
    <clipPath id="screenClip"><rect x="222" y="412" width="156" height="92" rx="3"/></clipPath>
  </defs>

  <!-- Floodlight halo + ground -->
  <ellipse cx="300" cy="940" rx="215" ry="16" fill="#000" opacity=".35"/>
  <circle class="spot" cx="300" cy="520" r="420" fill="url(#mindGlow)" opacity=".18"/>

  <!-- Thought links + bubbles are drawn by main.js into these layers -->
  <g id="links" class="links"></g>
  <circle id="mind" class="mind" cx="${HEAD.x}" cy="${HEAD.y - 20}" r="120" fill="url(#mindGlow)"/>

  <!-- Legs -->
  <g stroke-linecap="round">
    <line x1="254" y1="650" x2="250" y2="810" stroke="${SKIN}" stroke-width="40"/>
    <line x1="346" y1="650" x2="364" y2="810" stroke="${SKIN}" stroke-width="40"/>
    <line x1="250" y1="815" x2="248" y2="898" stroke="${RED}" stroke-width="42"/>
    <line x1="364" y1="815" x2="374" y2="898" stroke="${RED}" stroke-width="42"/>
    <line x1="232" y1="826" x2="266" y2="826" stroke="${CHALK}" stroke-width="5"/>
    <line x1="348" y1="826" x2="382" y2="826" stroke="${CHALK}" stroke-width="5"/>
  </g>
  <!-- Boots -->
  <path d="M222 900 h46 v14 q0 14 -14 14 h-58 q-14 0 -12 -10 q4 -14 38 -18z" fill="#121212"/>
  <path d="M354 900 h44 q36 4 40 18 q2 10 -12 10 h-60 q-12 0 -12 -14z" fill="#121212"/>
  <path d="M362 922 h66" stroke="${RED}" stroke-width="3"/>
  <path d="M196 922 h66" stroke="${RED}" stroke-width="3"/>

  <!-- Shorts -->
  <path d="M220 548 L380 548 L392 668 L310 668 L300 618 L290 668 L208 668 Z" fill="${CHALK}"/>
  <path d="M216 560 L206 664" stroke="${RED}" stroke-width="7"/>
  <path d="M384 560 L394 664" stroke="${RED}" stroke-width="7"/>

  <!-- Neck -->
  <rect x="281" y="246" width="38" height="44" rx="10" fill="${SKIN_DARK}"/>

  <!-- Arms (behind the jersey sleeves) -->
  <g stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M214 330 L196 444 L230 506" stroke="${SKIN}" stroke-width="34"/>
    <path d="M386 330 L404 444 L370 506" stroke="${SKIN}" stroke-width="34"/>
  </g>

  <!-- Jersey -->
  <path d="M206 290 Q300 270 394 290 L384 560 Q300 572 216 560 Z" fill="${RED}"/>
  <path d="M206 290 L180 300 L172 392 L226 398 L238 312 Z" fill="${RED}"/>
  <path d="M394 290 L420 300 L428 392 L374 398 L362 312 Z" fill="${RED}"/>
  <path d="M172 386 L226 392" stroke="${CHALK}" stroke-width="6"/>
  <path d="M428 386 L374 392" stroke="${CHALK}" stroke-width="6"/>
  <path d="M216 548 Q300 560 384 548" stroke="${RED_DARK}" stroke-width="8" fill="none"/>
  <path d="M272 283 L300 318 L328 283" stroke="${CHALK}" stroke-width="7" fill="none" stroke-linejoin="round"/>
  <text x="300" y="342" text-anchor="middle" class="jersey-name" fill="${CHALK}">${jerseyName}</text>
  <text x="300" y="402" text-anchor="middle" class="jersey-number" fill="${CHALK}">${jerseyNumber}</text>

  <!-- Laptop held up to the viewer -->
  <g id="laptop">
    <rect x="216" y="406" width="168" height="104" rx="7" fill="#2a3349"/>
    <rect x="222" y="412" width="156" height="92" rx="3" fill="url(#screenGlow)"/>
    <g clip-path="url(#screenClip)" class="screen">
      <rect x="222" y="412" width="156" height="12" fill="#222e48"/>
      <circle cx="229" cy="418" r="2" fill="#ff5f57"/><circle cx="236" cy="418" r="2" fill="#febc2e"/><circle cx="243" cy="418" r="2" fill="#28c840"/>
      <text id="screenTitle" x="300" y="421" text-anchor="middle" class="screen-title">aryan.build</text>
      <g class="screen-bars">
        <rect x="232" y="470" width="10" height="24" rx="1.5"/>
        <rect x="247" y="462" width="10" height="32" rx="1.5"/>
        <rect x="262" y="454" width="10" height="40" rx="1.5"/>
        <rect x="277" y="446" width="10" height="48" rx="1.5"/>
        <rect x="292" y="436" width="10" height="58" rx="1.5"/>
      </g>
      <polyline class="screen-line" points="312,488 324,476 336,480 348,462 360,456 370,440" fill="none"/>
      <g class="screen-code">
        <rect x="312" y="432" width="40" height="3" rx="1.5"/>
        <rect x="312" y="439" width="26" height="3" rx="1.5"/>
        <rect x="318" y="446" width="34" height="3" rx="1.5"/>
      </g>
      <text id="screenLabel" x="232" y="439" class="screen-label">BUILD LOG</text>
    </g>
    <path d="M202 510 L398 510 L408 524 L192 524 Z" fill="#c8cdd8"/>
    <rect x="282" y="510" width="36" height="4" rx="2" fill="#a6adbb"/>
  </g>

  <!-- Hands gripping the laptop -->
  <ellipse cx="226" cy="510" rx="19" ry="22" fill="${SKIN}"/>
  <ellipse cx="374" cy="510" rx="19" ry="22" fill="${SKIN}"/>
  <path d="M212 500 q10 -6 20 0 M212 510 q10 -6 20 0" stroke="${SKIN_DARK}" stroke-width="2" fill="none"/>
  <path d="M368 500 q10 -6 20 0 M368 510 q10 -6 20 0" stroke="${SKIN_DARK}" stroke-width="2" fill="none"/>
  <g id="handGlow" class="hand-glow">
    <circle cx="226" cy="510" r="34" />
    <circle cx="374" cy="510" r="34" />
  </g>

  <!-- Head -->
  <g id="head">
    <ellipse cx="238" cy="198" rx="11" ry="16" fill="${SKIN_DARK}"/>
    <ellipse cx="362" cy="198" rx="11" ry="16" fill="${SKIN_DARK}"/>
    <ellipse cx="300" cy="192" rx="62" ry="72" fill="${SKIN}"/>
    <path d="M236 186 C228 128 262 104 302 104 C344 104 374 130 364 186 C358 160 344 146 322 142 C300 150 266 146 248 158 C242 166 238 176 236 186 Z" fill="${HAIR}"/>
    <path d="M258 116 C278 96 330 92 352 118" stroke="${HAIR}" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M266 176 q12 -7 24 0" stroke="${HAIR}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M310 176 q12 -7 24 0" stroke="${HAIR}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g class="eyes">
      <ellipse cx="278" cy="194" rx="5" ry="6" fill="#1b120d"/>
      <ellipse cx="322" cy="194" rx="5" ry="6" fill="#1b120d"/>
    </g>
    <path d="M300 200 q-5 16 4 18" stroke="${SKIN_DARK}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M280 232 q20 16 40 0" stroke="#5c2a1a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M250 222 C258 262 342 262 350 222 C340 248 260 248 250 222 Z" fill="${HAIR}" opacity=".55"/>
  </g>

  <g id="thoughts" class="thoughts"></g>

  ${ball()}
  <g id="goal" class="goal-burst" transform="translate(448 880)">
    <text text-anchor="middle" y="-60" class="goal-text">GOAL!</text>
  </g>
</svg>`;
}
