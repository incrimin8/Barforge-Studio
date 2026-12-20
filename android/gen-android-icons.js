// Generates crisp BarForge Studio Android launcher icons, adaptive foreground, and 512x512 Play Store icon
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const RES_DIR = path.join(__dirname, 'app', 'src', 'main', 'res');

function sdRoundRect(px, py, cx, cy, hx, hy, r) {
  const qx = Math.abs(px - cx) - (hx - r);
  const qy = Math.abs(py - cy) - (hy - r);
  const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inn = Math.min(Math.max(qx, qy), 0);
  return out + inn - r;
}

const BARS = [
  { x: 0.30, h: 0.22 },
  { x: 0.433, h: 0.44 },
  { x: 0.567, h: 0.29 },
  { x: 0.70, h: 0.50 },
];

// Render BarForge Studio icon: mode = 'legacy' | 'round' | 'foreground' | 'playstore'
function renderIcon(size, mode) {
  const buf = Buffer.alloc(size * size * 4);
  const s = size;

  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      let rr = 0, gg = 0, bb = 0, aa = 0;
      for (let sy = 0; sy < 3; sy++) {
        for (let sx = 0; sx < 3; sx++) {
          const u = (x + (sx + 0.5) / 3) / s;
          const v = (y + (sy + 0.5) / 3) / s;

          if (mode === 'foreground') {
            // Adaptive icon safe zone is central 66/108 (~61%) diameter
            const fu = (u - 0.5) / 0.62 + 0.5;
            const fv = (v - 0.5) / 0.62 + 0.5;
            const su = fu + (fv - 0.5) * 0.14;
            const dBadge = sdRoundRect(su, fv, 0.5, 0.5, 0.34, 0.31, 0.11);
            if (dBadge <= 0) {
              let pr = 182, pg = 230, pb = 202;
              for (const bar of BARS) {
                if (sdRoundRect(su, fv, bar.x, 0.5, 0.042, bar.h * 0.5, 0.025) <= 0) {
                  pr = 23; pg = 32; pb = 30;
                  break;
                }
              }
              rr += pr; gg += pg; bb += pb; aa += 255;
            }
          } else {
            let inside = false;
            let border = false;
            if (mode === 'playstore') {
              inside = true;
              const dEdge = sdRoundRect(u, v, 0.5, 0.5, 0.50, 0.50, 0.0);
              border = dEdge > -0.025;
            } else if (mode === 'round') {
              const dist = Math.hypot(u - 0.5, v - 0.5);
              inside = dist <= 0.46;
              border = dist > 0.428;
            } else {
              const dOuter = sdRoundRect(u, v, 0.5, 0.5, 0.46, 0.46, 0.20);
              inside = dOuter <= 0;
              border = dOuter > -0.032;
            }

            if (inside) {
              let pr = 23, pg = 32, pb = 30;
              if (border) {
                pr = 52; pg = 74; pb = 67;
              }
              const su = u + (v - 0.5) * 0.14;
              const dBadge = sdRoundRect(su, v, 0.5, 0.5, 0.34, 0.31, 0.11);
              if (dBadge <= 0) {
                pr = 182; pg = 230; pb = 202;
                for (const bar of BARS) {
                  if (sdRoundRect(su, v, bar.x, 0.5, 0.042, bar.h * 0.5, 0.025) <= 0) {
                    pr = 23; pg = 32; pb = 30;
                    break;
                  }
                }
              }
              rr += pr; gg += pg; bb += pb; aa += 255;
            }
          }
        }
      }
      const alpha = aa / 9;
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
  ihdr[8] = 8;
  ihdr[9] = 6;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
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

function writePng(dest, size, mode) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const png = encodePng(size, size, renderIcon(size, mode));
  fs.writeFileSync(dest, png);
  console.log(`Generated ${path.relative(__dirname, dest)} (${size}x${size}, ${png.length} bytes)`);
}

// Legacy + round mipmap icons (remove template .webp icons to prevent duplicate resource errors)
const densities = [
  ['mipmap-mdpi', 48],
  ['mipmap-hdpi', 72],
  ['mipmap-xhdpi', 96],
  ['mipmap-xxhdpi', 144],
  ['mipmap-xxxhdpi', 192],
];

for (const [dir, sz] of densities) {
  const fullDir = path.join(RES_DIR, dir);
  for (const old of ['ic_launcher.webp', 'ic_launcher_round.webp']) {
    const oldPath = path.join(fullDir, old);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
  }
  writePng(path.join(fullDir, 'ic_launcher.png'), sz, 'legacy');
  writePng(path.join(fullDir, 'ic_launcher_round.png'), sz, 'round');
}

// Adaptive icon foreground (432x432 xxxhdpi) + clean solid background XML
const oldFgXml = path.join(RES_DIR, 'drawable', 'ic_launcher_foreground.xml');
if (fs.existsSync(oldFgXml)) fs.unlinkSync(oldFgXml);
writePng(path.join(RES_DIR, 'drawable-nodpi', 'ic_launcher_foreground.png'), 432, 'foreground');

// High-res 512x512 icon for Google Play Console upload
writePng(path.join(__dirname, 'play-store-icon-512.png'), 512, 'playstore');
