type Dimensions = { width: number; height: number };

const crcTable = Array.from({ length: 256 }, (_, initial) => {
  let crc = initial;
  for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  return crc;
});

export function imageDimensions(bytes: Uint8Array, mime: string): Dimensions | null {
  if (bytes.length < 12) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = (offset: number) => String.fromCharCode(...bytes.subarray(offset, offset + 4));
  if (mime === 'image/png') {
    if (!bytes.subarray(0, 8).every((b, i) => b === [137, 80, 78, 71, 13, 10, 26, 10][i])) return null;
    let image: Dimensions | null = null;
    let data = false;
    for (let offset = 8; offset + 12 <= bytes.length;) {
      const length = view.getUint32(offset);
      const end = offset + 12 + length;
      if (end > bytes.length) return null;
      let crc = 0xffffffff;
      for (let i = offset + 4; i < end - 4; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]!) & 255]!;
      if (((crc ^ 0xffffffff) >>> 0) !== view.getUint32(end - 4)) return null;
      const type = tag(offset + 4);
      if (offset === 8) {
        if (type !== 'IHDR' || length !== 13) return null;
        image = { width: view.getUint32(offset + 8), height: view.getUint32(offset + 12) };
      } else if (type === 'IHDR' || ['acTL', 'fcTL', 'fdAT'].includes(type)) return null;
      if (type === 'IDAT' && length) data = true;
      if (type === 'IEND') return length === 0 && data && end === bytes.length ? image : null;
      offset = end;
    }
  }
  if (mime === 'image/webp') {
    if (tag(0) !== 'RIFF' || tag(8) !== 'WEBP' || view.getUint32(4, true) + 8 !== bytes.length) return null;
    let image: Dimensions | null = null;
    let end = 12;
    while (end + 8 <= bytes.length) {
      const type = tag(end);
      const length = view.getUint32(end + 4, true);
      const offset = end + 8;
      end = offset + length + (length % 2);
      if (end > bytes.length || ['ANIM', 'ANMF'].includes(type)) return null;
      if (type === 'VP8X' && (length !== 10 || (bytes[offset]! & 2))) return null;
      if (type === 'VP8 ') {
        if (image || length <= 10 || ![157, 1, 42].every((b, i) => bytes[offset + 3 + i] === b)) return null;
        image = { width: view.getUint16(offset + 6, true) & 0x3fff, height: view.getUint16(offset + 8, true) & 0x3fff };
      }
      if (type === 'VP8L') {
        if (image || length <= 5 || bytes[offset] !== 47) return null;
        const header = view.getUint32(offset + 1, true);
        if (header >>> 29) return null;
        image = { width: 1 + (header & 0x3fff), height: 1 + ((header >>> 14) & 0x3fff) };
      }
    }
    return end === bytes.length ? image : null;
  }
  if (mime === 'image/jpeg') {
    if (view.getUint16(0) !== 0xffd8) return null;
    let image: Dimensions | null = null;
    let scan = false;
    let hasScan = false;
    for (let offset = 2; offset + 1 < bytes.length;) {
      if (scan && bytes[offset] !== 255) { offset++; continue; }
      if (bytes[offset++] !== 255) return null;
      while (bytes[offset] === 255) offset++;
      const marker = bytes[offset++];
      if (scan && (marker === 0 || (marker! >= 0xd0 && marker! <= 0xd7))) continue;
      if (marker === 0xd9) return hasScan && offset === bytes.length ? image : null;
      if (offset + 2 > bytes.length) return null;
      const length = view.getUint16(offset);
      if (length < 2 || offset + length > bytes.length) return null;
      if ([0xc0, 0xc1, 0xc2].includes(marker!)) {
        if (image || length < 11) return null;
        image = { width: view.getUint16(offset + 5), height: view.getUint16(offset + 3) };
      }
      scan = marker === 0xda;
      if (scan) {
        if (!image || length < 6) return null;
        hasScan = true;
      }
      offset += length;
    }
  }
  return null;
}

export function supportedDimensions(image: Dimensions | null): image is Dimensions {
  return !!image && image.width > 0 && image.height > 0 && image.width <= 8192 &&
    image.height <= 8192 && image.width * image.height <= 24_000_000;
}
