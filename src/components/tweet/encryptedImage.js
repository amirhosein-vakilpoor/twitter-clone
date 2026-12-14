import React, { useEffect, useState } from "react";
import { decryptBytes, ensureKeyAvailable } from "../../utils/crypto";
import { parseEncryptedImage } from "../../media";

const API_URL = process.env.REACT_APP_SERVER_URL;
const standardImageStyle = {
  display: "block",
  width: "100%",
  aspectRatio: "16 / 9",
  maxHeight: "420px",
  objectFit: "contain",
  objectPosition: "center",
  borderRadius: "12px",
  backgroundColor: "rgba(15, 23, 42, 0.06)",
};

const EncryptedImage = ({ media, userId, alt = "Post image", style = {} }) => {
  const [src, setSrc] = useState(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    let cancelled = false;
    let objectUrl;
    const encryptedImage = parseEncryptedImage(media);

    setSrc(null);
    setStatus("");

    if (!encryptedImage) {
      setSrc(media);
      return undefined;
    }

    const decryptImage = async () => {
      setStatus("در حال رمزگشایی تصویر...");
      try {
        const key = await ensureKeyAvailable(userId);
        let ciphertext = encryptedImage.ciphertext;
        if (encryptedImage.filename) {
          const apiUrl = API_URL.replace(/\/$/, "");
          const response = await fetch(
            `${apiUrl}/tweet/media/${encodeURIComponent(encryptedImage.filename)}`
          );
          if (!response.ok) throw new Error("Could not load encrypted image.");
          ciphertext = await response.arrayBuffer();
        }
        const bytes = await decryptBytes(
          ciphertext,
          encryptedImage.iv,
          key
        );
        if (cancelled) return;
        objectUrl = URL.createObjectURL(
          new Blob([bytes], { type: encryptedImage.type })
        );
        if (!cancelled) setSrc(objectUrl);
      } catch (error) {
        if (!cancelled) setStatus("رمزگشایی تصویر ممکن نشد.");
      }
    };

    decryptImage();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [media, userId]);

  if (!src) return <span role="status" dir="rtl">{status}</span>;
  return (
    <img
      src={src}
      alt={alt}
      style={{ ...standardImageStyle, ...style }}
    />
  );
};

export default EncryptedImage;
