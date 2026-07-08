import * as THREE from 'three';
import { Engine } from './engine';
import { plaster } from './textures';

/* ===========================================================================
 * THE LIGHTHOUSE PROTOCOL — Record 4: The Final Message  ·  "Beneath the Lighthouse"
 * The climax. Restore power to the lamp console (three breakers in order),
 * then crack the lamp's five-letter cipher-word in a Wordle-style game (the
 * recorder gives a themed clue). Solve it and the Fresnel beam swings onto the
 * chamber sensor, the sealed door opens, the final message plays, and you make
 * the last choice: EXPOSE - DESTROY - BURY.
 * ===========================================================================*/

const $ = (id: string) => document.getElementById(id)!;
const ri = (n: number) => (Math.random() * n) | 0;

const R = 11, H = 6;               // circular tower base
const eng = new Engine({
  background: 0x1a1e2a,
  fogColor: 0x1e2334, fogDensity: 0.015,
  spawn: [0, R - 3.5],
  exposure: 1.6,
  bloom: [0.55, 0.5, 0.65],
  hemi: [0xb6c0dc, 0x2a2e40, 1.15],
  ambient: [0x5a6076, 0.85],
});
const { scene } = eng;

/* ---------- materials ---------- */
const stone = new THREE.MeshStandardMaterial({ map: plaster('#55504733'.slice(0, 7)), roughness: 0.95 });
const stoneDark = new THREE.MeshStandardMaterial({ map: plaster('#3a362f'), roughness: 1 });
const steel = new THREE.MeshStandardMaterial({ color: 0x7a808a, roughness: 0.45, metalness: 0.75 });
const darkSteel = new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: 0.55, metalness: 0.6 });
const brass = new THREE.MeshStandardMaterial({ color: 0xc8963f, roughness: 0.35, metalness: 0.85 });

/* ---------- circular shell ---------- */
const floor = new THREE.Mesh(new THREE.CircleGeometry(R, 48), new THREE.MeshStandardMaterial({ map: plaster('#403a34'), roughness: 0.95 }));
floor.rotation.x = -Math.PI / 2; scene.add(floor);
const ceil = new THREE.Mesh(new THREE.CircleGeometry(R, 48), stoneDark);
ceil.rotation.x = Math.PI / 2; ceil.position.y = H; scene.add(ceil);
const wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 48, 1, true), stone);
wall.position.y = H / 2; wall.material.side = THREE.BackSide; scene.add(wall);
eng.addCollider({ minX: -1e3, maxX: 1e3, minZ: R - 0.5, maxZ: 1e3 });
for (let a = 0; a < 16; a++) {
  const th = (a / 16) * Math.PI * 2, x = Math.cos(th) * (R + 0.3), z = Math.sin(th) * (R + 0.3);
  eng.addCollider({ minX: x - 1.6, maxX: x + 1.6, minZ: z - 1.6, maxZ: z + 1.6 });
}

/* ---------- fill lights so the room reads clearly ---------- */
const roomFill = new THREE.PointLight(0xcdd6ea, 1.2, 40, 1.3); roomFill.position.set(0, H - 0.8, 0); scene.add(roomFill);
scene.add(new THREE.DirectionalLight(0x9fb0d0, 0.4));

/* ---------- spiral stair stub (where you came in) ---------- */
{
  const g = new THREE.Group(); g.position.set(0, 0, R - 1.6);
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.2, 0.6), stoneDark); s.position.set(0, 0.1 + i * 0.22, 0.6 + i * 0.5); g.add(s); }
  scene.add(g);
}

/* ---------- the Fresnel lens overhead ---------- */
const lens = new THREE.Group(); lens.position.set(0, H - 1.4, 0);
const lampMat = new THREE.MeshStandardMaterial({ color: 0x3a352a, emissive: 0xfff0c0, emissiveIntensity: 0.15 });
const lampCore = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), lampMat); lens.add(lampCore);
for (let i = 0; i < 6; i++) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85 + i * 0.16, 0.05, 8, 40),
    new THREE.MeshStandardMaterial({ color: 0xcfe6f0, transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.3 }));
  ring.rotation.x = Math.PI / 2; ring.position.y = -0.5 + i * 0.18; lens.add(ring);
}
const lampLight = new THREE.PointLight(0xfff0c0, 0.3, 30, 1.4); lampLight.position.y = 0; lens.add(lampLight);
scene.add(lens);

/* ---------- rotating beam (activates on solve) ---------- */
const beam = new THREE.Mesh(
  new THREE.ConeGeometry(1.1, R * 1.6, 24, 1, true),
  new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
);
beam.rotation.z = Math.PI / 2; beam.position.x = R * 0.8;
const beamPivot = new THREE.Object3D(); beamPivot.position.set(0, H - 1.9, 0); beamPivot.add(beam); scene.add(beamPivot);

/* ---------- the lamp-control console ---------- */
const consoleGrp = new THREE.Group(); consoleGrp.position.set(0, 0, -1.5);
{
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.0, 1.0), darkSteel); base.position.y = 0.5; consoleGrp.add(base);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 1.0), steel); deck.position.set(0, 1.02, 0); deck.rotation.x = -0.25; consoleGrp.add(deck);
  const scrMat = new THREE.MeshStandardMaterial({ color: 0x14202a, emissive: 0x2fd0e0, emissiveIntensity: 0.1, roughness: 0.3 });
  const scr = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 0.06), scrMat); scr.position.set(0, 1.35, -0.35); scr.rotation.x = -0.35; consoleGrp.add(scr);
  (consoleGrp as unknown as { userData: { scr: THREE.MeshStandardMaterial } }).userData = { scr: scrMat };
  scene.add(consoleGrp);
  eng.addCollider({ minX: -1.4, maxX: 1.4, minZ: -2.3, maxZ: -0.7 });
}
const consoleScr = (consoleGrp.userData as { scr: THREE.MeshStandardMaterial }).scr;

/* ---------- three breakers (power) ---------- */
interface Breaker { name: string; on: boolean; lever: THREE.Mesh; led: THREE.MeshStandardMaterial }
const breakers: Breaker[] = [];
const BREAK_ORDER = ['MAIN', 'LAMP', 'LENS'];
{
  const panel = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.4, 0.2), darkSteel); panel.position.set(-6.5, 1.6, -4); panel.rotation.y = 0.6; scene.add(panel);
  BREAK_ORDER.forEach((name, i) => {
    const g = new THREE.Group(); g.position.set(-6.5, 1.6, -4); g.rotation.y = 0.6;
    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.1), steel);
    lever.geometry.translate(0, 0.25, 0); lever.position.set(-0.6 + i * 0.6, -0.1, 0.12); lever.rotation.x = 0.5; g.add(lever);
    const ledMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xff3b3b, emissiveIntensity: 1.2 });
    const led = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), ledMat); led.position.set(-0.6 + i * 0.6, 0.42, 0.12); g.add(led);
    const cc = document.createElement('canvas'); cc.width = 128; cc.height = 40; const cx = cc.getContext('2d')!;
    cx.fillStyle = '#0d0f13'; cx.fillRect(0, 0, 128, 40); cx.fillStyle = '#e2e8f0'; cx.font = 'bold 22px ui-monospace,monospace'; cx.textAlign = 'center'; cx.fillText(name, 64, 28);
    const lt = new THREE.CanvasTexture(cc); lt.colorSpace = THREE.SRGBColorSpace;
    const lm = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.16), new THREE.MeshStandardMaterial({ map: lt, emissive: 0x334, emissiveIntensity: 0.5 }));
    lm.position.set(-0.6 + i * 0.6, -0.5, 0.12); g.add(lm);
    scene.add(g);
    const worldX = -6.5 + Math.cos(0.6) * (-0.6 + i * 0.6), worldZ = -4 - Math.sin(0.6) * (-0.6 + i * 0.6);
    const b: Breaker = { name, on: false, lever, led: ledMat };
    breakers.push(b);
    eng.addInteract({
      x: worldX, z: worldZ + 0.8, r: 1.6,
      label: () => (powered ? null : b.on ? name + ' - on' : '[E]  Breaker ' + name),
      enabled: () => !powered,
      onE: () => flip(b),
    });
  });
  const note = document.createElement('canvas'); note.width = 256; note.height = 128; const nx = note.getContext('2d')!;
  nx.fillStyle = '#1f1c16'; nx.fillRect(0, 0, 256, 128); nx.fillStyle = '#e6c15a'; nx.font = '16px ui-monospace,monospace';
  nx.fillText('POWER-UP SEQUENCE', 16, 30); nx.fillStyle = '#e2e8f0'; nx.font = '15px ui-monospace,monospace';
  nx.fillText('1. MAIN', 20, 60); nx.fillText('2. LAMP', 20, 84); nx.fillText('3. LENS', 20, 108);
  const nt = new THREE.CanvasTexture(note); nt.colorSpace = THREE.SRGBColorSpace;
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55), new THREE.MeshStandardMaterial({ map: nt, emissive: 0x443616, emissiveIntensity: 0.5 }));
  nm.position.set(-5.1, 1.7, -3.0); nm.rotation.y = 0.6 - Math.PI; scene.add(nm);
}

let powerStep = 0, powered = false;
function flip(b: Breaker) {
  if (powered || b.on) return;
  if (b.name === BREAK_ORDER[powerStep]) {
    b.on = true; powerStep++; b.led.emissive.setHex(0x2fd07a); b.lever.rotation.x = -0.5;
    eng.banner(b.name + ' online.', 1200);
    if (powerStep === BREAK_ORDER.length) powerUp();
  } else {
    eng.banner('BREAKER TRIPPED\nWrong order - MAIN, then LAMP, then LENS.', 2400);
    powerStep = 0; breakers.forEach((x) => { x.on = false; x.led.emissive.setHex(0xff3b3b); x.lever.rotation.x = 0.5; });
  }
}
function powerUp() {
  powered = true;
  consoleScr.emissiveIntensity = 1.1;
  lampMat.emissiveIntensity = 0.5; lampLight.intensity = 1.2;
  eng.banner('POWER RESTORED\nThe console wakes. Find your father\'s recorder.', 2600);
}

/* ---------- father's recorder on a small table ---------- */
{
  const g = new THREE.Group(); g.position.set(3.2, 0, -1.0); g.rotation.y = -0.5;
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.7), new THREE.MeshStandardMaterial({ color: 0x5a4330, roughness: 0.8 })); top.position.y = 0.82; g.add(top);
  for (const p of [[-0.4, -0.28], [0.4, -0.28], [-0.4, 0.28], [0.4, 0.28]] as const) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.82, 0.06), darkSteel); leg.position.set(p[0], 0.41, p[1]); g.add(leg); }
  const rec = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.34), darkSteel); rec.position.set(0, 0.92, 0); g.add(rec);
  const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 16), brass); reel.rotation.x = Math.PI / 2; reel.position.set(-0.12, 1.0, 0); g.add(reel);
  const reel2 = reel.clone(); reel2.position.x = 0.12; g.add(reel2);
  scene.add(g);
  eng.addCollider({ minX: 2.6, maxX: 3.8, minZ: -1.6, maxZ: -0.4 });
  eng.addInteract({
    x: 3.2, z: -1.0, r: 2.0,
    label: () => (opened ? null : powered ? '[E]  Play the recorder / crack the cipher-word' : '[E]  Recorder - no power'),
    onE: () => { if (opened) return; if (powered) openConsole(); else eng.banner('The recorder is dead.\nRestore power first.', 2000); },
  });
}

/* ---------- the sealed chamber door + father ---------- */
const chamber = new THREE.Group(); chamber.position.set(0, 0, -R + 0.4);
let chamberDoor: THREE.Mesh;
const father = new THREE.Group();
{
  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.0, 3.2, 0.5), steel); frame.position.y = 1.6; chamber.add(frame);
  chamberDoor = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.8, 0.3), darkSteel); chamberDoor.position.set(0, 1.5, 0.3); chamber.add(chamberDoor);
  const sensor = new THREE.Mesh(new THREE.CircleGeometry(0.18, 16), new THREE.MeshStandardMaterial({ color: 0x220, emissive: 0xffcf6a, emissiveIntensity: 0.6 }));
  sensor.position.set(0, 3.3, 0.5); chamber.add(sensor);
  const inner = new THREE.PointLight(0xffd9a0, 0, 8, 1.6); inner.position.set(0, 1.6, -0.6); chamber.add(inner);
  (chamber as unknown as { userData: { inner: THREE.PointLight } }).userData = { inner };
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 1 })); head.position.y = 1.75; father.add(head);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.2, 12), new THREE.MeshStandardMaterial({ color: 0x40301f, roughness: 1 }));
  body.position.y = 0.95; father.add(body);
  father.position.set(0, 0, -0.9); father.visible = false; chamber.add(father);
  scene.add(chamber);
  eng.addCollider({ minX: -1.6, maxX: 1.6, minZ: -R + 0.1, maxZ: -R + 0.9 });
  eng.addInteract({
    x: 0, z: -R + 1.6, r: 2.8,
    label: () => (chamberOpen && !ended ? '[E]  Approach your father' : null),
    enabled: () => chamberOpen && !ended,
    onE: openChoice,
  });
}
const chamberInner = (chamber.userData as { inner: THREE.PointLight }).inner;

/* ---------- the Wordle-style cipher puzzle ---------- */
interface WordEntry { w: string; c: string }
const WORDS: WordEntry[] = [
  { w: 'LIGHT', c: '"The lock is the light itself - our old characteristic."' },
  { w: 'TIDES', c: '"What hid the routes: rising, falling, giving up its secrets."' },
  { w: 'COAST', c: '"Where I served. Where they say I was lost."' },
  { w: 'STORM', c: '"The night they blamed for taking me."' },
  { w: 'HAYES', c: '"The name they tried to bury. Ours."' },
  { w: 'PIZZA', c: '"The one thing I never got to eat in the lighthouse."' },
];
const PICK = WORDS[ri(WORDS.length)]!;
const TARGET = PICK.w;
const MAXROW = 6;
let wrow = 0;
let chamberOpen = false, opened = false, ended = false, flashing = false, flashT = 0;
console.debug('[lighthouse] cipher-word (dev):', TARGET);

function buildGrid() {
  const grid = $('wgrid'); grid.innerHTML = '';
  for (let r = 0; r < MAXROW; r++) {
    const row = document.createElement('div'); row.className = 'wrow'; row.dataset['r'] = String(r);
    for (let c = 0; c < 5; c++) { const tile = document.createElement('div'); tile.className = 'wtile'; row.appendChild(tile); }
    grid.appendChild(row);
  }
}
function score(guess: string): string[] {
  const res = Array<string>(5).fill('absent');
  const t: (string | null)[] = TARGET.split('');
  const g = guess.split('');
  for (let i = 0; i < 5; i++) if (g[i] === t[i]) { res[i] = 'correct'; t[i] = null; }
  for (let i = 0; i < 5; i++) {
    if (res[i] === 'correct') continue;
    const idx = t.indexOf(g[i]!);
    if (idx > -1) { res[i] = 'present'; t[idx] = null; }
  }
  return res;
}
function paintRow(r: number, guess: string, res: string[]) {
  const row = document.querySelector('#wgrid .wrow[data-r="' + r + '"]');
  if (!row) return;
  const tiles = row.querySelectorAll<HTMLDivElement>('.wtile');
  for (let i = 0; i < 5; i++) { tiles[i]!.textContent = guess[i]!; tiles[i]!.classList.add(res[i]!); }
}
function openConsole() {
  eng.setPaused(true);
  $('wclue').textContent = PICK.c;
  buildGrid(); wrow = 0;
  ($('wguess') as HTMLInputElement).value = '';
  $('consolefeedback').textContent = '';
  $('console').style.display = 'flex';
  setTimeout(() => ($('wguess') as HTMLInputElement).focus(), 50);
}
function submitGuess() {
  const inp = $('wguess') as HTMLInputElement;
  const guess = (inp.value || '').trim().toUpperCase();
  if (!/^[A-Z]{5}$/.test(guess)) { $('consolefeedback').textContent = 'Five letters, A-Z.'; return; }
  const res = score(guess);
  paintRow(wrow, guess, res);
  inp.value = ''; wrow++;
  if (guess === TARGET) {
    opened = true;
    $('console').style.display = 'none';
    eng.setPaused(false);
    flashing = true; flashT = 0;
    eng.banner('THE LAMP ANSWERS\nThe cipher breaks. The beam swings to the chamber.', 3000);
    return;
  }
  if (wrow >= MAXROW) {
    $('consolefeedback').textContent = 'The lamp stays dark. Read the clue again - the board resets.';
    setTimeout(() => { buildGrid(); wrow = 0; $('consolefeedback').textContent = ''; inp.focus(); }, 1800);
  } else {
    $('consolefeedback').textContent = MAXROW - wrow + ' tries left.';
    inp.focus();
  }
}
$('wsubmit').addEventListener('click', submitGuess);
$('wguess').addEventListener('keydown', (e) => { if ((e as KeyboardEvent).code === 'Enter') submitGuess(); });
$('charcancel').addEventListener('click', () => { $('console').style.display = 'none'; eng.setPaused(false); });

/* ---------- endings ---------- */
const ENDINGS: Record<string, { kick: string; title: string; body: string; quote: string }> = {
  expose: {
    kick: 'ENDING - EXPOSE', title: 'The Beam Turns Outward',
    body: 'You broadcast all four records on Channel 16 and let the lamp blaze. By dawn the names are everywhere - the senator, the judge, the magnate, the port. The empire cannot un-see itself. Your father can never hide again, and neither can they.',
    quote: '"Let the whole coast see it burn."',
  },
  destroy: {
    kick: 'ENDING - DESTROY', title: 'Ash and Saltwater',
    body: 'You feed the records into the lamp\'s furnace and open the sluice behind you. The network loses its map, its ledger, its proof. Your family walks free into the dark - but the victims stay unnamed, and somewhere the empire simply starts again.',
    quote: '"Some things are safer as ash."',
  },
  bury: {
    kick: 'ENDING - BURY', title: 'The Lamp Goes Dark',
    body: 'You reseal the chamber and kill the light. The secret stays lost at sea, exactly as your father kept it for twenty years. You have him back - and the weight of everything you chose not to say.',
    quote: '"Home is worth more than the truth. I hope."',
  },
};
function openChoice() {
  eng.setPaused(true);
  const wrap = $('choices'); wrap.innerHTML = '';
  ([['expose', 'Expose the conspiracy', 'Broadcast every record. The empire falls in the open - and so does the last of your father\'s cover.'],
    ['destroy', 'Destroy the evidence', 'Burn the records, scuttle the caves. Cripple the network; leave the victims unnamed.'],
    ['bury', 'Bury the secret', 'Reseal the chamber, kill the light. Keep him. Keep the silence.']] as [string, string, string][])
    .forEach((row) => {
      const b = document.createElement('button'); b.innerHTML = '<div class="t">' + row[1] + '</div><div class="d">' + row[2] + '</div>';
      b.addEventListener('click', () => choose(row[0])); wrap.appendChild(b);
    });
  $('choice').style.display = 'flex';
}
function choose(key: string) {
  ended = true;
  const e = ENDINGS[key]!;
  $('choice').style.display = 'none';
  $('endkick').textContent = e.kick; $('endtitle').textContent = e.title; $('endbody').textContent = e.body; $('endquote').textContent = e.quote;
  $('ending').style.display = 'flex';
  try { sessionStorage.removeItem('lp_progress'); } catch { /* ignore */ }
}
$('restart').addEventListener('click', () => { window.location.href = 'index.html'; });

/* ---------- animation ---------- */
eng.run((dt, t) => {
  if (powered && !flashing && !chamberOpen) { lampMat.emissiveIntensity = 0.45 + Math.sin(t * 3) * 0.1; }
  if (flashing) {
    flashT += dt;
    const on = Math.sin(flashT * 9) > 0;
    lampMat.emissiveIntensity = on ? 3.0 : 0.3; lampLight.intensity = on ? 4.0 : 0.6;
    beamPivot.rotation.y += dt * 1.4;
    const bm = beam.material as THREE.MeshBasicMaterial;
    bm.opacity = Math.min(0.16, bm.opacity + dt * 0.1);
    if (flashT > 2.6) {
      beamPivot.rotation.y = -Math.PI / 2;
      if (!chamberOpen) { chamberOpen = true; eng.banner('THE SEAL BREAKS\nThe chamber door lifts. Someone is inside.', 3000); }
    }
  }
  if (chamberOpen) {
    if (chamberDoor.position.y < 4.6) chamberDoor.position.y += dt * 1.2;
    chamberInner.intensity = Math.min(2.4, chamberInner.intensity + dt * 1.2);
    father.visible = true;
    lampMat.emissiveIntensity = 2.4; lampLight.intensity = 3.0;
    beamPivot.rotation.y = -Math.PI / 2;
  }
});
