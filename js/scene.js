// 3D stadium + Aryan, built from primitives with three.js.
// The camera is driven from outside (main.js) by scroll position.
import * as THREE from 'three';

const SKIN = 0xb0703f;
const HAIR = 0x17100b;
const KIT = 0xf3f2ee;
const RED = 0xd62839;
const SHORTS = 0x16181d;

// Camera framings: where the camera sits and what it looks at.
const SHOTS = {
  full: { pos: [2.7, 1.7, 5.2], look: [0, 1.0, 0] },
  brain: { pos: [0, 1.8, 2.35], look: [0, 1.72, 0] },
  hands: { pos: [0.4, 1.28, 1.55], look: [0, 1.06, 0.22] },
  feet: { pos: [1.35, 0.55, 1.75], look: [0.15, 0.2, 0.15] },
};

const v3 = (a) => new THREE.Vector3(...a);

/* ---------------- Textures drawn on canvas ---------------- */

function canvasTex(w, h, draw, { repeat, srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  t.anisotropy = 8;
  return t;
}

function pitchTexture() {
  const W = 2048, H = 1408, ppm = W / 160; // pixels per metre; plane is 160 x 110
  return canvasTex(W, H, (g) => {
    const cx = W / 2, cy = H / 2;
    for (let i = 0; i < 22; i++) {
      g.fillStyle = i % 2 ? '#1f5a32' : '#24663a';
      g.fillRect(i * (W / 22), 0, W / 22 + 1, H);
    }
    const m = (v) => v * ppm;
    g.strokeStyle = 'rgba(245,247,250,.85)';
    g.lineWidth = m(0.14);
    g.strokeRect(cx - m(52.5), cy - m(34), m(105), m(68));
    g.beginPath(); g.moveTo(cx, cy - m(34)); g.lineTo(cx, cy + m(34)); g.stroke();
    g.beginPath(); g.arc(cx, cy, m(9.15), 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(245,247,250,.9)';
    g.beginPath(); g.arc(cx, cy, m(0.25), 0, Math.PI * 2); g.fill();
    for (const s of [-1, 1]) {
      const gx = cx + s * m(52.5);
      g.strokeRect(s < 0 ? gx : gx - m(16.5), cy - m(20.15), m(16.5), m(40.3));
      g.strokeRect(s < 0 ? gx : gx - m(5.5), cy - m(9.16), m(5.5), m(18.32));
      g.beginPath(); g.arc(gx - s * m(11), cy, m(0.2), 0, Math.PI * 2); g.fill();
      g.beginPath();
      g.arc(gx - s * m(11), cy, m(9.15), s < 0 ? -0.93 : Math.PI - 0.93, s < 0 ? 0.93 : Math.PI + 0.93);
      g.stroke();
    }
    // grain
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgba(0,0,0,${Math.random() * 0.06})`;
      g.fillRect(Math.random() * W, Math.random() * H, 2, 2);
    }
  });
}

function crowdTexture() {
  return canvasTex(1024, 512, (g, W, H) => {
    g.fillStyle = '#1a1f2b';
    g.fillRect(0, 0, W, H);
    const colors = ['#e8e4dc', '#d62839', '#2b3a55', '#f1c453', '#5d6b82', '#b9c2cf', '#8a2531', '#e8e4dc'];
    const rows = 32, rh = H / rows;
    for (let r = 0; r < rows; r++) {
      g.fillStyle = r % 2 ? '#141824' : '#202636';
      g.fillRect(0, r * rh, W, rh);
      for (let x = 0; x < W; x += 6 + Math.random() * 3) {
        if (Math.random() < 0.12) continue;
        g.fillStyle = colors[(Math.random() * colors.length) | 0];
        g.fillRect(x, r * rh + 4 + Math.random() * 3, 4, rh - 7);
      }
    }
  }, { repeat: [18, 2] });
}

function boardTexture(name) {
  return canvasTex(2048, 64, (g, W, H) => {
    g.fillStyle = '#0b1220';
    g.fillRect(0, 0, W, H);
    const words = [name.toUpperCase(), 'THINK', 'BUILD', 'SHIP', 'SEO', 'NO. 7'];
    g.font = '700 40px Anton, Impact, sans-serif';
    g.textBaseline = 'middle';
    let x = 20, i = 0;
    while (x < W) {
      const w = words[i % words.length];
      g.fillStyle = i % 3 === 0 ? '#d62839' : '#f5f7fa';
      g.fillText(w, x, H / 2 + 2);
      x += g.measureText(w).width + 60;
      i++;
    }
  }, { repeat: [-5, 1] }); // negative: the ring is seen from inside
}

function skyTexture() {
  return canvasTex(16, 512, (g, W, H) => {
    const grd = g.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, '#04070f');
    grd.addColorStop(0.45, '#0b1730');
    grd.addColorStop(0.6, '#1c2f52');
    grd.addColorStop(1, '#0b1220');
    g.fillStyle = grd;
    g.fillRect(0, 0, W, H);
  });
}

function glowTexture() {
  return canvasTex(128, 128, (g, W) => {
    const grd = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
    grd.addColorStop(0, 'rgba(255,250,235,1)');
    grd.addColorStop(0.25, 'rgba(255,240,200,.55)');
    grd.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, W, W);
  });
}

function jerseyTexture(name, number) {
  return canvasTex(720, 400, (g, W) => {
    g.textAlign = 'center';
    g.fillStyle = '#d62839';
    g.font = '400 64px Anton, Impact, sans-serif';
    g.fillText(name.split('').join(String.fromCharCode(8202)), W / 2, 78);
    g.font = '400 290px Anton, Impact, sans-serif';
    g.lineWidth = 10;
    g.strokeStyle = '#1b2233';
    g.strokeText(number, W / 2, 380);
    g.fillText(number, W / 2, 380);
  });
}

function labelTexture(num, text) {
  return canvasTex(512, 128, (g, W, H) => {
    g.font = '400 64px Anton, Impact, sans-serif';
    const label = `${num}  ${text}`;
    const tw = g.measureText(label).width + 56;
    const x0 = (W - tw) / 2;
    g.fillStyle = 'rgba(8,13,26,.82)';
    g.beginPath();
    g.roundRect(x0, 18, tw, 92, 46);
    g.fill();
    g.fillStyle = '#f5f7fa';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(label, W / 2, 66);
  });
}

/* ---------------- Scene ---------------- */

export function createScene(canvas, { jersey, projects, ownerName }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0b1220, 90, 280);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 600);
  camera.position.set(...SHOTS.full.pos);

  /* Lights */
  scene.add(new THREE.HemisphereLight(0xb8c8ff, 0x1d3b26, 0.55));
  const key = new THREE.DirectionalLight(0xfff3dc, 2.4);
  key.position.set(6, 12, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 3, bottom: -1, near: 1, far: 30 });
  key.shadow.bias = -0.0005;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fb8ff, 1.6);
  rim.position.set(-6, 6, -8);
  scene.add(rim);
  const fill = new THREE.PointLight(0xffd9a0, 6, 8, 2);
  fill.position.set(-1.5, 1.8, 2.5);
  scene.add(fill);

  /* Sky + stars */
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(450, 32, 16),
    new THREE.MeshBasicMaterial({ map: skyTexture(), side: THREE.BackSide, fog: false })
  );
  scene.add(sky);
  const starGeo = new THREE.BufferGeometry();
  const sp = [];
  for (let i = 0; i < 700; i++) {
    const th = Math.random() * Math.PI * 2, ph = Math.random() * 0.9;
    sp.push(400 * Math.sin(ph) * Math.cos(th), 400 * Math.cos(ph), 400 * Math.sin(ph) * Math.sin(th));
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.2, fog: false, transparent: true, opacity: 0.7 })));

  /* Pitch */
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(160, 110), new THREE.MeshStandardMaterial({ map: pitchTexture(), roughness: 0.95 }));
  pitch.rotation.x = -Math.PI / 2;
  pitch.receiveShadow = true;
  scene.add(pitch);

  /* Stadium bowl: an oval frustum seen from inside */
  const crowd = crowdTexture();
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(1.38, 1, 34, 96, 1, true),
    new THREE.MeshStandardMaterial({ map: crowd, emissiveMap: crowd, emissive: 0xffffff, emissiveIntensity: 0.32, side: THREE.BackSide, roughness: 1 })
  );
  bowl.scale.set(80, 1, 56);
  bowl.position.y = 17 + 1.2;
  scene.add(bowl);

  // Concourse wall below the stands
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1.4, 96, 1, true), new THREE.MeshStandardMaterial({ color: 0x0e1424, side: THREE.BackSide }));
  wall.scale.set(80, 1, 56);
  wall.position.y = 0.7;
  scene.add(wall);

  // Roof ring with a floodlight strip on its inner edge
  const roofGroup = new THREE.Group();
  roofGroup.position.y = 36;
  const roof = new THREE.Mesh(new THREE.RingGeometry(1, 1.3, 96), new THREE.MeshStandardMaterial({ color: 0x0c111d, side: THREE.DoubleSide }));
  roof.rotation.x = -Math.PI / 2;
  const strip = new THREE.Mesh(new THREE.TorusGeometry(1, 0.006, 6, 160), new THREE.MeshBasicMaterial({ color: 0xfff6dc }));
  strip.rotation.x = -Math.PI / 2;
  roofGroup.add(roof, strip);
  roofGroup.scale.set(110, 1, 77);
  scene.add(roofGroup);
  const glow = glowTexture();
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    s.position.set(Math.cos(a) * 110, 35.5, Math.sin(a) * 77);
    s.scale.setScalar(16);
    scene.add(s);
  }

  // LED boards around the pitch
  const boards = boardTexture(ownerName);
  const boardRing = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 1, 128, 1, true),
    new THREE.MeshBasicMaterial({ map: boards, side: THREE.BackSide })
  );
  boardRing.scale.set(75, 1, 49);
  boardRing.position.y = 0.5;
  scene.add(boardRing);

  // Goals
  const postMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
  const netMat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.18 });
  for (const s of [-1, 1]) {
    const goal = new THREE.Group();
    const post = new THREE.CylinderGeometry(0.06, 0.06, 2.44, 10);
    for (const z of [-3.66, 3.66]) {
      const p = new THREE.Mesh(post, postMat);
      p.position.set(0, 1.22, z);
      goal.add(p);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 7.32, 10), postMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.y = 2.44;
    goal.add(bar);
    const net = new THREE.Mesh(new THREE.BoxGeometry(2, 2.44, 7.32, 4, 6, 14), netMat);
    net.position.set(s * 1, 1.22, 0);
    goal.add(net);
    goal.position.x = s * 52.5;
    scene.add(goal);
  }

  /* ---------------- Aryan ---------------- */
  const person = new THREE.Group();
  scene.add(person);
  const mat = (color, rough = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
  const skin = mat(SKIN, 0.55);
  const kit = mat(KIT, 0.75);
  const red = mat(RED, 0.6);
  const dark = mat(SHORTS, 0.7);
  const hairM = mat(HAIR, 0.85);

  const add = (geo, m, pos = [0, 0, 0], parent = person) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(...pos);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };
  // Place a capsule between two points.
  const limb = (a, b, r, m, parent = person) => {
    const A = v3(a), B = v3(b);
    const len = A.distanceTo(B);
    const mesh = add(new THREE.CapsuleGeometry(r, len, 6, 14), m, [0, 0, 0], parent);
    mesh.position.copy(A).add(B).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    return mesh;
  };

  for (const s of [-1, 1]) {
    const x = s * 0.1;
    // boots
    const boot = add(new THREE.CapsuleGeometry(0.052, 0.13, 6, 12), mat(0x111111, 0.4), [x, 0.05, 0.035]);
    boot.rotation.x = Math.PI / 2;
    boot.scale.set(1.05, 1, 0.85);
    add(new THREE.BoxGeometry(0.094, 0.012, 0.24), mat(0x1a1a1a), [x, 0.006, 0.035]);
    add(new THREE.BoxGeometry(0.105, 0.012, 0.09), red, [x, 0.07, 0.07]).rotation.x = -0.25;
    // socks
    add(new THREE.CylinderGeometry(0.062, 0.055, 0.34, 16), kit, [x, 0.27, 0]);
    add(new THREE.CylinderGeometry(0.067, 0.067, 0.035, 16), red, [x, 0.42, 0]);
    // legs
    limb([x, 0.44, 0], [x, 0.84, 0], 0.064, skin);
    // shorts legs
    add(new THREE.CylinderGeometry(0.1, 0.11, 0.2, 18), dark, [s * 0.098, 0.82, 0]);
    add(new THREE.BoxGeometry(0.012, 0.19, 0.04), red, [s * 0.205, 0.82, 0]);
  }
  add(new THREE.CylinderGeometry(0.2, 0.2, 0.13, 24), dark, [0, 0.95, 0]).scale.z = 0.75;

  // torso
  const torso = add(new THREE.CapsuleGeometry(0.17, 0.36, 8, 24), kit, [0, 1.22, 0]);
  torso.scale.set(1.25, 1, 0.75);
  add(new THREE.TorusGeometry(0.058, 0.012, 8, 24), red, [0, 1.53, 0.012]).rotation.x = Math.PI / 2;

  // number decal, front and back, curved to the torso
  const decalTex = jerseyTexture(jersey.name, jersey.number);
  const decalMat = new THREE.MeshStandardMaterial({ map: decalTex, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const back of [false, true]) {
    const geo = new THREE.CylinderGeometry(0.173, 0.173, 0.2, 24, 1, true, (back ? Math.PI : 0) - 0.75, 1.5);
    const d = new THREE.Mesh(geo, decalMat);
    d.position.set(0, 1.3, 0);
    d.renderOrder = 1;
    d.scale.set(1.25, 1, 0.75);
    person.add(d);
  }

  // shoulders, arms, sleeves
  const shoulderL = [-0.235, 1.43, 0], shoulderR = [0.235, 1.43, 0];
  const elbowL = [-0.27, 1.15, 0.08], elbowR = [0.27, 1.15, 0.08];
  const handL = [-0.218, 0.99, 0.33], handR = [0.218, 0.99, 0.33];
  for (const [sh, el, hd] of [[shoulderL, elbowL, handL], [shoulderR, elbowR, handR]]) {
    add(new THREE.SphereGeometry(0.072, 18, 14), kit, sh);
    const sleeve = limb(sh, [(sh[0] + el[0]) / 2, (sh[1] + el[1]) / 2 + 0.02, el[2] / 2], 0.058, kit);
    sleeve.scale.set(1, 0.8, 1);
    limb([(sh[0] * 0.6 + el[0] * 0.4), sh[1] - 0.07, el[2] * 0.4], el, 0.048, skin);
    limb(el, hd, 0.043, skin);
    const hand = add(new THREE.SphereGeometry(0.047, 16, 12), skin, hd);
    hand.scale.set(0.8, 1, 1.15);
  }

  // laptop held up, screen facing the viewer
  const laptop = new THREE.Group();
  laptop.position.set(0, 0.93, 0.24);
  person.add(laptop);
  const alu = mat(0xc4cad6, 0.35, { metalness: 0.6 });
  const base = add(new THREE.BoxGeometry(0.42, 0.016, 0.27), alu, [0, 0, 0], laptop);
  base.position.z = -0.0;
  const lid = new THREE.Group();
  lid.position.set(0, 0.008, 0.135);
  lid.rotation.x = -0.12;
  laptop.add(lid);
  add(new THREE.BoxGeometry(0.42, 0.28, 0.012), mat(0x2b3448, 0.4, { metalness: 0.4 }), [0, 0.14, 0], lid);

  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 768;
  screenCanvas.height = 504;
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.39, 0.255), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  screen.position.set(0, 0.14, 0.0065);
  lid.add(screen);
  const screenLight = new THREE.PointLight(0x7fa8ff, 0.6, 1.2, 2);
  screenLight.position.set(0, 0.14, 0.15);
  lid.add(screenLight);

  // neck + head
  add(new THREE.CylinderGeometry(0.055, 0.062, 0.12, 16), skin, [0, 1.58, 0]);
  const head = new THREE.Group();
  head.position.set(0, 1.735, 0);
  person.add(head);
  const skull = add(new THREE.SphereGeometry(0.12, 32, 24), skin, [0, 0, 0], head);
  skull.scale.set(0.9, 1.07, 0.97);
  const jaw = add(new THREE.SphereGeometry(0.095, 24, 16), skin, [0, -0.05, 0.02], head);
  jaw.scale.set(0.95, 0.8, 0.95);
  for (const s of [-1, 1]) {
    const ear = add(new THREE.SphereGeometry(0.026, 12, 10), skin, [s * 0.108, 0.0, -0.005], head);
    ear.scale.set(0.5, 1, 0.8);
  }
  // hair: cap + swept quiff + faded sides
  const cap = add(new THREE.SphereGeometry(0.126, 32, 16, 0, Math.PI * 2, 0, 1.22), hairM, [0, 0.012, -0.006], head);
  cap.scale.set(0.93, 1.08, 1.0);
  cap.rotation.x = -0.22;
  const quiff = add(new THREE.SphereGeometry(0.07, 20, 14), hairM, [0.012, 0.112, 0.045], head);
  quiff.scale.set(1.55, 0.62, 1.15);
  quiff.rotation.z = -0.18;
  const quiff2 = add(new THREE.SphereGeometry(0.05, 16, 12), hairM, [-0.035, 0.1, 0.075], head);
  quiff2.scale.set(1.4, 0.55, 0.9);
  // stubble shadow on the jaw
  const stub = add(new THREE.SphereGeometry(0.097, 24, 16, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.4), mat(0x3a2414, 0.9, { transparent: true, opacity: 0.16 }), [0, -0.048, 0.022], head);
  stub.scale.set(0.97, 0.82, 0.97);

  // face
  const eyes = new THREE.Group();
  head.add(eyes);
  const white = mat(0xfbf7f0, 0.3);
  const iris = mat(0x2b1a10, 0.2);
  for (const s of [-1, 1]) {
    const e = add(new THREE.SphereGeometry(0.019, 16, 12), white, [s * 0.042, 0.018, 0.098], eyes);
    e.scale.set(1.2, 0.85, 0.6);
    add(new THREE.SphereGeometry(0.0105, 12, 10), iris, [s * 0.042, 0.018, 0.1085], eyes);
    add(new THREE.SphereGeometry(0.0032, 8, 6), mat(0xffffff, 0.1), [s * 0.042 + 0.004, 0.022, 0.118], eyes);
    const brow = add(new THREE.BoxGeometry(0.046, 0.009, 0.012), hairM, [s * 0.043, 0.052, 0.1], head);
    brow.rotation.z = s * -0.12;
  }
  const nose = add(new THREE.ConeGeometry(0.016, 0.045, 12), mat(0xa0632f, 0.6), [0, -0.012, 0.115], head);
  nose.rotation.x = Math.PI / 2 + 0.35;
  const smile = add(new THREE.TorusGeometry(0.03, 0.0055, 8, 20, Math.PI), mat(0x5a2214, 0.5), [0, -0.048, 0.1], head);
  smile.rotation.z = Math.PI;
  smile.rotation.x = -0.25;
  const teeth = add(new THREE.SphereGeometry(0.024, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), white, [0, -0.05, 0.099], head);
  teeth.scale.set(1.1, 0.45, 0.4);

  // ball (truncated-icosahedron look: pentagons dark, rest white)
  const ballGeo = new THREE.IcosahedronGeometry(0.11, 2).toNonIndexed();
  const ico = new THREE.IcosahedronGeometry(0.11, 0);
  const corners = [];
  const ip = ico.attributes.position;
  for (let i = 0; i < ip.count; i++) corners.push(new THREE.Vector3().fromBufferAttribute(ip, i));
  const uniq = corners.filter((c, i) => corners.findIndex((d) => d.distanceTo(c) < 1e-4) === i);
  const colors = [];
  const bp = ballGeo.attributes.position;
  for (let f = 0; f < bp.count; f += 3) {
    let darkFace = false;
    for (let k = 0; k < 3; k++) {
      const p = new THREE.Vector3().fromBufferAttribute(bp, f + k);
      if (uniq.some((c) => c.distanceTo(p) < 1e-4)) darkFace = true;
    }
    const col = darkFace ? [0.06, 0.06, 0.07] : [0.96, 0.96, 0.95];
    for (let k = 0; k < 3; k++) colors.push(...col);
  }
  ballGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  ballGeo.computeVertexNormals();
  const ball = new THREE.Mesh(ballGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, flatShading: true }));
  const BALL_HOME = new THREE.Vector3(0.33, 0.11, 0.2);
  ball.position.copy(BALL_HOME);
  ball.castShadow = true;
  scene.add(ball);

  // contact shadow under the figure
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), new THREE.MeshBasicMaterial({ map: glow, color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.003;
  scene.add(blob);

  /* ---------------- Thought spheres ---------------- */
  const thoughts = new THREE.Group();
  thoughts.position.copy(head.position);
  scene.add(thoughts);
  const pickables = [];
  const linkMat = new THREE.LineDashedMaterial({ color: 0xf6c453, dashSize: 0.012, gapSize: 0.012, transparent: true, opacity: 0 });
  const n = projects.length;
  const bubbles = projects.map((p, i) => {
    const a = Math.PI * 1.12 - i * ((Math.PI * 1.24) / Math.max(n - 1, 1));
    const r = i % 2 ? 0.34 : 0.43;
    const pos = new THREE.Vector3(Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.95 + 0.05, 0.08);
    const g = new THREE.Group();
    g.position.copy(pos);
    const orbMat = new THREE.MeshStandardMaterial({ color: 0x1a2236, emissive: 0xf6c453, emissiveIntensity: 0.5, roughness: 0.3, transparent: true, opacity: 0 });
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 24, 16), orbMat);
    orb.userData.index = i;
    pickables.push(orb);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xf6c453, blending: THREE.AdditiveBlending, transparent: true, opacity: 0, depthWrite: false }));
    halo.scale.setScalar(0.14);
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture(String(i + 1).padStart(2, '0'), p.short), transparent: true, opacity: 0, depthWrite: false }));
    label.scale.set(0.2, 0.05, 1);
    label.position.y = -0.06;
    g.add(halo, orb, label);
    thoughts.add(g);
    const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.05, 0), pos]);
    const line = new THREE.Line(lineGeo, linkMat.clone());
    line.computeLineDistances();
    thoughts.add(line);
    return { g, orb, orbMat, halo, label, line, phase: Math.random() * 6 };
  });

  /* ---------------- State ---------------- */
  const camPos = v3(SHOTS.full.pos);
  const camLook = v3(SHOTS.full.look);
  const tgtPos = camPos.clone();
  const tgtLook = camLook.clone();
  const pointer = new THREE.Vector2();
  let view = 'full';
  let activeIdx = -1;
  let thoughtsAlpha = 0;
  let kickT = -1;
  let screenAnim = 1;
  let screenTitle = 'aryan.build';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function shotFor(name, idx = -1) {
    const s = SHOTS[name] || SHOTS.full;
    const pos = v3(s.pos), look = v3(s.look);
    if (name === 'brain' && idx >= 0) {
      // swing around the head a little for each project
      const ang = (idx - (n - 1) / 2) * 0.07;
      const off = pos.clone().sub(look).applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
      pos.copy(look).add(off);
    }
    if (name === 'hands' && idx >= 0) pos.x += ((idx % 3) - 1) * 0.12;
    return { pos, look };
  }

  function drawScreen() {
    const g = screenCanvas.getContext('2d');
    const W = screenCanvas.width, H = screenCanvas.height;
    const grd = g.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, '#16223b');
    grd.addColorStop(1, '#0b1222');
    g.fillStyle = grd;
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#1f2b46';
    g.fillRect(0, 0, W, 54);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(30 + i * 26, 27, 8, 0, 7); g.fill(); });
    g.fillStyle = '#f5f7fa';
    g.font = '700 30px Barlow, Arial, sans-serif';
    g.textAlign = 'center';
    g.fillText(screenTitle, W / 2, 37);
    g.textAlign = 'left';
    g.fillStyle = '#93a0b8';
    g.font = '700 22px Barlow, Arial, sans-serif';
    g.fillText('Build log', 48, 104);
    const e = 1 - Math.pow(1 - Math.min(screenAnim, 1), 3);
    const heights = [0.32, 0.46, 0.58, 0.72, 0.9];
    heights.forEach((h, i) => {
      const bh = 300 * h * e;
      g.fillStyle = i === 4 ? '#f6c453' : '#e8b84a';
      g.fillRect(56 + i * 62, 440 - bh, 42, bh);
    });
    g.strokeStyle = '#3ddc97';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    const pts = [[420, 420], [470, 380], [520, 392], [570, 320], [620, 300], [700, 200]];
    const upto = Math.max(1, Math.floor(pts.length * e));
    pts.slice(0, upto).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    g.fillStyle = 'rgba(245,247,250,.25)';
    [[420, 110, 200], [420, 136, 140], [420, 162, 170]].forEach(([x, y, w]) => g.fillRect(x, y, w, 10));
    screenTex.needsUpdate = true;
  }
  drawScreen();

  /* ---------------- Public API ---------------- */
  const api = {
    shotFor,
    setCamera(pos, look) {
      tgtPos.copy(pos);
      tgtLook.copy(look);
      if (reduce) { camPos.copy(pos); camLook.copy(look); }
    },
    setView(v, idx = -1) {
      view = v;
      if (idx !== activeIdx || (v === 'hands' && screenAnim >= 1 && idx >= 0)) {
        if (idx !== activeIdx) screenAnim = 0;
        activeIdx = idx;
        screenTitle = idx >= 0 ? projects[idx].short : 'aryan.build';
        drawScreen();
      }
    },
    kick() {
      if (kickT >= 0) return false;
      kickT = 0;
      return true;
    },
    pick(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      const ray = new THREE.Raycaster();
      ray.setFromCamera(ndc, camera);
      if (thoughtsAlpha > 0.5) {
        const hit = ray.intersectObjects(pickables)[0];
        if (hit) return { type: 'thought', index: hit.object.userData.index };
      }
      if (ray.intersectObject(ball)[0]) return { type: 'ball' };
      return null;
    },
    setPointer(x, y) { pointer.set(x, y); },
    resize,
  };

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Push the figure off-centre so the text column has room.
    if (w > 900) camera.setViewOffset(w, h, w * 0.2, 0, w, h);
    else camera.setViewOffset(w, h, 0, h * 0.22, w, h);
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  /* ---------------- Loop ---------------- */
  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();
  let blinkAt = 2;
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const k = reduce ? 1 : 1 - Math.exp(-dt * 5.5);
    camPos.lerp(tgtPos, k);
    camLook.lerp(tgtLook, k);
    camera.position.copy(camPos);
    camera.position.x += pointer.x * 0.04;
    camera.position.y += pointer.y * 0.025;
    camera.lookAt(camLook);

    // idle life
    torso.scale.y = 1 + Math.sin(t * 1.6) * 0.012;
    const toCam = Math.atan2(camera.position.x - head.position.x, camera.position.z - head.position.z);
    head.rotation.y += (THREE.MathUtils.clamp(toCam, -0.6, 0.6) * 0.55 - head.rotation.y) * k;
    head.rotation.z = Math.sin(t * 0.8) * 0.02;
    if (t > blinkAt) {
      const p = (t - blinkAt) / 0.14;
      eyes.scale.y = p < 1 ? Math.abs(1 - 2 * p) * 0.9 + 0.1 : 1;
      if (p >= 1) blinkAt = t + 2.5 + Math.random() * 3;
    }

    // thoughts fade in only in the brain view
    const want = view === 'brain' ? 1 : 0;
    thoughtsAlpha += (want - thoughtsAlpha) * (reduce ? 1 : 1 - Math.exp(-dt * 6));
    thoughts.visible = thoughtsAlpha > 0.01;
    thoughts.rotation.y = head.rotation.y * 0.6;
    bubbles.forEach((b, i) => {
      const on = i === activeIdx;
      b.g.position.y += Math.sin(t * 1.4 + b.phase) * 0.00025;
      b.orbMat.opacity = thoughtsAlpha;
      b.orbMat.emissiveIntensity += ((on ? 2.2 : 0.55) - b.orbMat.emissiveIntensity) * 0.15;
      const s = on ? 1.35 : 1;
      b.orb.scale.lerp(tmp.set(s, s, s), 0.15);
      b.halo.material.opacity = thoughtsAlpha * (on ? 0.9 : 0.35);
      b.label.material.opacity = thoughtsAlpha * (on || activeIdx < 0 ? 1 : 0.8);
      b.line.material.opacity = thoughtsAlpha * (on ? 0.9 : 0.3);
    });

    // laptop screen build-up
    if (screenAnim < 1 && view === 'hands') {
      screenAnim += dt / 1.1;
      drawScreen();
    }

    // ball
    if (kickT >= 0) {
      kickT += dt / 1.6;
      const p = Math.min(kickT, 1);
      ball.position.set(BALL_HOME.x + p * 7, BALL_HOME.y + 3.2 * p * (1 - p) * 2, BALL_HOME.z - p * 5);
      ball.rotation.x -= dt * 18;
      ball.rotation.z -= dt * 9;
      if (kickT > 1.6) {
        kickT = -1;
        ball.position.copy(BALL_HOME);
      }
    } else if (view === 'feet' && !reduce) {
      ball.position.y = BALL_HOME.y + Math.abs(Math.sin(t * 2.6)) * 0.05;
      ball.rotation.y += dt * 0.8;
    } else {
      ball.position.y = BALL_HOME.y;
    }

    boards.offset.x = (t * 0.02) % 1;
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return api;
}
