import * as THREE from 'three';

// A paper strike poster from 2045: the artwork in assets/poster.png, aged in code.
// It was folded in quarters to be handed out, taped up, taken down again, and has
// spent years in a drawer, so it has yellowed and faded, has creases, foxing, a
// water stain, worn edges, a torn corner and tape left on its top corners.
// Built standing in the XY plane, then laid face up on y = 0 with its top edge
// toward the back of the drawer.

const IMAGE_URL = new URL('../../assets/poster.png', import.meta.url).href;

const W = 0.23; // metres; height follows the artwork's proportions
const PX_W = 1200; // texture width; height follows the artwork

function seeded(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function loadImage(url) {
  const img = new Image();
  img.src = url;
  return img.decode().then(() => img);
}

/** The ragged outline of the sheet: worn edges, a nick in the left side, a torn-off bottom-right corner. */
function paperOutline(w, h) {
  const rand = seeded(11);
  const jitter = () => 1 + rand() * 4;
  const path = new Path2D();
  const step = 18;
  // Top edge, left to right.
  path.moveTo(6, 6);
  for (let x = 6; x < w - 6; x += step) path.lineTo(x, jitter());
  // Right edge, down to the tear.
  for (let y = 6; y < h - 70; y += step) path.lineTo(w - jitter(), y);
  // Torn corner: a jagged diagonal.
  const tear = [[w - 4, h - 70], [w - 22, h - 58], [w - 30, h - 44], [w - 48, h - 36], [w - 58, h - 20], [w - 76, h - 12], [w - 88, h - 3]];
  for (const [x, y] of tear) path.lineTo(x + (rand() - 0.5) * 6, y + (rand() - 0.5) * 6);
  // Bottom edge, right to left.
  for (let x = w - 96; x > 6; x -= step) path.lineTo(x, h - jitter());
  // Left edge, bottom to top, with a small V-shaped nick.
  const nick = h * 0.62;
  for (let y = h - 6; y > 6; y -= step) {
    if (Math.abs(y - nick) < step / 2) {
      path.lineTo(jitter(), nick + 14);
      path.lineTo(26, nick + 2);
      path.lineTo(jitter(), nick - 10);
    } else {
      path.lineTo(jitter(), y);
    }
  }
  path.closePath();
  return path;
}

/** Soft brown blotches: foxing spots scattered over the sheet. */
function foxing(ctx, w, h, rand, count, strength) {
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 2 + rand() * rand() * 14;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(120, 78, 30, ${strength * (0.4 + rand() * 0.6)})`);
    g.addColorStop(1, 'rgba(120, 78, 30, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The tide line a dried puddle leaves: a darker ragged ring around a faintly tinted patch. */
function waterStain(ctx, cx, cy, r, rand) {
  const points = 90;
  const phases = [rand() * 6.3, rand() * 6.3, rand() * 6.3];
  const radii = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2;
    return r * (1 + 0.09 * Math.sin(a * 2 + phases[0]) + 0.06 * Math.sin(a * 3 + phases[1]) + 0.025 * Math.sin(a * 7 + phases[2]));
  });
  const ring = new Path2D();
  radii.forEach((rr, i) => {
    const a = (i / points) * Math.PI * 2;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr * 0.8;
    if (i === 0) ring.moveTo(x, y);
    else ring.lineTo(x, y);
  });
  ring.closePath();
  ctx.fillStyle = 'rgba(150, 110, 50, 0.07)';
  ctx.fill(ring);
  ctx.strokeStyle = 'rgba(120, 80, 30, 0.22)';
  ctx.lineWidth = 3;
  ctx.stroke(ring);
  ctx.strokeStyle = 'rgba(120, 80, 30, 0.08)';
  ctx.lineWidth = 9;
  ctx.stroke(ring);
}

/** A fold line: a dark valley, a light ridge beside it, and ink rubbed off along it. */
function crease(ctx, x0, y0, x1, y1, rand, flip = false) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const line = (offset, style, width) => {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let t = 0; t <= 1; t += 0.02) {
      const wobble = (rand() - 0.5) * 1.2 + offset;
      const x = x0 + dx * t + nx * wobble;
      const y = y0 + dy * t + ny * wobble;
      if (t === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };
  line(0, 'rgba(240, 232, 214, 0.3)', 6); // ink worn away
  line(flip ? 2 : -2, 'rgba(60, 40, 20, 0.28)', 2);
  line(flip ? -2.5 : 2.5, 'rgba(255, 250, 238, 0.4)', 2);
  // Flecks where the ink has cracked off.
  ctx.fillStyle = 'rgba(244, 236, 218, 0.7)';
  for (let i = 0; i < len / 6; i++) {
    const t = rand();
    const off = (rand() - 0.5) * 8;
    ctx.fillRect(x0 + dx * t + nx * off, y0 + dy * t + ny * off, 1 + rand() * 3, 1 + rand() * 2);
  }
}

/** Yellowed, brittle tape left where the poster was stuck up. */
function tape(ctx, x, y, angle, rand) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const tw = 150;
  const th = 52;
  ctx.fillStyle = 'rgba(214, 180, 96, 0.5)';
  ctx.beginPath();
  ctx.moveTo(-tw / 2, -th / 2);
  for (let i = 0; i <= 6; i++) ctx.lineTo(-tw / 2 + (i / 6) * tw, -th / 2 + (rand() - 0.5) * 5);
  ctx.lineTo(tw / 2, th / 2);
  for (let i = 6; i >= 0; i--) ctx.lineTo(-tw / 2 + (i / 6) * tw, th / 2 + (rand() - 0.5) * 5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(150, 110, 40, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/** Grain: per-pixel noise plus a scatter of short fibres. */
function grain(ctx, w, h, rand, amount) {
  const data = ctx.getImageData(0, 0, w, h);
  const d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const n = (rand() - 0.5) * amount;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(data, 0, 0);
  ctx.strokeStyle = 'rgba(110, 90, 60, 0.07)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 900; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const a = rand() * Math.PI;
    const l = 3 + rand() * 9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
}

/** Browning toward the edges, where air and hands reach the paper first. */
function edgeBrowning(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.55);
  g.addColorStop(0, 'rgba(160, 120, 60, 0)');
  g.addColorStop(1, 'rgba(150, 105, 45, 0.35)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(120, 82, 36, 0.35)';
  ctx.lineWidth = 10;
  ctx.strokeRect(0, 0, w, h);
}

function texture(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function drawFront(img, w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const rand = seeded(2045);

  ctx.save();
  ctx.clip(paperOutline(w, h));
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);

  // Fade: yellow the whites, lift the blacks, drain some colour.
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = 'rgba(238, 222, 184, 0.75)';
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = 'rgba(58, 48, 36, 0.32)';
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'saturation';
  ctx.fillStyle = 'rgba(128, 128, 128, 0.22)';
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'multiply';
  edgeBrowning(ctx, w, h);
  waterStain(ctx, w * 0.2, h * 0.8, w * 0.13, rand);
  foxing(ctx, w, h, rand, 140, 0.25);
  ctx.globalCompositeOperation = 'source-over';

  // Folded in quarters to be handed out.
  crease(ctx, w / 2, 0, w / 2, h, rand);
  crease(ctx, 0, h / 2, w, h / 2, rand, true);

  tape(ctx, 46, 34, -0.7, rand);
  tape(ctx, w - 52, 30, 0.75, rand);
  grain(ctx, w, h, rand, 18);
  ctx.restore();
  return canvas;
}

function drawBack(img, w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const rand = seeded(4520);

  ctx.save();
  ctx.clip(paperOutline(w, h));
  ctx.fillStyle = '#e4d6b6';
  ctx.fillRect(0, 0, w, h);

  // The print shows faintly through the paper. Drawn as-is in texture space, it appears
  // mirrored from behind, just as it would on the real sheet.
  ctx.globalAlpha = 0.035;
  ctx.drawImage(img, 0, 0, w, h);
  ctx.globalAlpha = 1;

  ctx.globalCompositeOperation = 'multiply';
  edgeBrowning(ctx, w, h);
  waterStain(ctx, w * 0.2, h * 0.8, w * 0.13, seeded(2045)); // soaked through from the front
  foxing(ctx, w, h, rand, 180, 0.3);
  ctx.globalCompositeOperation = 'source-over';

  crease(ctx, w / 2, 0, w / 2, h, rand, true);
  crease(ctx, 0, h / 2, w, h / 2, rand);

  // The tape on the front shows through as darker patches.
  ctx.fillStyle = 'rgba(180, 140, 70, 0.18)';
  for (const [x, y, a] of [[46, 34, -0.7], [w - 52, 30, 0.75]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillRect(-75, -26, 150, 52);
    ctx.restore();
  }

  // A pencilled meeting note, written on the back of a handout. Mirrored in texture
  // space so it reads the right way round when the sheet is turned over.
  ctx.save();
  ctx.translate(w, 0);
  ctx.scale(-1, 1);
  ctx.translate(w * 0.56, h * 0.18);
  ctx.rotate(-0.06);
  ctx.fillStyle = 'rgba(70, 66, 62, 0.75)';
  ctx.font = '48px "Bradley Hand", "Segoe Print", "Comic Sans MS", cursive';
  ctx.textAlign = 'left';
  ['Thurs 6am', 'Gate 3, by the', 'loading dock', 'no phones!'].forEach((line, i) => ctx.fillText(line, 0, i * 62));
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(70, 66, 62, 0.6)';
  ctx.beginPath();
  ctx.moveTo(0, 3 * 62 + 12);
  ctx.lineTo(250, 3 * 62 + 8);
  ctx.stroke();
  ctx.restore();

  grain(ctx, w, h, rand, 16);
  ctx.restore();
  return canvas;
}

export async function buildPoster() {
  const img = await loadImage(IMAGE_URL);
  const aspect = img.naturalHeight / img.naturalWidth;
  const H = W * aspect;
  const pxH = Math.round(PX_W * aspect);

  // Paper that has been folded in quarters never lies quite flat: the vertical crease
  // sits low, the horizontal one rides up, and the corner the tape was pulled from curls.
  const geometry = new THREE.PlaneGeometry(W, H, 46, Math.round(46 * aspect));
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = Math.abs(x) / (W / 2);
    const v = Math.abs(y) / (H / 2);
    let z = 0.0035 * u + 0.0025 * (1 - v);
    const d = Math.hypot(x - W / 2, y - H / 2); // top-right corner
    z += 0.012 * Math.max(0, 1 - d / 0.06) ** 2;
    z += 0.0006 * Math.sin(x * 37) * Math.sin(y * 23);
    pos.setZ(i, z);
  }
  geometry.computeVertexNormals();

  const paper = (canvas, side, color = 0xffffff) =>
    new THREE.MeshPhysicalMaterial({
      map: texture(canvas),
      color,
      side,
      alphaTest: 0.5, // cuts the ragged edge and torn corner out of the rectangle
      roughness: 0.95,
      specularIntensity: 0.2,
      envMapIntensity: 0.3,
    });

  const front = new THREE.Mesh(geometry, paper(drawFront(img, PX_W, pxH), THREE.FrontSide));
  const back = new THREE.Mesh(geometry, paper(drawBack(img, PX_W, pxH), THREE.BackSide, 0xd6cdbd));
  for (const m of [front, back]) {
    m.castShadow = true;
    m.receiveShadow = true;
  }

  const sheet = new THREE.Group();
  sheet.add(front, back);
  sheet.rotation.x = -Math.PI / 2; // face up, top edge toward the back of the drawer
  const root = new THREE.Group();
  root.add(sheet);
  return root;
}
