// Generates crisp BarForge Studio multi-size icon.ico and 64x64 RGBA icon for tao window
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const OUT_DIR = path.join(__dirname, 'assets');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Draw BarForge icon at any size (size x size RGBA buffer)
function renderIcon(size) {
  const buf = Buffer.alloc(size * size * 4);
  const s = size;

  function setPx(x, y, r, g, b, a) {
    if (x < 0 || y < 0 || x >= s || y >= s) return;
    const i = (y * s + x) * 4;
    const alpha = a / 255;
    const inv = 1 - alpha;
    buf[i] = Math.round(r * alpha + buf[i] * inv);
    buf[i + 1] = Math.round(g * alpha + buf[i + 1] * inv);
    buf[i + 2] = Math.round(b * alpha + buf[i + 2] * inv);
    buf[i + 3] = Math.min(255, Math.round(a + buf[i + 3] * inv));
  }

  // Signed distance for rounded rectangle centered at (cx, cy) with half-extents (hx, hy) and radius r
  function sdRoundRect(px, py, cx, cy, hx, hy, r) {
    const qx = Math.abs(px - cx) - (hx - r);
    const qy = Math.abs(py - cy) - (hy - r);
    const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
    const inn = Math.min(Math.max(qx, qy), 0);
    return out + inn - r;
  }

  // Bar specs inside the mint badge (matching .logo 4 equalizer bars)
  const bars = [
    { x: 0.30, h: 0.22 },
    { x: 0.433, h: 0.44 },
    { x: 0.567, h: 0.29 },
    { x: 0.70, h: 0.50 },
  ];

  // Supersample 3x3 for smooth anti-aliasing
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      let rr = 0, gg = 0, bb = 0, aa = 0;
      for (let sy = 0; sy < 3; sy++) {
        for (let sx = 0; sx < 3; sx++) {
          const u = (x + (sx + 0.5) / 3) / s;
          const v = (y + (sy + 0.5) / 3) / s;

          // Outer dark studio rounded square (#17201e)
          const dOuter = sdRoundRect(u, v, 0.5, 0.5, 0.46, 0.46, 0.20);
          if (dOuter <= 0) {
            let pr = 23, pg = 32, pb = 30, pa = 255;

            // Subtle inner mint border glow
            if (dOuter > -0.032) {
              pr = 52; pg = 74; pb = 67;
            }

            // Inner skewed mint pill (#b6e6ca)
            const su = u + (v - 0.5) * 0.14; // slight -8deg italic skew matching CSS logo!
            const dBadge = sdRoundRect(su, v, 0.5, 0.5, 0.34, 0.31, 0.11);
            if (dBadge <= 0) {
              pr = 182; pg = 230; pb = 202; // --mint #b6e6ca

              // 4 equalizer bars in #17201e
              for (const bar of bars) {
                const dBar = sdRoundRect(su, v, bar.x, 0.5, 0.042, bar.h * 0.5, 0.025);
                if (dBar <= 0) {
                  pr = 23; pg = 32; pb = 30;
                  break;
                }
              }
            }

            rr += pr; gg += pg; bb += pb; aa += pa;
          }
        }
      }
      const n = 9;
      const alpha = aa / n;
      if (alpha > 0.5) {
        const i = (y * s + x) * 4;
        buf[i] = Math.round(rr / (aa / 255));
        buf[i + 1] = Math.round(gg / (aa / 255));
        buf[i + 2] = Math.round(bb / (aa / 255));
        buf[i + 3] = Math.round(alpha);
      }
    }
  }
  return buf;
}

// Minimal PNG encoder (RGBA 8-bit)
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0; // filter None
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function buildIco(sizes) {
  const images = sizes.map(sz => {
    const rgba = renderIcon(sz);
    return { sz, png: encodePng(sz, sz, rgba), rgba };
  });

  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type = ICO
  header.writeUInt16LE(images.length, 4);

  let offset = 6 + images.length * 16;
  const entries = images.map(({ sz, png }) => {
    const e = Buffer.alloc(16);
    e[0] = sz === 256 ? 0 : sz;
    e[1] = sz === 256 ? 0 : sz;
    e[2] = 0; // color palette
    e[3] = 0; // reserved
    e.writeUInt16LE(1, 4); // color planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(png.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += png.length;
    return e;
  });

  return {
    ico: Buffer.concat([header, ...entries, ...images.map(x => x.png)]),
    rgba64: renderIcon(64),
  };
}

const { ico, rgba64 } = buildIco([16, 32, 48, 256]);
fs.writeFileSync(path.join(OUT_DIR, 'icon.ico'), ico);
fs.writeFileSync(path.join(OUT_DIR, 'icon64.rgba'), rgba64);
console.log(`Generated icon.ico (${ico.length} bytes) and icon64.rgba (${rgba64.length} bytes)`);
