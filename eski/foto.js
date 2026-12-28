const PHOTO_READ_ERROR = "Fotoğraf okunamadı";

async function decode(file) {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch (e) {
      // fall through to <img> decoding
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await new Promise((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(PHOTO_READ_ERROR));
    });
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) {
      throw new Error(PHOTO_READ_ERROR);
    }
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error(PHOTO_READ_ERROR);
    }
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return { source: canvas, width: w, height: h, release: () => {} };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function normalizeDecoded(decoded, file) {
  if (decoded && decoded.source) {
    return decoded;
  }
  const bitmap = decoded;
  const width = bitmap.width;
  const height = bitmap.height;
  if (!width || !height) {
    if (typeof bitmap.close === "function") {
      bitmap.close();
    }
    throw new Error(PHOTO_READ_ERROR);
  }
  return {
    source: bitmap,
    width,
    height,
    release: () => {
      if (typeof bitmap.close === "function") {
        bitmap.close();
      }
    },
  };
}

function renderCanvas(decoded, width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error(PHOTO_READ_ERROR);
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(decoded.source, 0, 0, width, height);
  return canvas;
}

export async function shrink(file, { maxSide = 1280, maxChars = 150000 } = {}) {
  if (!file) {
    throw new Error(PHOTO_READ_ERROR);
  }

  let decoded;
  try {
    decoded = normalizeDecoded(await decode(file), file);
  } catch (err) {
    throw new Error(PHOTO_READ_ERROR);
  }

  try {
    const longest = Math.max(decoded.width, decoded.height);
    let scale = longest > maxSide ? maxSide / longest : 1;
    let width = Math.max(1, Math.round(decoded.width * scale));
    let height = Math.max(1, Math.round(decoded.height * scale));

    for (;;) {
      const canvas = renderCanvas(decoded, width, height);
      let dataUrl = canvas.toDataURL("image/jpeg", 0.82);

      for (let quality = 0.82; dataUrl.length > maxChars && quality > 0.4; ) {
        quality = Math.max(0.4, quality - 0.1);
        dataUrl = canvas.toDataURL("image/jpeg", quality);
      }

      if (dataUrl.length <= maxChars) {
        return { dataUrl, width, height };
      }

      const nextWidth = Math.max(1, Math.round(width * 0.8));
      const nextHeight = Math.max(1, Math.round(height * 0.8));

      width = nextWidth;
      height = nextHeight;

      if (width <= 1 && height <= 1) {
        const smallest = renderCanvas(decoded, 1, 1);
        const tiny = smallest.toDataURL("image/jpeg", 0.4);
        if (tiny.length <= maxChars) {
          return { dataUrl: tiny, width: 1, height: 1 };
        }
        throw new Error("Fotoğraf çok büyük");
      }
    }
  } finally {
    if (decoded && typeof decoded.release === "function") {
      decoded.release();
    }
  }
}

export function split(base64, size = 60000) {
  const step = Math.max(1, Math.floor(size));
  const parts = [];
  if (typeof base64 !== "string" || base64.length === 0) {
    return parts;
  }
  for (let i = 0; i < base64.length; i += step) {
    parts.push(base64.slice(i, i + step));
  }
  return parts;
}

export const join = (parts) => parts.join("");
