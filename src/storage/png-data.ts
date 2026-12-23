// Decode the PNG zlib stream in bounded chunks. The original bytes remain untouched in R2.
export async function validPngData(bytes: Uint8Array, width: number, height: number) {
  const bits = bytes[24]!;
  const color = bytes[25]!;
  const channels = [1, 0, 3, 1, 2, 0, 4][color] ?? 0;
  if (!channels || ![1, 2, 4, 8, 16].includes(bits) || (color === 3 && bits === 16) ||
      ((color === 2 || color === 4 || color === 6) && bits < 8) ||
      bytes[26] !== 0 || bytes[27] !== 0 || ![0, 1].includes(bytes[28]!)) return false;
  const grid = bytes[28] === 0 ? [[0, 0, 1, 1]] :
    [[0, 0, 8, 8], [4, 0, 8, 8], [0, 4, 4, 8], [2, 0, 4, 4], [0, 2, 2, 4], [1, 0, 2, 2], [0, 1, 1, 2]];
  const starts: number[] = [];
  let total = 0;
  for (const [x, y, dx, dy] of grid as [number, number, number, number][]) {
    const w = Math.ceil((width - x) / dx);
    const h = Math.ceil((height - y) / dy);
    if (w <= 0 || h <= 0) continue;
    const stride = 1 + Math.ceil(w * bits * channels / 8);
    for (let row = 0; row < h; row++) {
      starts.push(total);
      total += stride;
    }
  }
  if (!total || total > 96 * 1024 * 1024) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let foundPalette = false;
  for (let at = 8; at + 12 <= bytes.length;) {
    const length = view.getUint32(at);
    const kind = String.fromCharCode(...bytes.subarray(at + 4, at + 8));
    if (kind === 'PLTE' && length > 0 && length <= 768 && length % 3 === 0) foundPalette = true;
    if (kind === 'IDAT' && length) chunks.push(bytes.slice(at + 8, at + 8 + length));
    at += length + 12;
  }
  if (color === 3 && !foundPalette) return false;
  const reader = new Blob(chunks).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  try {
    let offset = 0;
    let row = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return offset === total;
      const next = offset + value.byteLength;
      if (next > total) return false;
      while (row < starts.length && starts[row]! < next) {
        if (value[starts[row]! - offset]! > 4) return false;
        row++;
      }
      offset = next;
    }
  } catch { return false; }
  finally { await reader.cancel().catch(() => undefined); }
}
