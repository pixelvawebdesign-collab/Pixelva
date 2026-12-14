export function removeNearWhiteBackground(image: HTMLImageElement): string | null {
  if (!image.complete || !image.naturalWidth || !image.naturalHeight) return null;

  const maxDimension = 1500;
  const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;

  try {
    context.drawImage(image, 0, 0, width, height);
    const frame = context.getImageData(0, 0, width, height);
    const pixels = frame.data;
    const cornerPoints = [
      0,
      (width - 1) * 4,
      (height - 1) * width * 4,
      (height * width - 1) * 4,
    ];
    const corners = cornerPoints.map((offset) => ({
      r: pixels[offset], g: pixels[offset + 1], b: pixels[offset + 2], a: pixels[offset + 3],
    }));
    const transparentCorners = corners.filter((p) => p.a < 245).length;
    if (transparentCorners >= 3) return image.currentSrc || null;
    if (transparentCorners > 0) return null;
    const background = {
      r: corners.reduce((sum, p) => sum + p.r, 0) / corners.length,
      g: corners.reduce((sum, p) => sum + p.g, 0) / corners.length,
      b: corners.reduce((sum, p) => sum + p.b, 0) / corners.length,
    };
    if (Math.min(background.r, background.g, background.b) < 218 ||
        Math.max(background.r, background.g, background.b) - Math.min(background.r, background.g, background.b) > 30) return null;

    const total = width * height;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;
    const isBackground = (pixelIndex: number) => {
      const offset = pixelIndex * 4;
      const r = pixels[offset], g = pixels[offset + 1], b = pixels[offset + 2];
      if (Math.min(r, g, b) < 195) return false;
      const dr = r - background.r, dg = g - background.g, db = b - background.b;
      return Math.sqrt(dr * dr + dg * dg + db * db) < 62;
    };
    const enqueue = (index: number) => {
      if (index < 0 || index >= total || visited[index] || !isBackground(index)) return;
      visited[index] = 1;
      queue[tail++] = index;
    };
    for (let x = 0; x < width; x++) {
      enqueue(x);
      enqueue((height - 1) * width + x);
    }
    for (let y = 0; y < height; y++) {
      enqueue(y * width);
      enqueue(y * width + width - 1);
    }
    while (head < tail) {
      const index = queue[head++];
      const x = index % width;
      if (x > 0) enqueue(index - 1);
      if (x < width - 1) enqueue(index + 1);
      if (index >= width) enqueue(index - width);
      if (index < total - width) enqueue(index + width);
    }

    if (tail < total * 0.015) return null;
    for (let index = 0; index < total; index++) {
      if (!visited[index]) continue;
      const offset = index * 4;
      const r = pixels[offset], g = pixels[offset + 1], b = pixels[offset + 2];
      const dr = r - background.r, dg = g - background.g, db = b - background.b;
      const distance = Math.sqrt(dr * dr + dg * dg + db * db);
      const alpha = Math.max(0, Math.min(255, Math.round((distance - 10) * 255 / 48)));
      pixels[offset + 3] = Math.min(pixels[offset + 3], alpha);
    }
    context.putImageData(frame, 0, 0);
    return canvas.toDataURL("image/png");
  } catch {
    // Cross-origin hosts without CORS permission fall back to their original image.
    return null;
  }
}

export function getProductImageProxyUrl(source: string): string {
  if (!source || source.startsWith("/") || source.startsWith("data:")) return source;
  return `/api/product-image?url=${encodeURIComponent(source)}`;
}
