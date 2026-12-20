// World's Worst Guard Dog: The Snack Heist — wordless comedy image, drawn
// programmatically with Node stdlib only (no network, no assets).
// A dopey guard dog in a cap proudly boosts a tiny raccoon up to the cookie
// jar on the kitchen counter instead of guarding the house.
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const S = 1024, SS = 2, W = S * SS;
const buf = new Uint8Array(W * W * 3);
type Col = [number, number, number];
const C = (h: string): Col => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

function fill(x0: number, y0: number, x1: number, y1: number, col: Col, inside: (x: number, y: number) => boolean) {
  const ax = Math.max(0, Math.floor(x0 * SS)), bx = Math.min(W - 1, Math.ceil(x1 * SS));
  const ay = Math.max(0, Math.floor(y0 * SS)), by = Math.min(W - 1, Math.ceil(y1 * SS));
  for (let py = ay; py <= by; py++) {
    const y = (py + 0.5) / SS;
    let i = (py * W + ax) * 3;
    for (let px = ax; px <= bx; px++, i += 3) {
      if (inside((px + 0.5) / SS, y)) { buf[i] = col[0]; buf[i + 1] = col[1]; buf[i + 2] = col[2]; }
    }
  }
}
const ell = (cx: number, cy: number, rx: number, ry: number, col: Col, rot = 0) => {
  const r = Math.max(rx, ry), cs = Math.cos(-rot), sn = Math.sin(-rot);
  fill(cx - r, cy - r, cx + r, cy + r, col, (x, y) => {
    const dx = x - cx, dy = y - cy, u = (dx * cs - dy * sn) / rx, v = (dx * sn + dy * cs) / ry;
    return u * u + v * v <= 1;
  });
};
const circ = (cx: number, cy: number, r: number, col: Col) => ell(cx, cy, r, r, col);
const rect = (x: number, y: number, w: number, h: number, col: Col) =>
  fill(x, y, x + w, y + h, col, () => true);
const rrect = (x: number, y: number, w: number, h: number, r: number, col: Col) =>
  fill(x, y, x + w, y + h, col, (px, py) => {
    const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
    return dx * dx + dy * dy <= r * r;
  });
function poly(pts: [number, number][], col: Col) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), col, (x, y) => {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  });
}
function capsule(x1: number, y1: number, x2: number, y2: number, w: number, col: Col) {
  const r = w / 2, dx = x2 - x1, dy = y2 - y1, len2 = dx * dx + dy * dy || 1;
  fill(Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, col, (x, y) => {
    const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / len2));
    const ex = x - (x1 + t * dx), ey = y - (y1 + t * dy);
    return ex * ex + ey * ey <= r * r;
  });
}
const line = (pts: [number, number][], w: number, col: Col) => {
  for (let i = 0; i + 1 < pts.length; i++) capsule(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, col);
};
const arc = (cx: number, cy: number, r: number, a0: number, a1: number, w: number, col: Col) => {
  const pts: [number, number][] = [];
  for (let a = a0; a <= a1; a += 0.08) pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  line(pts, w, col);
};
const OUT = C('#2b2118');
// outlined ellipse: dark rim then fill
const oell = (cx: number, cy: number, rx: number, ry: number, col: Col, rot = 0, ow = 7) => {
  ell(cx, cy, rx + ow, ry + ow, OUT, rot); ell(cx, cy, rx, ry, col, rot);
};
const ocirc = (cx: number, cy: number, r: number, col: Col, ow = 6) => oell(cx, cy, r, r, col, 0, ow);
function cookie(cx: number, cy: number, r: number, rot = 0) {
  ocirc(cx, cy, r, C('#d99a4e'), 5);
  const chips: [number, number][] = [[-0.4, -0.3], [0.25, -0.45], [0.45, 0.2], [-0.15, 0.35], [0.05, -0.05], [-0.55, 0.25]];
  for (const [u, v] of chips) {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    circ(cx + (u * cs - v * sn) * r, cy + (u * sn + v * cs) * r, r * 0.16, C('#5a3418'));
  }
}
function heart(cx: number, cy: number, s: number, col: Col) {
  circ(cx - s * 0.45, cy - s * 0.25, s * 0.52, col);
  circ(cx + s * 0.45, cy - s * 0.25, s * 0.52, col);
  poly([[cx - s * 0.92, cy], [cx + s * 0.92, cy], [cx, cy + s * 1.05]], col);
}

// ---------- kitchen at night ----------
rect(0, 0, S, 760, C('#274b5c'));                    // wall
rect(0, 0, S, 300, C('#2e5768'));
for (let x = 0; x < S; x += 128) rect(x, 0, 4, 760, C('#22414f')); // wall panels
rect(0, 760, S, 264, C('#8a5a33'));                 // floor
for (let y = 800; y < S; y += 56) rect(0, y, S, 5, C('#744a29'));
for (let x = 40; x < S; x += 170) rect(x, 760, 5, 264, C('#7d512c'));
ell(430, 945, 380, 62, C('#b8433a'));               // rug
ell(430, 945, 330, 48, C('#cf5a4a'));
ell(430, 945, 250, 34, C('#e0a458'));

// window with moon (top-left)
rrect(56, 56, 252, 300, 18, OUT);
rrect(68, 68, 228, 276, 12, C('#16283f'));
circ(228, 140, 40, C('#f6e7b8')); circ(210, 128, 36, C('#16283f')); // crescent
for (const [x, y, r] of [[110, 110, 5], [150, 190, 4], [250, 240, 5], [105, 285, 4], [200, 305, 4], [265, 95, 4]] as const)
  circ(x, y, r, C('#ffeeb0'));
rect(176, 68, 10, 276, OUT); rect(68, 196, 228, 10, OUT);
poly([[56, 56], [118, 56], [96, 356], [56, 356]], C('#c65b4e'));   // curtains
poly([[308, 56], [246, 56], [268, 356], [308, 356]], C('#c65b4e'));
rect(40, 40, 284, 22, C('#5a3a20'));

// hanging pans + shelf (top-right, kept sparse)
rect(640, 92, 330, 16, C('#5a3a20'));
for (const [x, col] of [[700, '#d97b4f'], [790, '#7fb069'], [880, '#e0a458']] as const) {
  rrect(x, 44, 54, 50, 8, OUT); rrect(x + 6, 50, 42, 38, 6, C(col)); // jars on shelf
}
capsule(660, 150, 660, 196, 10, OUT); ocirc(660, 240, 46, C('#9fb4bc'), 6); circ(660, 240, 32, C('#7e97a1'));
capsule(950, 150, 950, 190, 10, OUT); ocirc(950, 228, 40, C('#c65b4e'), 6); circ(950, 228, 27, C('#a84a3f'));

// counter (right)
rect(575, 585, 449, 330, C('#3f6d5a'));
rect(575, 585, 449, 330, C('#3f6d5a'));
for (const x of [605, 745, 885]) { rrect(x, 640, 112, 240, 10, C('#35604e')); circ(x + 92, 765, 9, C('#e8c877')); }
rrect(548, 548, 476, 46, 12, OUT);
rrect(556, 554, 468, 34, 10, C('#e8dcc3'));          // countertop
rect(548, 900, 476, 18, C('#2c4a3d'));
// snack pile on counter: cheese, sausage string, apple
poly([[600, 548], [672, 548], [636, 496]], C('#f2c14e'));
for (const [x, y] of [[622, 532], [646, 522], [634, 540]] as const) circ(x, y, 7, C('#d9a83a'));
ocirc(955, 512, 34, C('#c0392b'), 5); capsule(955, 482, 968, 462, 8, C('#5a3a20')); ell(982, 466, 18, 9, C('#7fb069'), -0.5);
for (let i = 0; i < 4; i++) oell(700 + i * 34, 470 + (i % 2) * 8, 20, 13, C('#b8543f'), 0.5, 4);

// cookie jar, lid off and leaning, cookies spilling (counter, right of raccoon)
ell(905, 548, 78, 14, C('#cbb98f'));
rrect(838, 392, 134, 158, 26, OUT);
rrect(846, 400, 118, 142, 20, C('#bfe0e8'));
cookie(880, 500, 34, 0.4); cookie(930, 512, 30, 1.2); cookie(905, 455, 32, 2.1);
fill(846, 400, 964, 542, C('#eaf7fb'), (x, y) => x - 846 < 26 - (y - 400) * 0.08); // thin glass sheen
ell(905, 398, 66, 18, OUT); ell(905, 396, 58, 14, C('#8a5a33')); // jar mouth / cookies inside
cookie(878, 390, 26, 0.7); cookie(928, 392, 24, 1.9);
oell(990, 520, 44, 16, C('#c65b4e'), 0.9, 6); circ(990, 512, 10, C('#a84a3f')); // lid leaning
cookie(790, 540, 24, 0.3); cookie(752, 552, 20, 1.4);

// ---------- the dog: huge, dopey, thrilled with himself ----------
// wagging tail (behind body, left) + motion arcs
arc(150, 700, 120, 2.6, 4.4, 13, C('#a8c8d8'));
arc(150, 700, 88, 2.7, 4.3, 11, C('#a8c8d8'));
capsule(268, 760, 150, 640, 52, OUT);
capsule(268, 760, 150, 640, 38, C('#e8b06a'));
circ(150, 640, 26, OUT); circ(150, 640, 19, C('#fff3dd'));
// hind legs + giant feet
capsule(330, 800, 300, 905, 86, OUT); capsule(330, 800, 300, 905, 70, C('#e8b06a'));
capsule(500, 800, 545, 905, 86, OUT); capsule(500, 800, 545, 905, 70, C('#e8b06a'));
oell(285, 928, 78, 34, C('#e8b06a'), 0, 7); oell(565, 928, 78, 34, C('#e8b06a'), 0, 7);
for (const fx of [245, 285, 325, 525, 565, 605]) arc(fx, 918, 16, Math.PI, 2 * Math.PI, 6, OUT);
// body
oell(415, 690, 165, 205, C('#e8b06a'), 0, 8);
ell(415, 730, 105, 145, C('#fff3dd'));              // belly
ell(320, 600, 42, 58, C('#c9853f'), 0.5);           // spot
// collar + badge
arc(415, 500, 118, 0.25, Math.PI - 0.25, 34, C('#b8433a'));
ocirc(415, 618, 30, C('#f2c14e'), 6);
poly([[415, 598], [423, 612], [438, 613], [426, 622], [430, 637], [415, 628], [400, 637], [404, 622], [392, 613], [407, 612]], C('#b8860b'));
// left arm: thumbs-up of pure pride
capsule(300, 610, 185, 540, 74, OUT); capsule(300, 610, 185, 540, 58, C('#e8b06a'));
ocirc(168, 528, 46, C('#fff3dd'), 7);               // paw
capsule(150, 500, 138, 438, 34, OUT); capsule(150, 500, 138, 438, 24, C('#fff3dd')); // thumb
arc(168, 528, 30, 0.4, 2.4, 6, OUT);
// right arm reaching up to boost the raccoon (drawn before raccoon)
capsule(540, 620, 665, 545, 78, OUT); capsule(540, 620, 665, 545, 62, C('#e8b06a'));
oell(688, 538, 52, 34, C('#fff3dd'), -0.35, 7);     // boosting paw, palm up
for (const dx of [-30, -10, 12, 32]) circ(688 + dx, 512, 13, C('#fff3dd'));
// head
oell(205, 360, 52, 118, C('#8a5a33'), 0.35, 7);     // floppy ears
oell(545, 360, 52, 118, C('#8a5a33'), -0.35, 7);
oell(375, 375, 185, 165, C('#e8b06a'), 0, 8);
ell(300, 300, 58, 44, C('#c9853f'), -0.4);           // forehead spot
// guard cap, worn at a jaunty angle
ell(375, 232, 150, 74, OUT, -0.06); ell(375, 228, 142, 68, C('#2c4a7c'), -0.06);
ell(375, 272, 168, 30, OUT, -0.06); ell(375, 268, 160, 26, C('#223c66'), -0.06);
ocirc(375, 212, 27, C('#f2c14e'), 5);
poly([[375, 194], [382, 207], [396, 208], [385, 216], [389, 230], [375, 222], [361, 230], [365, 216], [354, 208], [368, 207]], C('#b8860b'));
// muzzle, huge grin, tongue lolling
oell(375, 462, 112, 76, C('#fff3dd'), 0, 7);
ell(375, 520, 62, 40, OUT); ell(375, 514, 56, 36, C('#7c2d2d'));   // open mouth
oell(398, 548, 34, 46, C('#ef7d9b'), 0.25, 5);      // tongue
line([[398, 520], [404, 575]], 6, C('#d95f82'));
for (const dx of [-38, -14, 12, 36]) rrect(375 + dx - 9, 492, 18, 24, 5, C('#ffffff')); // teeth
oell(375, 420, 44, 30, C('#2b2118'), 0, 4);         // nose
ell(360, 410, 15, 9, C('#6b5a4a'), -0.4);
line([[375, 448], [375, 478]], 7, OUT);
// eyes: blissful, looking up at his partner in crime; raised brows
for (const ex of [288, 462]) {
  ocirc(ex, 352, 34, C('#ffffff'), 6);
  circ(ex + 13, 340, 16, OUT); circ(ex + 18, 334, 6, C('#ffffff'));
}
arc(288, 300, 42, Math.PI * 1.15, Math.PI * 1.85, 11, OUT);  // brows up in delight
arc(462, 300, 42, Math.PI * 1.15, Math.PI * 1.85, 11, OUT);
ell(252, 448, 34, 20, C('#f0a58a')); ell(498, 448, 34, 20, C('#f0a58a')); // blush
heart(150, 300, 26, C('#ef7d9b')); heart(612, 300, 20, C('#ef7d9b')); heart(575, 225, 15, C('#f2a7bb'));

// ---------- the raccoon: tiny, smug, standing on the dog's paw ----------
const RX = 700, RY = 430;
// striped tail curling behind
capsule(RX - 50, RY + 82, RX - 150, RY + 118, 58, OUT);
capsule(RX - 50, RY + 82, RX - 150, RY + 118, 44, C('#8d99a6'));
for (const t of [0.3, 0.55, 0.8]) {
  const x = RX - 50 - 100 * t, y = RY + 82 + 36 * t;
  capsule(x - 10, y - 22, x + 10, y + 22, 17, C('#4a5560'));
}
ocirc(RX - 158, RY + 122, 24, C('#4a5560'), 5);
// legs: feet planted on the dog's boosting paw
capsule(RX - 30, RY + 78, RX - 22, RY + 104, 34, OUT); capsule(RX - 30, RY + 78, RX - 22, RY + 104, 24, C('#8d99a6'));
capsule(RX + 34, RY + 78, RX + 48, RY + 100, 34, OUT); capsule(RX + 34, RY + 78, RX + 48, RY + 100, 24, C('#8d99a6'));
oell(RX - 18, RY + 108, 26, 13, C('#4a5560'), 0, 4); oell(RX + 56, RY + 104, 26, 13, C('#4a5560'), 0, 4);
// body, belly stuffed round
oell(RX, RY + 38, 72, 82, C('#8d99a6'), 0.12, 7);
ell(RX + 6, RY + 58, 44, 56, C('#e8e2d4'), 0.12);
// arm reaching deep into the jar
capsule(RX + 55, RY + 10, RX + 128, RY - 28, 36, OUT);
capsule(RX + 55, RY + 10, RX + 128, RY - 28, 26, C('#8d99a6'));
// other arm hugging a cookie to its chest
cookie(RX - 58, RY + 52, 34, 0.9);
capsule(RX - 45, RY + 18, RX - 66, RY + 58, 32, OUT);
capsule(RX - 45, RY + 18, RX - 66, RY + 58, 22, C('#8d99a6'));
ocirc(RX - 68, RY + 62, 17, C('#4a5560'), 4);
// head with bandit mask and stuffed cheeks
poly([[RX - 62, RY - 78], [RX - 40, RY - 128], [RX - 8, RY - 88]], OUT);
poly([[RX - 56, RY - 82], [RX - 40, RY - 116], [RX - 16, RY - 88]], C('#8d99a6'));
poly([[RX + 62, RY - 78], [RX + 40, RY - 128], [RX + 8, RY - 88]], OUT);
poly([[RX + 56, RY - 82], [RX + 40, RY - 116], [RX + 16, RY - 88]], C('#8d99a6'));
oell(RX, RY - 52, 76, 64, C('#a7b3bf'), 0, 7);
ell(RX - 52, RY - 18, 30, 26, C('#e8e2d4')); ell(RX + 52, RY - 18, 30, 26, C('#e8e2d4')); // bulging cheeks
oell(RX, RY - 62, 74, 30, C('#39434d'), 0, 4);       // mask
for (const ex of [RX - 34, RX + 34]) {              // gleeful closed eyes ^ ^
  arc(ex, RY - 52, 17, Math.PI * 1.08, Math.PI * 1.92, 9, C('#ffffff'));
}
oell(RX, RY - 22, 30, 20, C('#e8e2d4'), 0, 4);       // muzzle
ocirc(RX, RY - 30, 10, C('#2b2118'), 3);             // nose
arc(RX, RY - 22, 20, 0.15 * Math.PI, 0.85 * Math.PI, 7, OUT); // smug grin
cookie(RX + 30, RY - 6, 17, 0.5);                   // cookie clamped in grin
circ(RX - 58, RY - 34, 5, C('#d99a4e')); circ(RX + 60, RY - 40, 5, C('#d99a4e')); // crumbs on cheeks
// paw deep in jar + cookie being pulled out
ocirc(RX + 140, RY - 34, 19, C('#4a5560'), 4);
cookie(RX + 152, RY - 62, 26, 1.7);

// spilled cookies + crumbs trail toward the dog, paw prints on the floor
cookie(610, 880, 30, 0.8); cookie(700, 925, 24, 2.0); cookie(520, 955, 20, 1.1);
for (const [x, y] of [[640, 840], [585, 905], [745, 880], [470, 910], [660, 965]] as const) circ(x, y, 6, C('#d99a4e'));
for (const [x, y, r] of [[150, 880, 0.4], [210, 925, -0.3], [120, 960, 0.2]] as const) {
  ell(x, y, 17, 13, C('#6e4525'), r);
  for (const d of [-16, 0, 16]) circ(x + d, y - 20, 7, C('#6e4525'));
}
// sparkles of triumph
for (const [x, y, s] of [[640, 180, 20], [760, 250, 15], [120, 480, 16]] as const) {
  poly([[x, y - s], [x + s * 0.28, y - s * 0.28], [x + s, y], [x + s * 0.28, y + s * 0.28],
        [x, y + s], [x - s * 0.28, y + s * 0.28], [x - s, y], [x - s * 0.28, y - s * 0.28]], C('#ffeeb0'));
}

// ---------- downsample + PNG encode (stdlib only) ----------
const raw = Buffer.alloc(S * (1 + S * 3));
for (let y = 0; y < S; y++) {
  let o = y * (1 + S * 3) + 1;
  for (let x = 0; x < S; x++, o += 3) {
    for (let ch = 0; ch < 3; ch++) {
      let sum = 0;
      for (let dy = 0; dy < SS; dy++) for (let dx = 0; dx < SS; dx++)
        sum += buf[((y * SS + dy) * W + x * SS + dx) * 3 + ch];
      raw[o + ch] = Math.round(sum / (SS * SS));
    }
  }
}
const crcTable = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  let crc = -1;
  for (const b of body) crc = crcTable[(crc ^ b) & 0xff] ^ (crc >>> 8);
  const tail = Buffer.alloc(4); tail.writeUInt32BE((crc ^ -1) >>> 0);
  return Buffer.concat([len, body, tail]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(S, 0); ihdr.writeUInt32BE(S, 4);
ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.png'), png);
console.log(`wrote ${join(outDir, 'entry.png')} (${png.length} bytes, ${S}x${S})`);
