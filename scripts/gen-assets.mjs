// Generates the fictional synthetic PNG assets used by the demo page.
// Every image is a synthetic colour gradient; no real photo, logo or personal data.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function png(width, height, painter) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  let p = 0;
  for (let y = 0; y < height; y++) {
    raw[p++] = 0; // filter: none
    for (let x = 0; x < width; x++) {
      const [r, g, b] = painter(x, y, width, height);
      raw[p++] = r;
      raw[p++] = g;
      raw[p++] = b;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
const outDir = resolve(process.cwd(), "miniprogram", "assets");
mkdirSync(outDir, { recursive: true });

function gradient(from, to, diagonal = true) {
  return (x, y, width, height) => {
    const t = diagonal
      ? (x / width) * 0.6 + (y / height) * 0.4
      : y / height;
    return [
      clamp(from[0] + (to[0] - from[0]) * t),
      clamp(from[1] + (to[1] - from[1]) * t),
      clamp(from[2] + (to[2] - from[2]) * t),
    ];
  };
}

const specs = [
  ["share-default.png", 720, 560, gradient([43, 109, 229], [16, 44, 110]), [0.5, 0.5]],
  ["resource-1.png", 800, 800, gradient([255, 138, 76], [214, 48, 49])],
  ["resource-2.png", 800, 800, gradient([78, 205, 196], [22, 160, 133])],
  ["resource-3.png", 800, 800, gradient([127, 140, 255], [51, 64, 191])],
  ["resource-4.png", 800, 800, gradient([255, 209, 102], [240, 147, 43])],
  ["resource-5.png", 800, 800, gradient([162, 155, 254], [108, 92, 231])],
  ["resource-6.png", 800, 800, gradient([255, 159, 243], [116, 185, 255])],
];

for (const [name, w, h, paint] of specs) {
  writeFileSync(resolve(outDir, name), png(w, h, paint));
  console.log("wrote", name);
}
