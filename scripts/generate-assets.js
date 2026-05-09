const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const assetsDir = path.join(__dirname, '..', 'assets');
fs.mkdirSync(assetsDir, { recursive: true });

writePng(path.join(assetsDir, 'icon.png'), 1024, 1024, (x, y) => {
  const cx = 512;
  const cy = 512;
  const dx = x - cx;
  const dy = y - cy;
  const distance = Math.sqrt(dx * dx + dy * dy);
  const base = distance < 470 ? [18, 23, 31, 255] : [245, 247, 250, 255];

  if (distance < 390) {
    base[0] = 28;
    base[1] = 35;
    base[2] = 46;
  }

  const bars = [
    { x: 285, y: 560, w: 92, h: 185, color: [48, 117, 207, 255] },
    { x: 430, y: 425, w: 92, h: 320, color: [105, 164, 61, 255] },
    { x: 575, y: 300, w: 92, h: 445, color: [220, 61, 42, 255] },
  ];

  for (const bar of bars) {
    if (insideRoundRect(x, y, bar.x, bar.y, bar.w, bar.h, 28)) {
      return bar.color;
    }
  }

  if (insideRoundRect(x, y, 275, 760, 400, 34, 17)) {
    return [232, 238, 245, 255];
  }

  if (distance > 455 && distance < 470) {
    return [214, 222, 232, 255];
  }

  return base;
});

writePng(path.join(assetsDir, 'adaptive-icon.png'), 1024, 1024, (x, y) => {
  if (insideRoundRect(x, y, 252, 252, 520, 520, 120)) {
    const stripe = Math.floor((x + y) / 80) % 2;
    return stripe === 0 ? [24, 33, 43, 255] : [31, 43, 56, 255];
  }

  return [245, 247, 250, 255];
});

writePng(path.join(assetsDir, 'splash.png'), 1242, 2436, (x, y) => {
  const bg = [247, 247, 244, 255];
  const cx = 621;
  const cy = 1050;
  const scale = 1.3;
  const localX = (x - cx) / scale + 512;
  const localY = (y - cy) / scale + 512;

  if (localX >= 0 && localX < 1024 && localY >= 0 && localY < 1024) {
    const pixel = iconPixel(localX, localY);
    if (pixel[3] === 255 && !(pixel[0] === 245 && pixel[1] === 247 && pixel[2] === 250)) {
      return pixel;
    }
  }

  return bg;
});

console.log('Generated assets/icon.png, assets/adaptive-icon.png, assets/splash.png');

function iconPixel(x, y) {
  const cx = 512;
  const cy = 512;
  const dx = x - cx;
  const dy = y - cy;
  const distance = Math.sqrt(dx * dx + dy * dy);
  const base = distance < 470 ? [18, 23, 31, 255] : [245, 247, 250, 255];

  if (distance < 390) {
    base[0] = 28;
    base[1] = 35;
    base[2] = 46;
  }

  const bars = [
    { x: 285, y: 560, w: 92, h: 185, color: [48, 117, 207, 255] },
    { x: 430, y: 425, w: 92, h: 320, color: [105, 164, 61, 255] },
    { x: 575, y: 300, w: 92, h: 445, color: [220, 61, 42, 255] },
  ];

  for (const bar of bars) {
    if (insideRoundRect(x, y, bar.x, bar.y, bar.w, bar.h, 28)) {
      return bar.color;
    }
  }

  if (insideRoundRect(x, y, 275, 760, 400, 34, 17)) {
    return [232, 238, 245, 255];
  }

  if (distance > 455 && distance < 470) {
    return [214, 222, 232, 255];
  }

  return base;
}

function writePng(filename, width, height, pixelAt) {
  const raw = Buffer.alloc((width * 4 + 1) * height);

  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;

    for (let x = 0; x < width; x += 1) {
      const [r, g, b, a] = pixelAt(x, y);
      const idx = rowStart + 1 + x * 4;
      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = a;
    }
  }

  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr(width, height)),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);

  fs.writeFileSync(filename, png);
}

function ihdr(width, height) {
  const data = Buffer.alloc(13);
  data.writeUInt32BE(width, 0);
  data.writeUInt32BE(height, 4);
  data[8] = 8;
  data[9] = 6;
  data[10] = 0;
  data[11] = 0;
  data[12] = 0;
  return data;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function crc32(buffer) {
  let crc = 0xffffffff;

  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }

  return (crc ^ 0xffffffff) >>> 0;
}

function insideRoundRect(px, py, x, y, width, height, radius) {
  const rx = Math.max(x + radius, Math.min(px, x + width - radius));
  const ry = Math.max(y + radius, Math.min(py, y + height - radius));
  const dx = px - rx;
  const dy = py - ry;
  return dx * dx + dy * dy <= radius * radius;
}
