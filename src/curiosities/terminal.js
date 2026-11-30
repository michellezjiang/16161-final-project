import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture } from '../core/canvasTexture.js';

// HPT-01: a 2055 work terminal, after the all-in-one design in hpt-01.png. A one-piece
// wedge housing with a screen hood that leans back and narrows toward the top, a
// spreadsheet on a recessed screen, and a keyboard raised from the sloping front deck
// with printed grids either side. White and grey plastic.
//
// Compact (18 × 16 × 10 cm) so it fits under the drawer above. Origin on the floor at
// the centre of the footprint, screen facing +z.

const W = 0.18; // width at the base
const TAPER = 0.14; // how much narrower the top is than the base, as a fraction
const BEVEL = 0.004;

// Side profile, as (z, y) points: z forward, y up.
const FRONT = 0.08;
const BACK = -0.08;
const LIP = 0.01; // height of the front edge
const DECK_BACK = [-0.004, 0.02]; // where the deck meets the bottom of the screen
const FACE_TOP = [-0.03, 0.096]; // top of the screen face
const TOP = 0.102;

const SHELL = 0xe8e6e0;
const KEY = 0x8e939a;
const KEY_DARK = 0x6c7179;
const BEZEL_GREY = '#3b3f45';
const PRINT_GREY = '#9aa0a8';
const PHOSPHOR = '#bff2c8';
const PHOSPHOR_DIM = '#5f9a70';

/** Width of the housing at height y, following the taper. */
const widthAt = (y) => W * (1 - TAPER * Math.min(1, Math.max(0, y / TOP)));

function housingGeometry() {
  // Shape coordinates are (-z, y) so that after rotating the extrusion about y, +z is the front.
  const s = new THREE.Shape();
  const P = (z, y) => [-z, y];
  s.moveTo(...P(FRONT, 0));
  s.lineTo(...P(FRONT, LIP));
  s.lineTo(...P(...DECK_BACK));
  s.lineTo(...P(...FACE_TOP));
  s.quadraticCurveTo(...P(FACE_TOP[0] - 0.008, TOP), ...P(FACE_TOP[0] - 0.026, TOP));
  s.lineTo(...P(BACK + 0.016, TOP - 0.002));
  s.quadraticCurveTo(...P(BACK, TOP - 0.004), ...P(BACK, TOP - 0.02));
  s.lineTo(...P(BACK, 0));
  s.closePath();

  const depth = W - 2 * BEVEL;
  const geometry = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelOffset: -BEVEL, // keep the outer surface on the profile rather than outside it
    bevelSegments: 4,
    curveSegments: 16,
  });
  geometry.rotateY(Math.PI / 2); // extrusion axis -> x, shape x (= -z) -> +z
  geometry.translate(-depth / 2, 0, 0);

  // Narrow the hood toward the top, as in the drawing. Small enough that the original normals still hold.
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setX(i, (pos.getX(i) * widthAt(pos.getY(i))) / W);
  return geometry;
}

/** A frame for a flat surface between two profile points: origin at the midpoint, local +z out of the surface, local -y... */
function surfaceFrame(a, b) {
  // a and b are (z, y) points; the surface runs from a (front/bottom) to b (back/top).
  const dz = b[0] - a[0];
  const dy = b[1] - a[1];
  const length = Math.hypot(dz, dy);
  const group = new THREE.Group();
  group.position.set(0, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2);
  // Rotate a plane lying in XZ (normal +y, "up the slope" = -z) to match the surface.
  group.rotation.x = Math.atan2(dy, -dz);
  return { group, length };
}

// ---------------------------------------------------------------- textures

function screenTexture(w, h) {
  return canvasTexture(w, h, (ctx) => {
    const bg = ctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.62);
    bg.addColorStop(0, '#16302a');
    bg.addColorStop(1, '#08140f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const pad = 34;
    const font = (size, weight = 500) => `${weight} ${size}px Helvetica, Arial, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = PHOSPHOR_DIM;
    ctx.lineWidth = 2;

    // Title bar.
    ctx.fillStyle = '#d9a640';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) ctx.fillRect(pad + i * 11, 22 + j * 11, 9, 9);
    ctx.fillStyle = PHOSPHOR;
    ctx.font = font(30, 600);
    ctx.fillText('CalcSheet', pad + 48, 38);
    ctx.font = font(28);
    ctx.textAlign = 'right';
    ctx.fillText('—   ☐   ✕', w - pad, 38);
    ctx.textAlign = 'left';

    // Menu.
    ctx.font = font(24);
    let x = pad;
    for (const item of ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Help']) {
      ctx.fillText(item, x, 80);
      x += ctx.measureText(item).width + 34;
    }

    // Toolbar.
    ctx.strokeRect(pad, 100, w - pad * 2, 52);
    ctx.font = font(22);
    const tools = [['▢', 0], ['✂', 40], ['⧉', 78], ['Inter  ⌄', 150], ['11 ⌄', 300], ['B', 380], ['I', 412], ['U', 440], ['≡', 500], ['≡', 534], ['≡', 568], ['⊞', 640], ['Σ', 720], ['▮▮', 780], ['⏷', 840]];
    for (const [label, dx] of tools) ctx.fillText(label, pad + 16 + dx, 127);
    ctx.strokeRect(pad + 140, 108, 140, 36);
    ctx.strokeRect(pad + 290, 108, 70, 36);

    // Formula bar.
    ctx.strokeRect(pad, 166, 120, 36);
    ctx.fillText('A1     ⌄', pad + 12, 185);
    ctx.font = font(24, 400);
    ctx.fillText('fx', pad + 140, 185);
    ctx.strokeRect(pad + 186, 166, w - pad * 2 - 186, 36);
    ctx.fillStyle = PHOSPHOR;
    ctx.fillRect(pad + 200, 174, 2, 20);

    // Grid.
    const top = 218;
    const rowH = 30;
    const rows = 8;
    const left = pad + 46;
    const cols = 'ABCDEFGHIJ'.split('');
    const colW = (w - pad - left) / cols.length;
    ctx.fillStyle = 'rgba(95, 154, 112, 0.18)';
    ctx.fillRect(pad, top, w - pad * 2, rowH);
    ctx.fillRect(pad, top, 46, rowH * (rows + 1));
    ctx.fillStyle = PHOSPHOR;
    ctx.font = font(20);
    ctx.textAlign = 'center';
    cols.forEach((c, i) => ctx.fillText(c, left + colW * (i + 0.5), top + rowH / 2));
    for (let r = 1; r <= rows; r++) ctx.fillText(String(r), pad + 23, top + rowH * (r + 0.5));
    ctx.textAlign = 'left';
    ctx.strokeStyle = 'rgba(95, 154, 112, 0.6)';
    ctx.lineWidth = 1;
    for (let r = 0; r <= rows + 1; r++) {
      ctx.beginPath();
      ctx.moveTo(pad, top + r * rowH);
      ctx.lineTo(w - pad, top + r * rowH);
      ctx.stroke();
    }
    for (let c = 0; c <= cols.length; c++) {
      ctx.beginPath();
      ctx.moveTo(left + c * colW, top);
      ctx.lineTo(left + c * colW, top + rowH * (rows + 1));
      ctx.stroke();
    }
    ctx.strokeStyle = PHOSPHOR;
    ctx.lineWidth = 3;
    ctx.strokeRect(left, top + rowH, colW, rowH); // A1 selected

    // Sheet tabs and status bar.
    const tabs = top + rowH * (rows + 1) + 22;
    ctx.fillStyle = PHOSPHOR;
    ctx.font = font(22);
    ctx.fillText('‹    ›', pad + 6, tabs);
    ctx.fillStyle = 'rgba(191, 242, 200, 0.85)';
    ctx.fillRect(pad + 80, tabs - 15, 100, 30);
    ctx.fillStyle = '#0d1f17';
    ctx.fillText('Sheet1', pad + 94, tabs);
    ctx.fillStyle = PHOSPHOR;
    ctx.fillText('+', pad + 198, tabs);
    ctx.fillText('Ready', pad, h - 24);
    ctx.textAlign = 'right';
    ctx.fillText('⊞   ▤    –  ———●———  +    100%', w - pad, h - 24);
    ctx.textAlign = 'left';

    // Scanlines.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1.5);
  });
}

function bezelTexture(w, h, screenRect) {
  return canvasTexture(w, h, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2f3338');
    g.addColorStop(1, BEZEL_GREY);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, h * 0.08);
    ctx.fill();
    // Inner lip around the glass.
    const [sx, sy, sw, sh] = screenRect;
    ctx.strokeStyle = '#1e2125';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.roundRect(sx - 5, sy - 5, sw + 10, sh + 10, 18);
    ctx.stroke();
    ctx.fillStyle = '#a9afb7';
    ctx.font = '600 22px Helvetica, Arial, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('HPT-01', sx, sy + sh + (h - sy - sh) / 2);
    ctx.textAlign = 'right';
    ctx.fillText('DOHL', sx + sw, sy + sh + (h - sy - sh) / 2);
  });
}

/** Grey grid blocks printed on the deck either side of the keys, as in the drawing. */
function deckPrintTexture(w, h, keyboardSpan) {
  return canvasTexture(w, h, (ctx) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = PRINT_GREY;
    ctx.fillStyle = PRINT_GREY;
    ctx.lineWidth = 2;
    const blockW = (w - keyboardSpan) / 2 - 40;
    const cell = blockW / 4;
    const rows = 4;
    const top = h / 2 - (rows * cell) / 2;
    for (const left of [20, w - 20 - blockW]) {
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath();
        ctx.moveTo(left, top + r * cell);
        ctx.lineTo(left + blockW, top + r * cell);
        ctx.stroke();
      }
      for (let c = 0; c <= 4; c++) {
        ctx.beginPath();
        ctx.moveTo(left + c * cell, top);
        ctx.lineTo(left + c * cell, top + rows * cell);
        ctx.stroke();
      }
      ctx.font = `500 ${Math.round(cell * 0.38)}px Helvetica, Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      let n = 1;
      for (let r = 0; r < rows; r++) for (let c = 0; c < 4; c++) {
        if ((r + c) % 3 === 0) ctx.fillText(String(n % 10), left + (c + 0.5) * cell, top + (r + 0.5) * cell);
        n++;
      }
    }
  }, {});
}

// ---------------------------------------------------------------- keyboard

// Rows of key widths in key units, front row last; the stepped layout of the drawing.
const ROWS = [
  Array(14).fill(1),
  [1.5, ...Array(12).fill(1)],
  [1.75, ...Array(10).fill(1), 1.75],
  [2.25, ...Array(10).fill(1), 1.5],
  [7],
];

function buildKeyboard(pitch) {
  const keyboard = new THREE.Group();
  const gap = pitch * 0.14;
  const keyH = pitch * 0.42;
  const plain = new THREE.MeshStandardMaterial({ color: KEY, roughness: 0.6 });
  const dark = new THREE.MeshStandardMaterial({ color: KEY_DARK, roughness: 0.6 });
  const geometries = new Map();
  const geometryFor = (units) => {
    if (!geometries.has(units)) geometries.set(units, new RoundedBoxGeometry(units * pitch - gap, keyH, pitch - gap, 2, pitch * 0.12));
    return geometries.get(units);
  };
  ROWS.forEach((row, r) => {
    const rowWidth = row.reduce((a, b) => a + b, 0) * pitch;
    let x = -rowWidth / 2;
    const z = (r - (ROWS.length - 1) / 2) * pitch;
    for (const units of row) {
      const key = new THREE.Mesh(geometryFor(units), units === 1 ? plain : dark);
      key.position.set(x + (units * pitch) / 2, keyH / 2, z);
      keyboard.add(key);
      x += units * pitch;
    }
  });
  return keyboard;
}

// ---------------------------------------------------------------- model

export function buildTerminal() {
  const root = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({ color: SHELL, roughness: 0.5 });
  root.add(new THREE.Mesh(housingGeometry(), shell));

  // Deck: keyboard and printed grids.
  const deck = surfaceFrame([FRONT - 0.006, LIP], DECK_BACK);
  const pitch = 0.0086;
  const keyboard = buildKeyboard(pitch);
  keyboard.position.z = 0.002;
  deck.group.add(keyboard);
  const printW = widthAt(LIP) - 0.012;
  const printPxW = 1024;
  const printPxH = Math.round((printPxW * deck.length) / printW);
  const print = new THREE.Mesh(
    new THREE.PlaneGeometry(printW, deck.length),
    new THREE.MeshStandardMaterial({
      map: deckPrintTexture(printPxW, printPxH, (14 * pitch * printPxW) / printW),
      transparent: true,
      roughness: 0.5,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  print.rotation.x = -Math.PI / 2;
  print.position.y = 0.0002;
  deck.group.add(print);
  root.add(deck.group);

  // Screen face: grey bezel with the glass set into it.
  const face = surfaceFrame(DECK_BACK, FACE_TOP);
  const bezelW = 0.142;
  const bezelH = face.length - 0.008;
  const screenW = 0.122;
  const screenH = bezelH - 0.02;
  const pxPerM = 1024 / bezelW;
  const screenRect = [((bezelW - screenW) / 2) * pxPerM, 0.005 * pxPerM, screenW * pxPerM, screenH * pxPerM];
  const bezel = new THREE.Mesh(
    new THREE.PlaneGeometry(bezelW, bezelH),
    new THREE.MeshStandardMaterial({
      map: bezelTexture(1024, Math.round(bezelH * pxPerM), screenRect),
      transparent: true,
      roughness: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  bezel.rotation.x = -Math.PI / 2;
  bezel.position.y = 0.0003;
  face.group.add(bezel);

  const screenMap = screenTexture(1240, Math.round((1240 * screenH) / screenW));
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(screenW, screenH),
    new THREE.MeshStandardMaterial({
      map: screenMap,
      emissiveMap: screenMap,
      emissive: 0xffffff,
      emissiveIntensity: 0.6, // the screen is on
      roughness: 0.2,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    })
  );
  glass.rotation.x = -Math.PI / 2;
  // Bezel texture is drawn top-down; place the glass where the texture leaves room for it.
  glass.position.set(0, 0.0006, -(bezelH / 2 - 0.005 - screenH / 2));
  face.group.add(glass);
  root.add(face.group);

  // Cooling slots across the back.
  const slot = new THREE.MeshStandardMaterial({ color: 0x2e3237, roughness: 0.8 });
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.0026, 0.001), slot);
    s.position.set(0, 0.03 + i * 0.008, BACK - 0.0003);
    root.add(s);
  }

  root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return root;
}
