const MAX_INPUT_BYTES = 25 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 1800 * 1024;
const MAX_DIMENSION = 1600;
const INITIAL_QUALITY = 0.82;

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("فشرده‌سازی این تصویر ممکن نشد."));
      },
      type,
      quality
    );
  });
}

export async function compressImage(file) {
  if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("یک تصویر JPEG، PNG یا WebP انتخاب کنید.");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("تصویری کوچک‌تر از ۲۵ مگابایت انتخاب کنید.");
  }

  const bitmap = await createImageBitmap(file);
  try {
    let scale = Math.min(
      1,
      MAX_DIMENSION / Math.max(bitmap.width, bitmap.height)
    );
    let quality = INITIAL_QUALITY;

    for (let attempt = 0; attempt < 12; attempt += 1) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("فشرده‌سازی تصویر در دسترس نیست.");

      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      let compressed = await canvasToBlob(canvas, "image/webp", quality);

      if (compressed.type !== "image/webp") {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        compressed = await canvasToBlob(canvas, "image/jpeg", quality);
      }

      if (compressed.size <= MAX_OUTPUT_BYTES) return compressed;

      if (quality > 0.62) quality = Math.max(0.62, quality - 0.08);
      else {
        scale *= 0.85;
        quality = INITIAL_QUALITY;
      }
    }

    throw new Error("حجم تصویر برای بارگذاری به اندازه کافی کاهش نیافت.");
  } finally {
    bitmap.close();
  }
}
