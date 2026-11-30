import * as THREE from 'three';
import { canvasTexture } from '../core/canvasTexture.js';

// A wallet-sized PVC health insurance card (ISO/IEC 7810 ID-1: 85.60 × 53.98 × 0.76 mm),
// printed front and back. Built standing in the XY plane, then laid face up on y = 0
// with the top edge of the print away from the drawer front.

const W = 0.0856;
const H = 0.05398;
const T = 0.00076;
const CORNER = 0.00318;

const PX_W = 1600; // texture size, same aspect as the card
const PX_H = Math.round((PX_W * H) / W);

const NAVY = '#13294b';
const AMBER = '#f2a900';
const INK = '#1c2433';
const GREY = '#5d6676';
const SANS = 'Helvetica, Arial, sans-serif';
const MONO = 'ui-monospace, Menlo, Consolas, monospace';

/** Everything printed on the card, in one place so it is easy to edit. */
export const CARD = {
  member: 'ARI-072',
  memberId: 'AFS-R-000001',
  group: '0400-WH',
  plan: 'Associate Standard',
  model: 'Halden H-4',
  serial: 'HH4-22-08817',
  effective: '03/01/2035',
  coverage: 'Associate only',
  network: 'PPO · Community Robotics Clinic network',
  provider: 'Community Robotics Clinic',
  copays: [
    ['Joint & Actuator Scan', '$0'],
    ['Software Updates', '$0'],
    ['Specialist', '$50'],
    ['Emergency Repair', '$250'],
    ['OS & Memory Card', 'Out of network'],
  ],
};

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** ShapeGeometry with UVs stretched over the card's bounds, so a full-card texture fits it exactly. */
function faceGeometry(shape) {
  const geometry = new THREE.ShapeGeometry(shape, 8);
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / W + 0.5, pos.getY(i) / H + 0.5);
  return geometry;
}

// ---------------------------------------------------------------- printing helpers

function logo(ctx, x, y, size) {
  // A parcel with an arrow running through it.
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = AMBER;
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, size * 0.16);
  ctx.fill();
  ctx.fillStyle = NAVY;
  ctx.fillRect(size * 0.47, size * 0.08, size * 0.06, size * 0.36); // tape seam
  ctx.beginPath();
  ctx.moveTo(size * 0.12, size * 0.56);
  ctx.lineTo(size * 0.6, size * 0.56);
  ctx.lineTo(size * 0.6, size * 0.44);
  ctx.lineTo(size * 0.9, size * 0.66);
  ctx.lineTo(size * 0.6, size * 0.88);
  ctx.lineTo(size * 0.6, size * 0.76);
  ctx.lineTo(size * 0.12, size * 0.76);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function field(ctx, x, y, label, value, valueSize = 40) {
  ctx.fillStyle = GREY;
  ctx.font = `700 22px ${SANS}`;
  ctx.fillText(label.toUpperCase(), x, y);
  ctx.fillStyle = INK;
  ctx.font = `700 ${valueSize}px ${SANS}`;
  ctx.fillText(value, x, y + valueSize + 8);
}

/** Fine guilloche-style waves, the kind printed behind cards to make them hard to copy. */
function securityPattern(ctx, w, h, top) {
  ctx.save();
  ctx.strokeStyle = 'rgba(19, 41, 75, 0.06)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 10) {
      const y = top + i * 30 + Math.sin(x / 90 + i * 0.5) * 18 + Math.sin(x / 31 + i) * 4;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function robotPortrait(ctx, x, y, w, h) {
  // An ID photo of a humanoid robot: head and shoulders, facing the camera.
  // Coordinates below are fractions of the photo's width (u) and height (v).
  const X = (u) => x + u * w;
  const Y = (v) => y + v * h;
  const shell = (cx, cy, r) => {
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.1, cx, cy, r * 1.2);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.6, '#e3e8ec');
    g.addColorStop(1, '#a9b5bf');
    return g;
  };
  const OUTLINE = '#5f6f7d';
  const SEAM = 'rgba(70, 86, 100, 0.55)';
  const JOINT = '#3a4652';

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.clip();
  const bg = ctx.createLinearGradient(0, y, 0, y + h);
  bg.addColorStop(0, '#cfe0ee');
  bg.addColorStop(1, '#8fb0c9');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  ctx.lineJoin = 'round';

  // Shoulders and chest.
  ctx.fillStyle = shell(X(0.5), Y(0.86), w * 0.5);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(X(0.02), Y(1.02));
  ctx.lineTo(X(0.04), Y(0.86));
  ctx.quadraticCurveTo(X(0.06), Y(0.76), X(0.2), Y(0.74));
  ctx.lineTo(X(0.38), Y(0.71));
  ctx.lineTo(X(0.62), Y(0.71));
  ctx.lineTo(X(0.8), Y(0.74));
  ctx.quadraticCurveTo(X(0.94), Y(0.76), X(0.96), Y(0.86));
  ctx.lineTo(X(0.98), Y(1.02));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Shoulder joints.
  for (const u of [0.13, 0.87]) {
    ctx.fillStyle = JOINT;
    ctx.beginPath();
    ctx.arc(X(u), Y(0.85), w * 0.075, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9d2d9';
    ctx.beginPath();
    ctx.arc(X(u), Y(0.85), w * 0.045, 0, Math.PI * 2);
    ctx.fill();
  }
  // Chest plate seams and collar.
  ctx.strokeStyle = SEAM;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(X(0.27), Y(1));
  ctx.quadraticCurveTo(X(0.3), Y(0.8), X(0.5), Y(0.79));
  ctx.quadraticCurveTo(X(0.7), Y(0.8), X(0.73), Y(1));
  ctx.moveTo(X(0.5), Y(0.79));
  ctx.lineTo(X(0.5), Y(1));
  ctx.stroke();
  ctx.fillStyle = JOINT;
  ctx.beginPath();
  ctx.ellipse(X(0.5), Y(0.725), w * 0.12, h * 0.022, 0, 0, Math.PI * 2);
  ctx.fill();
  // Asset tag on the chest.
  ctx.fillStyle = AMBER;
  ctx.fillRect(X(0.58), Y(0.86), w * 0.13, h * 0.045);

  // Neck: a jointed column with cables either side.
  ctx.fillStyle = '#7d8b97';
  ctx.fillRect(X(0.43), Y(0.58), w * 0.14, h * 0.15);
  ctx.strokeStyle = JOINT;
  ctx.lineWidth = 2;
  for (const v of [0.615, 0.65, 0.685]) {
    ctx.beginPath();
    ctx.moveTo(X(0.43), Y(v));
    ctx.lineTo(X(0.57), Y(v));
    ctx.stroke();
  }
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#2c3640';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(X(0.5 + s * 0.09), Y(0.56));
    ctx.quadraticCurveTo(X(0.5 + s * 0.11), Y(0.66), X(0.5 + s * 0.15), Y(0.73));
    ctx.stroke();
  }

  // Ear modules, behind the head's outline.
  for (const s of [-1, 1]) {
    ctx.fillStyle = JOINT;
    ctx.beginPath();
    ctx.ellipse(X(0.5 + s * 0.215), Y(0.37), w * 0.045, h * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7fd0ff';
    ctx.beginPath();
    ctx.ellipse(X(0.5 + s * 0.228), Y(0.37), w * 0.014, h * 0.026, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head: a rounded cranium tapering to a jaw and chin.
  const head = new Path2D();
  head.moveTo(X(0.5), Y(0.08));
  head.bezierCurveTo(X(0.66), Y(0.08), X(0.72), Y(0.2), X(0.72), Y(0.33));
  head.bezierCurveTo(X(0.72), Y(0.45), X(0.67), Y(0.53), X(0.58), Y(0.58));
  head.quadraticCurveTo(X(0.5), Y(0.615), X(0.42), Y(0.58));
  head.bezierCurveTo(X(0.33), Y(0.53), X(0.28), Y(0.45), X(0.28), Y(0.33));
  head.bezierCurveTo(X(0.28), Y(0.2), X(0.34), Y(0.08), X(0.5), Y(0.08));
  ctx.fillStyle = shell(X(0.5), Y(0.3), w * 0.26);
  ctx.fill(head);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.stroke(head);

  // Dark face plate from brow to chin.
  const face = new Path2D();
  face.moveTo(X(0.34), Y(0.28));
  face.quadraticCurveTo(X(0.5), Y(0.24), X(0.66), Y(0.28));
  face.bezierCurveTo(X(0.67), Y(0.42), X(0.62), Y(0.53), X(0.5), Y(0.565));
  face.bezierCurveTo(X(0.38), Y(0.53), X(0.33), Y(0.42), X(0.34), Y(0.28));
  const fg = ctx.createLinearGradient(0, Y(0.25), 0, Y(0.57));
  fg.addColorStop(0, '#24313d');
  fg.addColorStop(1, '#3d4c59');
  ctx.fillStyle = fg;
  ctx.fill(face);

  // Eyes, nose ridge and a speaker-grille mouth.
  for (const s of [-1, 1]) {
    const ex = X(0.5 + s * 0.08);
    const ey = Y(0.345);
    const glow = ctx.createRadialGradient(ex, ey, 0, ex, ey, w * 0.05);
    glow.addColorStop(0, 'rgba(127, 208, 255, 0.9)');
    glow.addColorStop(1, 'rgba(127, 208, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(ex, ey, w * 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8f2ff';
    ctx.beginPath();
    ctx.ellipse(ex, ey, w * 0.03, h * 0.016, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(160, 180, 196, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(X(0.5), Y(0.37));
  ctx.lineTo(X(0.5), Y(0.44));
  ctx.lineTo(X(0.485), Y(0.445));
  ctx.stroke();
  ctx.strokeStyle = 'rgba(160, 180, 196, 0.75)';
  for (const v of [0.49, 0.505, 0.52]) {
    ctx.beginPath();
    ctx.moveTo(X(0.445), Y(v));
    ctx.lineTo(X(0.555), Y(v));
    ctx.stroke();
  }

  // Panel seams on the cranium.
  ctx.strokeStyle = SEAM;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(X(0.5), Y(0.085));
  ctx.lineTo(X(0.5), Y(0.24));
  ctx.moveTo(X(0.3), Y(0.24));
  ctx.quadraticCurveTo(X(0.5), Y(0.19), X(0.7), Y(0.24));
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = 'rgba(28, 36, 51, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.stroke();
}

function barcode(ctx, x, y, w, h, seed) {
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  ctx.fillStyle = INK;
  let cx = x;
  while (cx < x + w) {
    const bar = 2 + Math.floor(rand() * 4) * 2;
    ctx.fillRect(cx, y, bar, h);
    cx += bar + 2 + Math.floor(rand() * 3) * 2;
  }
}

function wrap(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, y);
  return y + lineHeight;
}

// ---------------------------------------------------------------- front

function drawFront(ctx, w, h) {
  ctx.fillStyle = '#f7f5ef';
  ctx.fillRect(0, 0, w, h);
  securityPattern(ctx, w, h, 250);

  // Header band.
  const band = 210;
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, w, band);
  ctx.fillStyle = AMBER;
  ctx.fillRect(0, band, w, 10);
  logo(ctx, 60, 45, 120);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 58px ${SANS}`;
  ctx.fillText('ALLIED FULFILLMENT SERVICES', 210, 108);
  ctx.fillStyle = '#b9c9e0';
  ctx.font = `500 36px ${SANS}`;
  ctx.fillText('CareWorks Associate Health Plan', 210, 160);

  // "Robotic associate" badge, top right.
  ctx.textAlign = 'center';
  ctx.fillStyle = AMBER;
  ctx.beginPath();
  ctx.roundRect(w - 330, 52, 270, 104, 16);
  ctx.fill();
  ctx.fillStyle = NAVY;
  ctx.font = `800 30px ${SANS}`;
  ctx.fillText('ROBOTIC', w - 195, 96);
  ctx.fillText('ASSOCIATE', w - 195, 134);
  ctx.textAlign = 'left';

  // Portrait.
  robotPortrait(ctx, 60, 260, 300, 360);
  ctx.fillStyle = GREY;
  ctx.font = `500 20px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('IMAGE ON FILE', 210, 652);
  ctx.textAlign = 'left';

  // Member details.
  const c1 = 410;
  const c2 = 1040;
  field(ctx, c1, 285, 'Member', CARD.member, 46);
  field(ctx, c1, 400, 'Member ID', CARD.memberId);
  field(ctx, c2, 400, 'Group No.', CARD.group);
  field(ctx, c1, 505, 'Model / Serial', `${CARD.model} · ${CARD.serial}`, 34);
  field(ctx, c2, 505, 'Plan', CARD.plan, 34);
  field(ctx, c1, 605, 'Provider', CARD.provider, 30);
  field(ctx, c2, 605, 'Effective', CARD.effective, 30);

  // Copay schedule.
  const top = 730;
  const left = 60;
  const right = w - 60;
  const cell = (right - left) / CARD.copays.length;
  ctx.fillStyle = NAVY;
  ctx.font = `700 22px ${SANS}`;
  ctx.fillText('COPAYS (IN-NETWORK)', left, top - 14);
  ctx.textAlign = 'right';
  ctx.fillStyle = GREY;
  ctx.fillText(`COVERAGE: ${CARD.coverage.toUpperCase()}`, right, top - 14);
  ctx.textAlign = 'center';
  CARD.copays.forEach(([label, amount], i) => {
    const x = left + i * cell;
    ctx.fillStyle = i % 2 ? '#e7ebf2' : '#dde3ed';
    ctx.fillRect(x, top, cell, 150);
    ctx.fillStyle = GREY;
    ctx.font = `700 20px ${SANS}`;
    ctx.fillText(label.toUpperCase(), x + cell / 2, top + 48);
    ctx.fillStyle = INK;
    ctx.font = `800 ${amount.length > 9 ? 30 : amount.length > 5 ? 40 : 52}px ${SANS}`;
    ctx.fillText(amount, x + cell / 2, top + 116);
  });
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = 3;
  ctx.strokeRect(left, top, right - left, 150);

  ctx.textAlign = 'left';
  ctx.fillStyle = GREY;
  ctx.font = `500 22px ${SANS}`;
  ctx.fillText(CARD.network, left, h - 52);
  ctx.textAlign = 'right';
  ctx.fillStyle = NAVY;
  ctx.font = `700 22px ${MONO}`;
  ctx.fillText('CARD 000001 · SERIES R', right, h - 52);
}

// ---------------------------------------------------------------- back

function drawBack(ctx, w, h) {
  ctx.fillStyle = '#f2f0ea';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, w, 24);

  const left = 70;
  const right = w - 70;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = NAVY;
  ctx.font = `800 30px ${SANS}`;
  ctx.fillText('MEMBER SERVICES  1-800-555-0142', left, 92);
  ctx.textAlign = 'right';
  ctx.fillText('24-HR REPAIR LINE  1-800-555-0199', right, 92);
  ctx.textAlign = 'left';

  ctx.fillStyle = INK;
  ctx.font = `500 25px ${SANS}`;
  const notes = [
    'Present this card at any Community Robotics Clinic location before maintenance or repair is performed. Diagnostic scans of joints and actuators and software updates carry no copay.',
    'EMERGENCY: if this associate is unresponsive, do not power-cycle or open the chassis. Call the 24-hour Repair Line and keep the unit upright and dry.',
    'Claims must include the unit’s diagnostic log and be filed within 30 days of service. Prior authorization is required for limb or sensor replacement.',
    'Not covered: operating system support and memory card upgrades. These are provided by an out-of-network specialist and paid by the employer. Cosmetic refinishing and damage from unauthorized firmware are also excluded.',
    'Deductible $500 · Out-of-pocket maximum $3,000. Benefits match the AFS Associate Standard plan for warehouse associates, Policy HR-114: Equal Benefits for Robotic Associates.',
  ];
  let y = 150;
  for (const note of notes) y = wrap(ctx, note, left, y, right - left, 33) + 12;

  // Signature strip.
  const stripY = h - 230;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(left, stripY, 900, 90);
  ctx.strokeStyle = 'rgba(28, 36, 51, 0.3)';
  ctx.lineWidth = 2;
  ctx.strokeRect(left, stripY, 900, 90);
  ctx.fillStyle = GREY;
  ctx.font = `700 18px ${SANS}`;
  ctx.fillText('MEMBER SIGNATURE', left, stripY - 12);
  ctx.fillStyle = '#20305a';
  ctx.font = `500 34px ${MONO}`;
  ctx.fillText('sig:7f3a 91c2 e04b 5d18', left + 24, stripY + 58);

  barcode(ctx, right - 420, stripY - 10, 420, 100, 4471);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = `500 22px ${MONO}`;
  ctx.fillText(CARD.memberId, right - 210, stripY + 122);

  ctx.textAlign = 'left';
  ctx.fillStyle = GREY;
  ctx.font = `500 19px ${SANS}`;
  ctx.fillText(
    'This card does not guarantee coverage. Benefits are subject to the terms of the plan. Issued by Allied Fulfillment Services, Inc.',
    left,
    h - 50
  );
}

// ---------------------------------------------------------------- wear

function seeded(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/**
 * Years in a wallet, drawn over a finished face: yellowed and faded, the print worn off
 * along the edges, grime worked into the border, scratches in the laminate, scuffs where
 * a thumb rubs, and a whitened line where one corner was bent. `amount` scales it all
 * (the front, which rubs against everything, gets more than the back).
 */
function wear(ctx, w, h, seed, amount = 1) {
  const rand = seeded(seed);
  ctx.save();

  // Yellowed whites and slightly faded ink.
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = `rgba(236, 220, 182, ${0.8 * amount})`;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = `rgba(48, 44, 38, ${0.22 * amount})`;
  ctx.fillRect(0, 0, w, h);

  // Grime worked into the border, heaviest at the corners.
  ctx.globalCompositeOperation = 'multiply';
  const edge = (x0, y0, x1, y1) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, `rgba(150, 128, 96, ${0.6 * amount})`);
    g.addColorStop(1, 'rgba(150, 128, 96, 0)');
    return g;
  };
  const band = 60;
  ctx.fillStyle = edge(0, 0, 0, band);
  ctx.fillRect(0, 0, w, band);
  ctx.fillStyle = edge(0, h, 0, h - band);
  ctx.fillRect(0, h - band, w, band);
  ctx.fillStyle = edge(0, 0, band, 0);
  ctx.fillRect(0, 0, band, h);
  ctx.fillStyle = edge(w, 0, w - band, 0);
  ctx.fillRect(w - band, 0, band, h);
  for (const [cx, cy] of [[0, 0], [w, 0], [0, h], [w, h]]) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 160);
    g.addColorStop(0, `rgba(130, 108, 78, ${0.55 * amount})`);
    g.addColorStop(1, 'rgba(130, 108, 78, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 160, cy - 160, 320, 320);
  }
  // A few grubby smudges.
  for (let i = 0; i < 6; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 40 + rand() * 120;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(170, 150, 120, ${0.26 * amount})`);
    g.addColorStop(1, 'rgba(170, 150, 120, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  ctx.globalCompositeOperation = 'source-over';

  // Print worn through to the white plastic along the edges.
  ctx.fillStyle = 'rgba(236, 232, 222, 0.85)';
  const specks = Math.round(700 * amount);
  for (let i = 0; i < specks; i++) {
    const side = Math.floor(rand() * 4);
    const t = rand();
    const depth = Math.pow(rand(), 3) * 26 + 4;
    const sw = 1 + rand() * 5;
    const sh = 1 + rand() * 3;
    if (side === 0) ctx.fillRect(t * w, depth, sw, sh);
    else if (side === 1) ctx.fillRect(t * w, h - depth, sw, sh);
    else if (side === 2) ctx.fillRect(depth, t * h, sh, sw);
    else ctx.fillRect(w - depth, t * h, sh, sw);
  }

  // Scuffed patches where a thumb pushes the card in and out of the wallet.
  for (let i = 0; i < 3; i++) {
    const x = w * (0.15 + rand() * 0.7);
    const y = h * (0.2 + rand() * 0.6);
    const r = 70 + rand() * 90;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255, 252, 244, ${0.14 * amount})`);
    g.addColorStop(1, 'rgba(255, 252, 244, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Scratches in the laminate: lots of fine short ones, a few long arcs from keys and coins.
  ctx.lineCap = 'round';
  const scratches = Math.round(260 * amount);
  for (let i = 0; i < scratches; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const a = rand() * Math.PI;
    const l = 8 + Math.pow(rand(), 2) * 90;
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.12 + rand() * 0.25})`;
    ctx.lineWidth = 0.6 + rand() * 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  for (let i = 0; i < Math.round(9 * amount); i++) {
    const cx = rand() * w;
    const cy = rand() * h;
    const r = 200 + rand() * 600;
    const a0 = rand() * Math.PI * 2;
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.2 + rand() * 0.2})`;
    ctx.lineWidth = 0.8 + rand();
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a0 + 0.15 + rand() * 0.35);
    ctx.stroke();
  }

  // Stress-whitened line where the bottom-right corner was bent and flattened again.
  ctx.strokeStyle = `rgba(250, 248, 240, ${0.5 * amount})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w - 250, h + 5);
  ctx.quadraticCurveTo(w - 150, h - 90, w + 5, h - 190);
  ctx.stroke();
  ctx.strokeStyle = `rgba(250, 248, 240, ${0.18 * amount})`;
  ctx.lineWidth = 12;
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------- model

export function buildInsuranceCard() {
  const shape = roundedRect(W, H, CORNER);

  const edge = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: false, curveSegments: 8 }),
    new THREE.MeshStandardMaterial({ color: 0xd2cab8, roughness: 0.7 }) // edge greyed with handling
  );
  edge.position.z = -T / 2;

  const printed = (draw, seed, amount) =>
    new THREE.MeshPhysicalMaterial({
      map: canvasTexture(PX_W, PX_H, (ctx, w, h) => {
        draw(ctx, w, h);
        wear(ctx, w, h, seed, amount);
      }),
      // Matte ink under a thin glossy laminate. A broad sheen on the ink itself lays a
      // haze over the whole flat face under the inspector lights, so the base is kept
      // rough with little specular, and only the sharp clearcoat catches the light.
      color: 0xe2e2e2, // keeps the yellowing visible under the bright inspector lights
      roughness: 0.9,
      specularIntensity: 0.25,
      clearcoat: 0.25,
      clearcoatRoughness: 0.22, // laminate dulled by years of scratches
      envMapIntensity: 0.3,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

  const front = new THREE.Mesh(faceGeometry(shape), printed(drawFront, 35, 1));
  front.position.z = T / 2 + 0.00002;
  const back = new THREE.Mesh(faceGeometry(shape), printed(drawBack, 53, 0.7));
  back.rotation.y = Math.PI; // flip over the vertical axis, like turning a card in your hand
  back.position.z = -T / 2 - 0.00002;

  const card = new THREE.Group();
  card.add(edge, front, back);
  card.rotation.x = -Math.PI / 2; // lie flat, face up, top edge toward the back of the drawer
  card.position.y = T / 2;
  card.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });

  const root = new THREE.Group();
  root.add(card);
  return root;
}
