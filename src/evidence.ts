import * as THREE from 'three';
import { Engine, Progress } from './engine';
import { plaster } from './textures';

/* ===========================================================================
 * THE LIGHTHOUSE PROTOCOL — Record 3: The Evidence  ·  "The Operations Wing"
 * A darkroom + surveillance vault. Two-stage, no number pads:
 *  (1) DARKROOM — kill the white light, then run the print through the trays
 *      in the correct order: DEVELOPER → STOP → FIXER. White light fogs it.
 *  (2) CROSS-REFERENCE — put a name to each developed face (callback to the
 *      four names recovered in Room 1) to open the evidence safe and reveal
 *      the photograph of your father, alive.
 * ===========================================================================*/

const $ = (id: string) => document.getElementById(id)!;
const rf = (a: number, b: number) => a + Math.random() * (b - a);
const shuffle = <T,>(a: T[]): T[] => { for (let i = a.length - 1; i > 0; i--) { const k = (Math.random() * (i + 1)) | 0; const t = a[i]!; a[i] = a[k]!; a[k] = t; } return a; };

const W = 24, D = 20, H = 4.4;
const eng = new Engine({
  background: 0x2a1f1f,
  fogColor: 0x2c2020, fogDensity: 0.011,
  spawn: [0, D / 2 - 3],
  exposure: 1.6,
  bloom: [0.4, 0.5, 0.72],
  hemi: [0x9a8686, 0x3a2626, 0.85],
  ambient: [0x6a5252, 0.7],
});
const { scene } = eng;

/* ---------- materials ---------- */
const wallMat = new THREE.MeshStandardMaterial({ map: plaster('#39343a'), roughness: 0.96 });
const floorMat = new THREE.MeshStandardMaterial({ map: plaster('#2a262c'), roughness: 0.9 });
const ceilMat = new THREE.MeshStandardMaterial({ map: plaster('#242024'), roughness: 1 });
const steel = new THREE.MeshStandardMaterial({ color: 0x6b7178, roughness: 0.45, metalness: 0.7 });
const darkSteel = new THREE.MeshStandardMaterial({ color: 0x30343b, roughness: 0.55, metalness: 0.6 });
const wood = new THREE.MeshStandardMaterial({ color: 0x4a3320, roughness: 0.8 });

/* ---------- shell ---------- */
const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat); floor.rotation.x = -Math.PI / 2; scene.add(floor);
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), ceilMat); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; scene.add(ceil);
for (const [x, z, w, d] of [[0, -D / 2, W, 0.6], [0, D / 2, W, 0.6], [-W / 2, 0, 0.6, D], [W / 2, 0, 0.6, D]] as const) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), wallMat); m.position.set(x, H / 2, z); scene.add(m);
}
eng.addCollider({ minX: -1e3, maxX: 1e3, minZ: D / 2 - 0.35, maxZ: 1e3 });
eng.addCollider({ minX: -1e3, maxX: 1e3, minZ: -1e3, maxZ: -D / 2 + 0.35 });
eng.addCollider({ minX: -1e3, maxX: -W / 2 + 0.35, minZ: -1e3, maxZ: 1e3 });
eng.addCollider({ minX: W / 2 - 0.35, maxX: 1e3, minZ: -1e3, maxZ: 1e3 });

/* ---------- lighting: white ceiling (hazard) vs. red safelight ---------- */
const whiteLights: THREE.PointLight[] = [];
for (const x of [-6, 6]) {
  const l = new THREE.PointLight(0xeef2f8, 3.3, 30, 1.3); l.position.set(x, H - 0.4, 0); scene.add(l); whiteLights.push(l);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.6), new THREE.MeshStandardMaterial({ color: 0xd8dee8, emissive: 0xdfe9f4, emissiveIntensity: 2.5 }));
  panel.position.set(x, H - 0.08, 0); scene.add(panel);
  (l as unknown as { userData: { panel: THREE.Mesh } }).userData = { panel };
}
const redLights: THREE.PointLight[] = [];
for (const [x, z] of [[-8, -6], [0, 6], [8, -6]] as const) {
  const l = new THREE.PointLight(0xff4a4a, 0, 20, 1.4); l.position.set(x, H - 0.7, z); scene.add(l); redLights.push(l);
}
let whiteOn = true;
function setLights() {
  whiteLights.forEach((l) => { l.intensity = whiteOn ? 3.3 : 0; (l.userData as { panel: THREE.Mesh }).panel.visible = whiteOn; });
  redLights.forEach((l) => (l.intensity = whiteOn ? 0 : 3.1));
  scene.background = new THREE.Color(whiteOn ? 0x2a1f1f : 0x2e1414);
}
setLights();

/* ---------- light switch on the wall ---------- */
{
  const g = new THREE.Group(); g.position.set(-W / 2 + 0.4, 1.4, D / 2 - 4); g.rotation.y = Math.PI / 2;
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.6, 0.12), darkSteel); g.add(box);
  const led = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.1), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xff3b3b, emissiveIntensity: 0 }));
  led.position.set(0, 0.22, 0.07); g.add(led);
  scene.add(g);
  eng.addInteract({
    x: -W / 2 + 0.4, z: D / 2 - 4, r: 2.2,
    label: () => (whiteOn ? '[E]  Kill the white light (safelight)' : '[E]  White light on'),
    onE: () => {
      whiteOn = !whiteOn; setLights();
      (led.material as THREE.MeshStandardMaterial).emissiveIntensity = whiteOn ? 0 : 1.4;
      eng.banner(whiteOn ? 'WHITE LIGHT ON — this will fog any print.' : 'SAFELIGHT — you can work the film now.', 1600);
    },
  });
}

/* ---------- photo textures (blank vs. developed) ---------- */
function photoTex(kind: number, developed: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 200; c.height = 250; const x = c.getContext('2d')!;
  if (!developed) { x.fillStyle = '#20242a'; x.fillRect(0, 0, 200, 250); }
  else {
    const g = x.createLinearGradient(0, 0, 0, 250); g.addColorStop(0, '#3a4048'); g.addColorStop(1, '#0e1013');
    x.fillStyle = g; x.fillRect(0, 0, 200, 250);
    // silhouette figure that hints at the role
    x.fillStyle = '#0a0c0f';
    x.beginPath(); x.arc(100, 95, 34, 0, Math.PI * 2); x.fill();            // head
    x.fillRect(58, 120, 84, 120);                                           // torso
    if (kind === 0) { x.fillStyle = '#1a1d22'; x.fillRect(40, 150, 120, 40); x.fillStyle = '#cfd6df'; x.fillRect(150, 40, 30, 14); } // judge: robe + gavel
    if (kind === 1) { x.fillStyle = '#c9a24a'; x.beginPath(); x.moveTo(66, 70); x.lineTo(134, 70); x.lineTo(100, 46); x.fill(); }    // port: hard hat
    if (kind === 2) { x.fillStyle = '#2a3038'; for (let s = 0; s < 3; s++) x.fillRect(20 + s * 55, 200, 40, 18); }                    // magnate: ships
    if (kind === 3) { x.fillStyle = '#8a1f1f'; x.beginPath(); x.arc(140, 150, 9, 0, Math.PI * 2); x.fill(); }                         // senator: pin
    x.strokeStyle = 'rgba(255,60,60,0.9)'; x.lineWidth = 3; x.strokeRect(6, 6, 188, 238);
    x.fillStyle = '#ff5a5a'; x.font = '12px ui-monospace,monospace'; x.fillText('SURVEILLANCE · 02', 12, 240);
    // grain
    for (let i = 0; i < 600; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; x.fillRect(Math.random() * 200, Math.random() * 250, 1, 1); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- the four hanging prints (blank until developed) ---------- */
const printMats: THREE.MeshStandardMaterial[] = [];
const wireY = 2.6;
{
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 7), darkSteel);
  wire.rotation.z = Math.PI / 2; wire.position.set(-4, wireY + 0.3, -D / 2 + 1.2); scene.add(wire);
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshStandardMaterial({ map: photoTex(i, false), emissive: 0x000000, emissiveIntensity: 0, roughness: 1, side: THREE.DoubleSide });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.95), mat);
    p.position.set(-6.6 + i * 1.7, wireY, -D / 2 + 1.2); scene.add(p);
    printMats.push(mat);
    const peg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.04), steel); peg.position.set(-6.6 + i * 1.7, wireY + 0.5, -D / 2 + 1.2); scene.add(peg);
  }
}

/* ---------- darkroom bench with three trays ---------- */
interface Tray { name: string; x: number; z: number; mat: THREE.MeshStandardMaterial }
const trays: Tray[] = [];
{
  const bench = new THREE.Mesh(new THREE.BoxGeometry(5, 0.1, 1.1), wood); bench.position.set(-4, 0.95, -D / 2 + 2.6); scene.add(bench);
  for (const dx of [-2.3, 2.3]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.95, 0.9), darkSteel); leg.position.set(-4 + dx, 0.47, -D / 2 + 2.6); scene.add(leg); }
  eng.addCollider({ minX: -6.7, maxX: -1.3, minZ: -D / 2 + 2.0, maxZ: -D / 2 + 3.2 });
  const labels = ['DEV', 'STOP', 'FIX']; const colors = [0x3a5a3a, 0x5a5a3a, 0x3a3a5a];
  labels.forEach((name, i) => {
    const x = -6 + i * 2, z = -D / 2 + 2.6;
    const liq = new THREE.MeshStandardMaterial({ color: colors[i], emissive: colors[i], emissiveIntensity: 0.25, roughness: 0.3, metalness: 0.2 });
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 0.85), liq); tray.position.set(x, 1.02, z); scene.add(tray);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 0.95), darkSteel); rim.position.set(x, 0.99, z); scene.add(rim);
    // label plate
    const cc = document.createElement('canvas'); cc.width = 128; cc.height = 48; const cx = cc.getContext('2d')!;
    cx.fillStyle = '#0d0707'; cx.fillRect(0, 0, 128, 48); cx.fillStyle = '#ffb4b4'; cx.font = 'bold 30px ui-monospace,monospace'; cx.textAlign = 'center'; cx.fillText(name, 64, 34);
    const lt = new THREE.CanvasTexture(cc); lt.colorSpace = THREE.SRGBColorSpace;
    const lm = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.22), new THREE.MeshStandardMaterial({ map: lt, emissive: 0x331515, emissiveIntensity: 0.6 }));
    lm.position.set(x, 1.16, z - 0.5); lm.rotation.x = -0.5; scene.add(lm);
    trays.push({ name, x, z: z + 0.9, mat: liq });
  });
}

/* ---------- surveillance monitors (ambience) ---------- */
const monMats: THREE.MeshStandardMaterial[] = [];
for (let i = 0; i < 6; i++) {
  const x = W / 2 - 0.6, y = 1.2 + (i % 3) * 1.0, z = -3 + Math.floor(i / 3) * 3;
  const m = new THREE.MeshStandardMaterial({ color: 0x0a140f, emissive: 0x6dff9e, emissiveIntensity: 0.3, roughness: 0.35 });
  const scr = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.95), m); scr.position.set(x, y, z); scene.add(scr); monMats.push(m);
}

/* ---------- the evidence safe (opens after matching) ---------- */
const safe = new THREE.Group(); safe.position.set(0, 0, -D / 2 + 0.6);
let safeDoor: THREE.Mesh;
{
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 0.9), darkSteel); body.position.y = 1.2; safe.add(body);
  safeDoor = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.1, 0.2), steel); safeDoor.position.set(0, 1.15, 0.5); safe.add(safeDoor);
  for (const [dx, dy] of [[-0.5, 0], [0.5, 0]] as const) {
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 20), new THREE.MeshStandardMaterial({ color: 0x1a1c22, roughness: 0.4, metalness: 0.8 }));
    dial.rotation.x = Math.PI / 2; dial.position.set(dx, 1.15 + dy, 0.62); safe.add(dial);
  }
  const glow = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.9, 0.05), new THREE.MeshStandardMaterial({ color: 0xffcf6a, emissive: 0xffcf6a, emissiveIntensity: 1.6 }));
  glow.position.set(0, 1.15, 0.15); safe.add(glow);
  scene.add(safe);
  eng.addCollider({ minX: -1.2, maxX: 1.2, minZ: -D / 2 + 0.2, maxZ: -D / 2 + 1.1 });
  eng.addInteract({
    x: 0, z: -D / 2 + 1.7, r: 2.6,
    label: () => (opened ? null : developed ? '[E]  Cross-reference the prints' : '[E]  Evidence safe — the prints are still blank'),
    onE: () => { if (opened) return; if (developed) openMatch(); else eng.banner('The prints are blank.\nDevelop the film in the darkroom first.', 2200); },
  });
}

/* ---------- desk with case files (spawn corner) ---------- */
{
  const g = new THREE.Group(); g.position.set(6, 0, D / 2 - 3.4); g.rotation.y = -0.4;
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.9), wood); top.position.y = 0.78; g.add(top);
  for (const [lx, lz] of [[-0.75, -0.38], [0.75, -0.38], [-0.75, 0.38], [0.75, 0.38]] as const) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.78, 0.07), darkSteel); leg.position.set(lx, 0.39, lz); g.add(leg); }
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.02, 0.46), new THREE.MeshStandardMaterial({ color: 0xd8cba0, roughness: 1 })); f.position.set(-0.4 + rf(0, 0.5), 0.83 + i * 0.02, rf(-0.15, 0.15)); f.rotation.y = rf(-0.2, 0.2); g.add(f); }
  scene.add(g);
  eng.addCollider({ minX: 5.0, maxX: 7.0, minZ: D / 2 - 4.2, maxZ: D / 2 - 2.6 });
}

/* ---------- darkroom puzzle logic ---------- */
const ORDER = ['DEV', 'STOP', 'FIX'];
let devStep = 0, developed = false;
function updateSeq() { const el = $('seq'); el.style.display = developed ? 'none' : 'block'; el.textContent = 'FILM  ' + ORDER.map((n, i) => (i < devStep ? n : '▁▁')).join('  '); }
trays.forEach((tr) => eng.addInteract({
  x: tr.x, z: tr.z, r: 1.8,
  label: () => (developed ? null : `[E]  Dip print — ${tr.name} tray`),
  enabled: () => !developed,
  onE: () => dip(tr),
}));
function dip(tr: Tray) {
  if (developed) return;
  if (whiteOn) { eng.banner('FOGGED — the white light ruined it.\nKill the white light, then start again.', 2600); devStep = 0; trays.forEach((t) => (t.mat.emissiveIntensity = 0.25)); updateSeq(); return; }
  if (tr.name === ORDER[devStep]) {
    devStep++; tr.mat.emissiveIntensity = 0.7;
    eng.banner(`${tr.name} — bath ${devStep} of 3.`, 1300); updateSeq();
    if (devStep === ORDER.length) develop();
  } else {
    eng.banner('RUINED — wrong bath, wrong order.\nDeveloper, then Stop, then Fixer.', 2400); devStep = 0; trays.forEach((t) => (t.mat.emissiveIntensity = 0.25)); updateSeq();
  }
}
function develop() {
  developed = true;
  printMats.forEach((m, i) => { m.map = photoTex(i, true); m.map!.needsUpdate = true; m.emissive.setHex(0x554433); m.emissiveIntensity = 0.5; m.needsUpdate = true; });
  eng.banner('THE IMAGES SURFACE\nFour faces. Now put a name to each.', 3000);
  updateSeq();
}

/* ---------- matching puzzle (callback to Room 1 names) ---------- */
const NAMES = ['DELACROIX', 'HALE', 'VOROS', 'OKONKWO'];
// print kind index -> correct name.  0 judge=HALE, 1 port=OKONKWO, 2 magnate=VOROS, 3 senator=DELACROIX
const KIND_NAME: Record<number, string> = { 0: 'HALE', 1: 'OKONKWO', 2: 'VOROS', 3: 'DELACROIX' };
const CAPTIONS: Record<number, string> = {
  0: '“Black robes on the hook, a gavel on the desk. He dismissed three extradition requests.”',
  1: '“Hard hat, harbour cranes in the window. He waved the night shipments through the port.”',
  2: '“Ringed by ship models; a fleet registry open on the table. Fourteen shell firms.”',
  3: '“Committee seal behind him, a campaign pin on the lapel. He signs the appropriations.”',
};
const cardKinds = shuffle([0, 1, 2, 3]);
let opened = false;
function openMatch() {
  eng.setPaused(true);
  const wrap = $('cards'); wrap.innerHTML = '';
  cardKinds.forEach((kind, idx) => {
    const div = document.createElement('div'); div.className = 'card';
    const opts = ['— choose —', ...NAMES].map((n) => `<option value="${n === '— choose —' ? '' : n}">${n}</option>`).join('');
    div.innerHTML = `<div class="cap"><b>Print ${idx + 1}</b><br>${CAPTIONS[kind]}</div><select data-kind="${kind}">${opts}</select>`;
    wrap.appendChild(div);
  });
  $('matchfeedback').textContent = '';
  $('match').style.display = 'flex';
}
$('matchcancel').addEventListener('click', () => { $('match').style.display = 'none'; eng.setPaused(false); });
$('matchsubmit').addEventListener('click', () => {
  const sels = Array.from(document.querySelectorAll<HTMLSelectElement>('#cards select'));
  if (sels.some((s) => !s.value)) { $('matchfeedback').textContent = 'Every print needs a name.'; return; }
  const chosen = sels.map((s) => s.value);
  if (new Set(chosen).size !== 4) { $('matchfeedback').textContent = 'Each name belongs to exactly one face.'; return; }
  const allRight = sels.every((s) => KIND_NAME[Number(s.dataset['kind'])] === s.value);
  if (!allRight) { $('matchfeedback').textContent = 'ACCESS DENIED — at least one name is on the wrong face. Re-read the captions.'; return; }
  // success
  opened = true;
  Progress.set('record3', 2);
  $('match').style.display = 'none';
  ($('revealimg') as HTMLImageElement).src = fatherPhoto();
  $('win').style.display = 'flex';
  $('seq').style.display = 'none';
});

/* the recovered "father alive" photograph (data URL) */
function fatherPhoto(): string {
  const c = document.createElement('canvas'); c.width = 360; c.height = 240; const x = c.getContext('2d')!;
  const g = x.createLinearGradient(0, 0, 0, 240); g.addColorStop(0, '#454b52'); g.addColorStop(1, '#0c0e11'); x.fillStyle = g; x.fillRect(0, 0, 360, 240);
  // a table of silhouetted figures
  x.fillStyle = '#0a0c0f';
  for (let i = 0; i < 4; i++) { const px = 55 + i * 80; x.beginPath(); x.arc(px, 110, 20, 0, Math.PI * 2); x.fill(); x.fillRect(px - 22, 128, 44, 90); }
  // the circled figure at the edge = father, alive
  x.strokeStyle = '#ff5a5a'; x.lineWidth = 3; x.beginPath(); x.arc(320, 110, 30, 0, Math.PI * 2); x.stroke();
  x.fillStyle = '#0a0c0f'; x.beginPath(); x.arc(320, 108, 18, 0, Math.PI * 2); x.fill(); x.fillRect(304, 122, 34, 80);
  x.fillStyle = '#ff8a8a'; x.font = '14px ui-monospace,monospace'; x.fillText('D. HAYES — ALIVE', 214, 40);
  x.fillStyle = '#ffd0d0'; x.font = '12px ui-monospace,monospace'; x.fillText('SURVEILLANCE STILL · DATE STAMP 02', 12, 228);
  for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; x.fillRect(Math.random() * 360, Math.random() * 240, 1, 1); }
  return c.toDataURL('image/png');
}
$('next').addEventListener('click', () => { window.location.href = 'final.html'; });

/* ---------- animation ---------- */
eng.run((_dt, t) => {
  monMats.forEach((m, i) => {
    if (i % 3 === 0) { m.emissiveIntensity = 0.06; return; }
    const burst = Math.sin(t * 8 + i * 5) > 0.9 ? 1.2 : 0;
    m.emissiveIntensity = 0.12 + Math.abs(Math.sin(t * 2 + i)) * 0.3 + burst;
  });
  redLights.forEach((l, i) => { if (!whiteOn) l.intensity = 2.8 + Math.sin(t * 3 + i) * 0.4; });
});
eng.controls.addEventListener('lock', () => { if (!developed) updateSeq(); });
