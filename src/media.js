export const parseEncryptedImage = (value) => {
  if (typeof value !== "string") return null;
  try {
    const payload = JSON.parse(value);
    if (
      payload &&
      payload.e2ee === true &&
      payload.kind === "image" &&
      typeof payload.iv === "string" &&
      (typeof payload.ciphertext === "string" ||
        typeof payload.filename === "string") &&
      ["image/jpeg", "image/png", "image/webp"].includes(payload.type)
    ) {
      return payload;
    }
  } catch (error) {
    return null;
  }
  return null;
};

export const isImage = (url) => {
  if (typeof url !== "string") return false;
  if (parseEncryptedImage(url)) return true;
  return /\.(jpeg|jpg|gif|png|webp)(?:[?#].*)?$/i.test(url);
};

export const isVideo = (url) => {
  if (typeof url !== "string") return false;
  return /\.(mp4|ogg|mov|mkv|avi)(?:[?#].*)?$/i.test(url);
};
