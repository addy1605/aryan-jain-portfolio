// The illustrated figure. Everything lives in one SVG so the "camera"
// can move by changing the viewBox.

export const HEAD = { x: 300, y: 190 };

// Camera framings in SVG units: [x, y, width, height]
export const SHOTS = {
  full: [40, 40, 520, 920],
  brain: [10, -165, 580, 510],
  hands: [150, 360, 300, 190],
  feet: [130, 620, 420, 340],
};

// Hand-placed cloud of thoughts: up the left side, over the top, down the right.
const CLOUD = [
  { x: 92, y: 282 }, { x: 66, y: 162 }, { x: 84, y: 42 },
  { x: 166, y: -66 }, { x: 255, y: -112 }, { x: 345, y: -112 }, { x: 434, y: -66 },
  { x: 516, y: 42 }, { x: 534, y: 162 }, { x: 508, y: 282 },
];

export function thoughtPositions(count) {
  if (count <= CLOUD.length) return CLOUD.slice(0, count);
  const out = [];
  for (let i = 0; i < count; i++) {
    const rad = ((195 + i * (150 / Math.max(count - 1, 1))) * Math.PI) / 180;
    const r = i % 2 === 0 ? [268, 205] : [182, 178];
    out.push({ x: 300 + r[0] * Math.cos(rad), y: 255 + r[1] * Math.sin(rad) });
  }
  return out;
}

const SKIN = '#b0703f';
const SKIN_DARK = '#8c5228';
const SKIN_DEEP = '#6e3d1c';
const HAIR = '#16100c';
const HAIR_HI = '#3b2a1f';
const RED_DARK = '#a3121b';
const CHALK = '#f4efe4';

const BALL = { x: 474, y: 896, r: 32 };

function ball() {
  const { r } = BALL;
  const pent = (cx, cy, size, rot) => {
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const a = ((rot + i * 72 - 90) * Math.PI) / 180;
      pts.push(`${(cx + size * Math.cos(a)).toFixed(1)},${(cy + size * Math.sin(a)).toFixed(1)}`);
    }
    return `<polygon points="${pts.join(' ')}" fill="#151515"/>`;
  };
  let ring = '';
  let seams = '';
  for (let i = 0; i < 5; i++) {
    const a = ((i * 72 - 54) * Math.PI) / 180;
    ring += pent(29 * Math.cos(a), 29 * Math.sin(a), 10, i * 72 + 36);
    const b = ((i * 72 - 90) * Math.PI) / 180;
    seams += `<line x1="${(11 * Math.cos(b)).toFixed(1)}" y1="${(11 * Math.sin(b)).toFixed(1)}" x2="${(21 * Math.cos(b)).toFixed(1)}" y2="${(21 * Math.sin(b)).toFixed(1)}"/>`;
  }
  return `
  <g id="ball" class="ball" transform="translate(${BALL.x} ${BALL.y})" tabindex="0" role="button" aria-label="Kick the ball to reveal contact details">
    <g class="ball-spin">
      <circle r="${r}" fill="#fbfbf8"/>
      <g clip-path="url(#ballClip)">
        ${pent(0, 0, 11, 0)}
        ${ring}
        <g stroke="#151515" stroke-width="1.6">${seams}</g>
      </g>
      <circle r="${r}" fill="url(#ballShade)"/>
      <circle r="${r}" fill="none" stroke="#151515" stroke-width="2"/>
      <ellipse cx="-11" cy="-13" rx="8" ry="5" fill="#fff" opacity=".7" transform="rotate(-35 -11 -13)"/>
    </g>
  </g>`;
}

export function figureSVG({ jerseyName, jerseyNumber }) {
  return `
<svg id="figure" viewBox="${SHOTS.full.join(' ')}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="figTitle">
  <title id="figTitle">Illustration of Aryan in a red number ${jerseyNumber} football jersey, holding up a laptop, with a football at his feet</title>
  <defs>
    <radialGradient id="mindGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f6c453" stop-opacity=".55"/>
      <stop offset="60%" stop-color="#f6c453" stop-opacity=".12"/>
      <stop offset="100%" stop-color="#f6c453" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ballShade" cx="35%" cy="30%" r="80%">
      <stop offset="0%" stop-color="#fff" stop-opacity="0"/>
      <stop offset="70%" stop-color="#000" stop-opacity=".12"/>
      <stop offset="100%" stop-color="#000" stop-opacity=".38"/>
    </radialGradient>
    <linearGradient id="skinG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#bf7c49"/>
      <stop offset="55%" stop-color="${SKIN}"/>
      <stop offset="100%" stop-color="#975a2e"/>
    </linearGradient>
    <linearGradient id="jerseyG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#c41c25"/>
      <stop offset="45%" stop-color="#e5303a"/>
      <stop offset="100%" stop-color="#b8161f"/>
    </linearGradient>
    <linearGradient id="sleeveG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e02a33"/>
      <stop offset="100%" stop-color="#bd1922"/>
    </linearGradient>
    <linearGradient id="shortsG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#e6e0d3"/>
      <stop offset="45%" stop-color="#f7f3ea"/>
      <stop offset="100%" stop-color="#d9d2c4"/>
    </linearGradient>
    <linearGradient id="sockG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#c41c25"/>
      <stop offset="50%" stop-color="#e2303a"/>
      <stop offset="100%" stop-color="#b3161f"/>
    </linearGradient>
    <linearGradient id="screenGlow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1a263f"/>
      <stop offset="100%" stop-color="#0e1526"/>
    </linearGradient>
    <linearGradient id="lidG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3a4560"/>
      <stop offset="100%" stop-color="#262f45"/>
    </linearGradient>
    <clipPath id="ballClip"><circle r="${BALL.r}"/></clipPath>
    <clipPath id="screenClip"><rect x="222" y="412" width="156" height="92" rx="3"/></clipPath>
  </defs>

  <!-- Ground shadow + floodlight -->
  <ellipse cx="320" cy="934" rx="200" ry="14" fill="#000" opacity=".38"/>
  <circle class="spot" cx="300" cy="520" r="420" fill="url(#mindGlow)" opacity=".16"/>

  <g id="links" class="links"></g>
  <circle id="mind" class="mind" cx="${HEAD.x}" cy="${HEAD.y - 20}" r="125" fill="url(#mindGlow)"/>

  <!-- ===== Legs ===== -->
  <path d="M232 664 L278 664 C278 716 274 760 272 812 L230 812 C228 760 226 716 232 664 Z" fill="url(#skinG)"/>
  <path d="M322 664 L368 664 C372 716 378 760 386 812 L344 812 C340 760 330 716 322 664 Z" fill="url(#skinG)"/>
  <path d="M244 728 q10 6 22 0" stroke="${SKIN_DARK}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>
  <path d="M340 728 q12 6 24 0" stroke="${SKIN_DARK}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>

  <!-- Socks -->
  <path d="M228 804 L274 804 L272 898 L230 898 Z" fill="url(#sockG)"/>
  <path d="M342 804 L388 804 L394 898 L352 898 Z" fill="url(#sockG)"/>
  <path d="M228 804 L274 804 L274 816 L228 816 Z" fill="${CHALK}"/>
  <path d="M342 804 L388 804 L389 816 L343 816 Z" fill="${CHALK}"/>
  <g stroke="${RED_DARK}" stroke-width="1.5" opacity=".45">
    <path d="M238 822 v70 M248 822 v72 M258 822 v72 M266 822 v70"/>
    <path d="M354 822 l2 70 M364 822 l2 72 M374 822 l2 72 M382 822 l2 70"/>
  </g>

  <!-- Boots -->
  <path d="M228 888 L274 888 C278 902 276 916 268 924 L200 926 C188 926 186 912 198 906 C212 900 222 896 228 888 Z" fill="#141414"/>
  <path d="M196 924 L270 924 L268 932 L198 932 Z" fill="#2c2c2c"/>
  <path d="M350 888 L396 888 C406 896 422 900 438 906 C450 912 448 926 436 926 L360 924 C352 916 348 902 350 888 Z" fill="#141414"/>
  <path d="M360 924 L438 924 L436 932 L362 932 Z" fill="#2c2c2c"/>
  <path d="M206 912 L262 908" stroke="#e1262f" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M368 908 L428 912" stroke="#e1262f" stroke-width="3.5" stroke-linecap="round"/>
  <g stroke="#9aa0ab" stroke-width="1.6" stroke-linecap="round">
    <path d="M236 896 l10 -3 M238 902 l10 -3"/>
    <path d="M362 893 l10 3 M364 899 l10 3"/>
  </g>
  <g fill="#555"><rect x="206" y="931" width="6" height="4" rx="1"/><rect x="226" y="931" width="6" height="4" rx="1"/><rect x="250" y="931" width="6" height="4" rx="1"/>
    <rect x="370" y="931" width="6" height="4" rx="1"/><rect x="396" y="931" width="6" height="4" rx="1"/><rect x="420" y="931" width="6" height="4" rx="1"/></g>

  <!-- ===== Shorts ===== -->
  <path d="M216 554 L384 554 L398 670 C374 677 336 677 312 671 L300 626 L288 671 C264 677 226 677 202 670 Z" fill="url(#shortsG)"/>
  <path d="M216 554 L384 554 L385 568 L215 568 Z" fill="#e8e2d5"/>
  <path d="M212 570 L201 667" stroke="#e1262f" stroke-width="8"/>
  <path d="M388 570 L399 667" stroke="#e1262f" stroke-width="8"/>
  <path d="M300 570 L300 624" stroke="#cbc4b5" stroke-width="2"/>
  <path d="M258 600 C262 628 258 650 250 668" stroke="#cbc4b5" stroke-width="2" fill="none"/>
  <path d="M344 600 C340 628 344 650 352 668" stroke="#cbc4b5" stroke-width="2" fill="none"/>

  <!-- ===== Torso ===== -->
  <g class="torso">
    <!-- Neck -->
    <path d="M279 246 L321 246 L325 292 L275 292 Z" fill="${SKIN_DARK}"/>
    <path d="M279 252 C290 266 310 266 321 252 L321 262 C310 274 290 274 279 262 Z" fill="${SKIN_DEEP}" opacity=".5"/>

    <!-- Arms -->
    <g stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M192 362 L190 446 L224 500" stroke="url(#skinG)" stroke-width="36"/>
      <path d="M408 362 L410 446 L376 500" stroke="url(#skinG)" stroke-width="36"/>
      <path d="M200 392 L199 440" stroke="${SKIN_DARK}" stroke-width="6" opacity=".35"/>
      <path d="M400 392 L401 440" stroke="${SKIN_DARK}" stroke-width="6" opacity=".35"/>
    </g>

    <!-- Jersey -->
    <path d="M204 296 C230 282 262 278 278 278 L322 278 C338 278 370 282 396 296 C404 340 394 420 390 470 L386 562 C340 573 260 573 214 562 L210 470 C206 420 196 340 204 296 Z" fill="url(#jerseyG)"/>
    <path d="M212 330 C214 400 214 480 216 560 L230 563 C228 480 226 400 226 330 Z" fill="${RED_DARK}" opacity=".45"/>
    <path d="M388 330 C386 400 386 480 384 560 L370 563 C372 480 374 400 374 330 Z" fill="${RED_DARK}" opacity=".45"/>
    <path d="M204 296 C188 300 176 312 170 330 L160 390 C176 398 200 402 222 400 L234 330 Z" fill="url(#sleeveG)"/>
    <path d="M396 296 C412 300 424 312 430 330 L440 390 C424 398 400 402 378 400 L366 330 Z" fill="url(#sleeveG)"/>
    <path d="M160 388 C176 396 200 400 222 398" stroke="${CHALK}" stroke-width="7" fill="none"/>
    <path d="M440 388 C424 396 400 400 378 398" stroke="${CHALK}" stroke-width="7" fill="none"/>
    <path d="M230 340 C236 330 240 318 238 306" stroke="${RED_DARK}" stroke-width="3" fill="none" opacity=".5"/>
    <path d="M370 340 C364 330 360 318 362 306" stroke="${RED_DARK}" stroke-width="3" fill="none" opacity=".5"/>
    <path d="M250 302 C258 330 256 356 250 378" stroke="${RED_DARK}" stroke-width="3" fill="none" opacity=".3"/>
    <path d="M350 302 C342 330 344 356 350 378" stroke="${RED_DARK}" stroke-width="3" fill="none" opacity=".3"/>
    <path d="M214 550 Q300 562 386 550" stroke="${RED_DARK}" stroke-width="7" fill="none" opacity=".8"/>
    <!-- Collar -->
    <path d="M268 279 C278 302 322 302 332 279 L322 279 C314 293 286 293 278 279 Z" fill="${CHALK}"/>
    <path d="M292 296 L300 310 L308 296" stroke="${CHALK}" stroke-width="4" fill="none" stroke-linejoin="round"/>
    <text x="300" y="342" text-anchor="middle" class="jersey-name" fill="${CHALK}">${jerseyName}</text>
    <text x="300" y="404" text-anchor="middle" class="jersey-number" fill="${CHALK}" stroke="${RED_DARK}" stroke-width="2.5" paint-order="stroke">${jerseyNumber}</text>

    <!-- Laptop held up to the viewer -->
    <g id="laptop">
      <rect x="214" y="404" width="172" height="108" rx="8" fill="url(#lidG)"/>
      <rect x="222" y="412" width="156" height="92" rx="3" fill="url(#screenGlow)"/>
      <g clip-path="url(#screenClip)" class="screen">
        <rect x="222" y="412" width="156" height="12" fill="#222e48"/>
        <circle cx="229" cy="418" r="2" fill="#ff5f57"/><circle cx="236" cy="418" r="2" fill="#febc2e"/><circle cx="243" cy="418" r="2" fill="#28c840"/>
        <text id="screenTitle" x="300" y="420.5" text-anchor="middle" class="screen-title">aryan.build</text>
        <text id="screenLabel" x="250" y="436" class="screen-label">BUILD LOG</text>
        <g class="screen-bars">
          <rect x="250" y="470" width="10" height="24" rx="1.5"/>
          <rect x="264" y="462" width="10" height="32" rx="1.5"/>
          <rect x="278" y="454" width="10" height="40" rx="1.5"/>
          <rect x="292" y="446" width="10" height="48" rx="1.5"/>
          <rect x="306" y="438" width="10" height="56" rx="1.5"/>
        </g>
        <polyline class="screen-line" points="324,488 332,478 340,481 348,466 356,460 362,446" fill="none"/>
        <g class="screen-code">
          <rect x="324" y="432" width="30" height="3" rx="1.5"/>
          <rect x="324" y="439" width="20" height="3" rx="1.5"/>
        </g>
      </g>
      <path d="M200 512 L400 512 L410 526 L190 526 Z" fill="#c9ced9"/>
      <path d="M190 526 L410 526 L408 530 L192 530 Z" fill="#9aa1b0"/>
      <rect x="282" y="512" width="36" height="4" rx="2" fill="#a6adbb"/>
    </g>

    <!-- Hands: palms behind the lid edge, fingers wrapping onto the bezel -->
    <ellipse cx="218" cy="498" rx="17" ry="22" fill="${SKIN}"/>
    <ellipse cx="382" cy="498" rx="17" ry="22" fill="${SKIN}"/>
    <g fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1">
      <rect x="216" y="476" width="17" height="9" rx="4.5"/>
      <rect x="216" y="486" width="18" height="9" rx="4.5"/>
      <rect x="216" y="496" width="18" height="9" rx="4.5"/>
      <rect x="216" y="506" width="15" height="8" rx="4"/>
      <rect x="367" y="476" width="17" height="9" rx="4.5"/>
      <rect x="366" y="486" width="18" height="9" rx="4.5"/>
      <rect x="366" y="496" width="18" height="9" rx="4.5"/>
      <rect x="369" y="506" width="15" height="8" rx="4"/>
    </g>
    <g id="handGlow" class="hand-glow">
      <circle cx="222" cy="494" r="32"/>
      <circle cx="378" cy="494" r="32"/>
    </g>
  </g>

  <!-- ===== Head ===== -->
  <g id="head" class="head">
    <!-- Ears -->
    <ellipse cx="237" cy="200" rx="11" ry="16" fill="${SKIN_DARK}"/>
    <ellipse cx="363" cy="200" rx="11" ry="16" fill="${SKIN_DARK}"/>
    <path d="M240 192 q-6 8 0 16" stroke="${SKIN_DEEP}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M360 192 q6 8 0 16" stroke="${SKIN_DEEP}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <!-- Face -->
    <path d="M300 118 C340 118 365 150 365 192 C365 236 338 270 300 272 C262 270 235 236 235 192 C235 150 260 118 300 118 Z" fill="url(#skinG)"/>
    <path d="M332 142 C362 164 366 222 338 258 C352 222 350 172 332 142 Z" fill="${SKIN_DARK}" opacity=".35"/>
    <!-- Light stubble along the jaw -->
    <path d="M243 214 C250 258 280 272 300 272 C320 272 350 258 357 214 C350 248 326 264 300 264 C274 264 250 248 243 214 Z" fill="${HAIR}" opacity=".22"/>
    <!-- Hair: short sides, volume on top -->
    <!-- Faded sides -->
    <path d="M239 196 C234 168 238 146 250 132 L262 140 C252 152 248 170 247 196 Z" fill="${HAIR}" opacity=".6"/>
    <path d="M361 196 C366 168 362 146 350 132 L338 140 C348 152 352 170 353 196 Z" fill="${HAIR}" opacity=".6"/>
    <!-- Top with a swept quiff -->
    <path d="M244 162 C240 128 258 106 288 100 C310 96 334 100 348 112 C360 124 362 144 358 162 C352 150 342 142 328 140 C310 137 292 140 276 144 C262 148 250 154 244 162 Z" fill="${HAIR}"/>
    <path d="M256 124 C262 96 292 80 324 84 C346 87 362 100 366 118 C352 106 334 100 314 101 C292 103 272 112 256 124 Z" fill="${HAIR}"/>
    <path d="M276 144 C288 130 310 124 332 130 C318 132 302 136 290 146 Z" fill="${HAIR}"/>
    <g stroke="${HAIR_HI}" stroke-width="2.2" fill="none" stroke-linecap="round">
      <path d="M270 106 C288 94 314 90 338 96"/>
      <path d="M276 120 C294 110 318 108 342 114"/>
      <path d="M290 134 C302 128 316 126 328 128"/>
    </g>
    <!-- Brows -->
    <path d="M261 172 C269 165 282 164 291 168 L290 174 C281 171 271 172 262 178 Z" fill="${HAIR}"/>
    <path d="M339 172 C331 165 318 164 309 168 L310 174 C319 171 329 172 338 178 Z" fill="${HAIR}"/>
    <!-- Eyes -->
    <g class="eyes">
      <path d="M263 191 C269 183 284 183 291 191 C284 198 269 198 263 191 Z" fill="#fbf7f0"/>
      <path d="M309 191 C316 183 331 183 337 191 C331 198 316 198 309 191 Z" fill="#fbf7f0"/>
      <circle cx="277" cy="190.5" r="5.2" fill="#3b2415"/>
      <circle cx="323" cy="190.5" r="5.2" fill="#3b2415"/>
      <circle cx="277" cy="190.5" r="2.5" fill="#0d0a08"/>
      <circle cx="323" cy="190.5" r="2.5" fill="#0d0a08"/>
      <circle cx="279" cy="188.5" r="1.4" fill="#fff"/>
      <circle cx="325" cy="188.5" r="1.4" fill="#fff"/>
      <path d="M262 191 C269 182 284 182 292 190" stroke="${HAIR}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M308 190 C316 182 331 182 338 191" stroke="${HAIR}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    </g>
    <!-- Nose -->
    <path d="M301 196 C300 207 296 213 293 217" stroke="${SKIN_DARK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M292 219 C296 223 304 223 309 219" stroke="${SKIN_DEEP}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <!-- Smile -->
    <path d="M281 235 Q300 241 319 235 Q300 252 281 235 Z" fill="#fbf7f0"/>
    <path d="M279 234 Q300 254 321 234" stroke="#5a2716" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M281 235 Q300 241 319 235" stroke="#5a2716" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M286 228 Q300 223 314 228" stroke="${HAIR}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".35"/>
    <path d="M274 230 q-3 4 -1 8 M326 230 q3 4 1 8" stroke="${SKIN_DARK}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>
  </g>

  <g id="thoughts" class="thoughts"></g>

  ${ball()}
  <g id="goal" class="goal-burst" transform="translate(${BALL.x - 20} ${BALL.y - 40})">
    <text text-anchor="middle" y="-120" class="goal-text">GOAL!</text>
  </g>
</svg>`;
}
