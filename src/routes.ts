import * as THREE from 'three';
import { Engine, Progress } from './engine';
import { plaster } from './textures';

/* ===========================================================================
 * THE LIGHTHOUSE PROTOCOL — Record 2: The Routes  ·  "The Sea Caves"
 * A flooded natural cavern. Four sluice-gate wheels each carry a stamped
 * high-water mark. Open them from the HIGHEST mark down to the LOWEST (the
 * ebbing tide) to drain the caves and open the chart vault. Turn one out of
 * order and the sea surges back — every attempt reshuffles the marks.
 * ===========================================================================*/

const $ = (id: string) => document.getElementById(id)!;
const ri = (n: number) => (Math.random() * n) | 0;
const rf = (a: number, b: number) => a + Math.random() * (b - a);

const W = 30, D = 26, H = 6;           // cavern extent
const eng = new Engine({
  background: 0x12324a,
  fogColor: 0x16384a, fogDensity: 0.014,
  spawn: [0, D / 2 - 3],
  exposure: 1.75,
  bloom: [0.5, 0.5, 0.75],
  hemi: [0xcfe8f4, 0x2a4a58, 1.35],
  ambient: [0x5a7c8c, 1.0],
});
const { scene } = eng;

/* ---------- materials ---------- */
const rockMat = new THREE.MeshStandardMaterial({ map: plaster('#2b3a42'), roughness: 1 });
const rockDark = new THREE.MeshStandardMaterial({ map: plaster('#1b2a30'), roughness: 1 });
const wetFloor = new THREE.MeshStandardMaterial({ map: plaster('#243138'), roughness: 0.6, metalness: 0.2 });
const steel = new THREE.MeshStandardMaterial({ color: 0x6b7178, roughness: 0.45, metalness: 0.75 });
const rust = new THREE.MeshStandardMaterial({ color: 0x7a4a2e, roughness: 0.85, metalness: 0.3 });
const brass = new THREE.MeshStandardMaterial({ color: 0xb8863b, roughness: 0.35, metalness: 0.85 });
const wood = new THREE.MeshStandardMaterial({ color: 0x5a3b22, roughness: 0.75 });

/* ---------- shell: floor, ceiling, rough rock walls ---------- */
const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), wetFloor);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), rockDark);
ceil.rotation.x = Math.PI / 2; ceil.position.y = H;
scene.add(ceil);
for (const [x, z, w, d] of [
  [0, -D / 2, W, 1], [0, D / 2, W, 1], [-W / 2, 0, 1, D], [W / 2, 0, 1, D],
] as const) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), rockMat);
  m.position.set(x, H / 2, z);
  scene.add(m);
}
eng.addCollider({ minX: -1e3, maxX: 1e3, minZ: D / 2 - 0.6, maxZ: 1e3 });
eng.addCollider({ minX: -1e3, maxX: 1e3, minZ: -1e3, maxZ: -D / 2 + 0.6 });
eng.addCollider({ minX: -1e3, maxX: -W / 2 + 0.6, minZ: -1e3, maxZ: 1e3 });
eng.addCollider({ minX: W / 2 - 0.6, maxX: 1e3, minZ: -1e3, maxZ: 1e3 });

// rough rock: scatter boulders/pillars around the edges (also collide)
const boulderGeo = new THREE.IcosahedronGeometry(1, 0);
for (let k = 0; k < 22; k++) {
  const edge = ri(4);
  let x = rf(-W / 2 + 1.5, W / 2 - 1.5), z = rf(-D / 2 + 1.5, D / 2 - 1.5);
  if (edge === 0) z = -D / 2 + rf(1, 3); else if (edge === 1) z = D / 2 - rf(1, 3);
  else if (edge === 2) x = -W / 2 + rf(1, 3); else x = W / 2 - rf(1, 3);
  if (Math.hypot(x, z - (D / 2 - 3)) < 4) continue; // keep spawn clear
  const s = rf(0.7, 1.8);
  const b = new THREE.Mesh(boulderGeo, k % 2 ? rockMat : rockDark);
  b.scale.set(s, s * rf(0.7, 1.3), s);
  b.position.set(x, s * 0.4, z);
  b.rotation.set(rf(0, 6), rf(0, 6), rf(0, 6));
  scene.add(b);
  eng.addCollider({ minX: x - s, maxX: x + s, minZ: z - s, maxZ: z + s });
}
// stalactites + stalagmites
const spikeGeo = new THREE.ConeGeometry(0.35, 1.8, 7);
for (let k = 0; k < 26; k++) {
  const x = rf(-W / 2 + 1, W / 2 - 1), z = rf(-D / 2 + 1, D / 2 - 1);
  const up = Math.random() < 0.5;
  const s = rf(0.5, 1.3);
  const m = new THREE.Mesh(spikeGeo, rockDark);
  m.scale.setScalar(s);
  if (up) { m.position.set(x, 0.9 * s, z); }
  else { m.position.set(x, H - 0.9 * s, z); m.rotation.z = Math.PI; }
  scene.add(m);
}

/* ---------- water plane (drains on solve) ---------- */
const WATER_HI = 1.35, WATER_LO = -0.8;
const waterMat = new THREE.MeshStandardMaterial({
  color: 0x1b6b7a, transparent: true, opacity: 0.72, roughness: 0.2, metalness: 0.4,
  emissive: 0x0a2c33, emissiveIntensity: 0.5,
});
const water = new THREE.Mesh(new THREE.PlaneGeometry(W - 1, D - 1, 24, 24), waterMat);
water.rotation.x = -Math.PI / 2;
water.position.y = WATER_HI;
scene.add(water);
const basePos = (water.geometry.attributes['position'] as THREE.BufferAttribute).clone();
// bioluminescence under the surface
const glowA = new THREE.PointLight(0x2fe0d0, 2.2, 20, 1.6); glowA.position.set(-6, 0.4, -4); scene.add(glowA);
const glowB = new THREE.PointLight(0x3fa8ff, 1.8, 18, 1.6); glowB.position.set(7, 0.4, 3); scene.add(glowB);

/* ---------- chart table (reads the tide rule) ---------- */
{
  const g = new THREE.Group();
  g.position.set(-2.2, 0, D / 2 - 3.2);
  g.rotation.y = 0.4;
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.09, 0.95), wood);
  top.position.y = 0.92; top.rotation.x = -0.12; g.add(top);
  for (const [lx, lz] of [[-0.75, -0.4], [0.75, -0.4], [-0.75, 0.4], [0.75, 0.4]] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.9, 0.07), rust);
    leg.position.set(lx, 0.45, lz); g.add(leg);
  }
  const chartMat = new THREE.MeshStandardMaterial({ color: 0xd9cba2, emissive: 0x7a6a3a, emissiveIntensity: 0.25, roughness: 1 });
  const chart = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8), chartMat);
  chart.rotation.set(-Math.PI / 2 + 0.12, 0, 0); chart.position.set(0, 1.0, 0); g.add(chart);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3), brass); stem.position.set(0.6, 1.1, -0.3); g.add(stem);
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 18, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x1c5c3a, emissive: 0x2fd07a, emissiveIntensity: 1.4, roughness: 0.5, side: THREE.DoubleSide }));
  lamp.rotation.z = Math.PI / 2; lamp.position.set(0.6, 1.24, -0.3); g.add(lamp);
  scene.add(g);
  const warm = new THREE.PointLight(0x9effc6, 1.1, 6, 1.6); warm.position.set(-1.8, 1.6, D / 2 - 3.4); scene.add(warm);
  eng.addCollider({ minX: -3.3, maxX: -1.1, minZ: D / 2 - 4.1, maxZ: D / 2 - 2.3 });
  eng.addInteract({ x: -2.2, z: D / 2 - 3.2, r: 2.4, label: () => '[E]  Read your father\'s tide chart', onE: openChart });
}

/* ---------- number-plate texture ---------- */
function plate(n: number): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d')!;
  x.fillStyle = '#0c1a20'; x.fillRect(0, 0, 128, 128);
  x.strokeStyle = '#2f7a8a'; x.lineWidth = 6; x.strokeRect(8, 8, 112, 112);
  x.fillStyle = '#7fe3ff'; x.font = 'bold 62px ui-monospace, monospace';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(`${n}m`, 64, 66);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, emissive: 0x113844, emissiveIntensity: 0.8, roughness: 0.7 });
}

/* ---------- the four sluice gate-wheels ---------- */
interface Valve { x: number; z: number; ry: number; mark: number; done: boolean; wheel: THREE.Object3D; ring: THREE.MeshStandardMaterial }
const marksPool = [3, 4, 5, 6, 7, 8, 9];
for (let i = marksPool.length - 1; i > 0; i--) { const k = ri(i + 1); const t = marksPool[i]!; marksPool[i] = marksPool[k]!; marksPool[k] = t; }
const MARKS = marksPool.slice(0, 4);            // four distinct high-water marks
const ORDER = MARKS.slice().sort((a, b) => b - a); // correct: highest first (ebb)
const valves: Valve[] = [];

// placed along the left and right cavern walls
const spots: [number, number, number][] = [
  [-W / 2 + 0.9, -7, Math.PI / 2],
  [-W / 2 + 0.9, 4, Math.PI / 2],
  [W / 2 - 0.9, -7, -Math.PI / 2],
  [W / 2 - 0.9, 4, -Math.PI / 2],
];
MARKS.forEach((mark, i) => {
  const [x, z, ry] = spots[i]!;
  const g = new THREE.Group();
  g.position.set(x, 1.7, z); g.rotation.y = ry;
  // housing
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.5, 0.5), steel);
  box.position.set(0, 0, -0.25); g.add(box);
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x7a2a2a, emissive: 0xff3b3b, emissiveIntensity: 0.8, roughness: 0.6 });
  const status = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.14), ringMat);
  status.position.set(0, 0.62, 0.02); g.add(status);
  // stamped mark plate
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), plate(mark));
  pl.position.set(-0.32, -0.02, 0.02); g.add(pl);
  // the wheel (turns on E)
  const wheel = new THREE.Group(); wheel.position.set(0.28, -0.02, 0.16);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 10, 24), rust);
  wheel.add(rim);
  for (let s = 0; s < 4; s++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.56), rust);
    spoke.rotation.z = (s * Math.PI) / 4; wheel.add(spoke);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.14), steel);
  hub.rotation.x = Math.PI / 2; wheel.add(hub);
  g.add(wheel);
  scene.add(g);
  const v: Valve = { x, z, ry, mark, done: false, wheel, ring: ringMat };
  valves.push(v);
  eng.addInteract({
    x, z, r: 2.2,
    label: () => (drained ? null : v.done ? `Gate ${v.mark}m — open` : `[E]  Turn gate-wheel — mark ${v.mark}m`),
    enabled: () => !drained,
    onE: () => turnValve(v),
  });
});

/* ---------- puzzle logic ---------- */
let step = 0;            // how many correct opens so far
let drained = false;
let draining = false;
console.debug('[caves] ebb order (dev):', ORDER.map((m) => m + 'm').join(' → '));

function updateSeq() {
  const el = $('seq');
  el.style.display = 'block';
  el.textContent = 'GATES OPENED  ' + ORDER.map((m, i) => (i < step ? `${m}m` : '▁')).join('  ');
}
function turnValve(v: Valve) {
  if (drained || draining || v.done) return;
  if (v.mark === ORDER[step]) {
    v.done = true; step++;
    v.ring.emissive.setHex(0x2fd07a);
    spin(v.wheel, Math.PI * 2.2);
    updateSeq();
    eng.banner(`Gate ${v.mark}m open — the water drops a little.`, 1500);
    if (step === ORDER.length) drain();
  } else {
    eng.banner('THE TIDE SURGES BACK\nWrong gate — open them highest-mark first. All wheels reset.', 2600);
    step = 0;
    for (const w of valves) { w.done = false; w.ring.emissive.setHex(0xff3b3b); spin(w.wheel, -Math.PI * 1.4); }
    updateSeq();
  }
}
// tiny spin tween
const spins: { w: THREE.Object3D; left: number; dir: number }[] = [];
function spin(w: THREE.Object3D, amount: number) { spins.push({ w, left: Math.abs(amount), dir: Math.sign(amount) }); }

function drain() {
  draining = true;
  eng.banner('SLUICE OPEN — the caves are draining.', 2200);
  $('seq').textContent = 'SLUICE DRAINED';
}

/* ---------- the chart vault (opens after drain) ---------- */
const vault = new THREE.Group();
vault.position.set(0, 0, -D / 2 + 0.7);
{
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 0.4), steel);
  frame.position.y = 1.3; vault.add(frame);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.1, 0.2), new THREE.MeshStandardMaterial({ color: 0x39434a, roughness: 0.5, metalness: 0.7 }));
  door.position.set(0, 1.15, 0.22); vault.add(door);
  (vault as unknown as { userData: { door: THREE.Mesh } }).userData = { door };
  // glowing map cylinder behind (revealed when door slides)
  const map = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.1, 16),
    new THREE.MeshStandardMaterial({ color: 0xd9cba2, emissive: 0xffcf6a, emissiveIntensity: 1.4, roughness: 0.8 }));
  map.position.set(0, 1.2, -0.1); vault.add(map);
  scene.add(vault);
  eng.addCollider({ minX: -1.3, maxX: 1.3, minZ: -D / 2 + 0.4, maxZ: -D / 2 + 1.1 });
  eng.addInteract({
    x: 0, z: -D / 2 + 1.6, r: 2.6,
    label: () => (drained ? '[E]  Take the sea charts — Record 2' : null),
    enabled: () => drained,
    onE: collect,
  });
}
const vaultDoor = (vault.userData as { door: THREE.Mesh }).door;

let collected = false;
function collect() {
  if (!collected && drained) {
    collected = true;
    Progress.set('record2', 4);   // fragment: channel bearing = 4
    eng.setPaused(true);
    $('win').style.display = 'flex';
    $('seq').style.display = 'none';
  }
}

/* ---------- overlay wiring ---------- */
function openChart() {
  eng.setPaused(true);
  const ul = $('marklist'); ul.innerHTML = '';
  valves.forEach((v) => {
    const li = document.createElement('li');
    li.innerHTML = `Gate&nbsp;${valves.indexOf(v) + 1}<b>${v.mark} m</b>`;
    ul.appendChild(li);
  });
  $('chart').style.display = 'flex';
}
$('chartclose').addEventListener('click', () => { $('chart').style.display = 'none'; eng.setPaused(false); });
$('next').addEventListener('click', () => { window.location.href = 'evidence.html'; });

/* ---------- animation ---------- */
let waterY = WATER_HI;
eng.run((dt, t) => {
  // ripple
  const pos = water.geometry.attributes['position'] as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const bx = basePos.getX(i), by = basePos.getY(i);
    pos.setZ(i, Math.sin(bx * 0.5 + t * 1.4) * 0.06 + Math.cos(by * 0.6 + t * 1.1) * 0.06);
  }
  pos.needsUpdate = true;
  glowA.intensity = 1.8 + Math.sin(t * 1.7) * 0.5;
  glowB.intensity = 1.5 + Math.sin(t * 2.3 + 1) * 0.4;

  if (draining && waterY > WATER_LO) {
    waterY = Math.max(WATER_LO, waterY - dt * 0.9);
    water.position.y = waterY;
    if (waterY <= WATER_LO + 0.02 && !drained) {
      drained = true;
      water.visible = false;
    }
  }
  // slide the vault door open once drained
  if (drained && vaultDoor.position.y > -1.2) {
    vaultDoor.position.y = Math.max(-1.2, vaultDoor.position.y - dt * 1.4);
  }
  // valve spins
  for (let i = spins.length - 1; i >= 0; i--) {
    const s = spins[i]!;
    const d = Math.min(s.left, dt * 9);
    s.w.rotation.z += s.dir * d; s.left -= d;
    if (s.left <= 0.001) spins.splice(i, 1);
  }
});

// show the sequence tracker once the player is in
eng.controls.addEventListener('lock', () => { if (!collected) updateSeq(); });
