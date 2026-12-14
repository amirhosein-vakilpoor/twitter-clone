import React, { useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { toast } from "react-toastify";
import { SET_UPDATE } from "../../redux/actions";
import { Flex, Button } from "../styles/modal";
import UploadButton from "../uploadButton";
import EncryptedImage from "../tweet/encryptedImage";
import {
  encryptBytes,
  encryptText,
  ensureKeyAvailable,
} from "../../utils/crypto";
import { compressImage } from "../../utils/imageCompression";

const URL = process.env.REACT_APP_SERVER_URL;

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not preview this image."));
    reader.readAsDataURL(file);
  });

const TweetModal = (props) => {
  const {
    handleClose,
    rows,
    initText = "",
    initMedia = null,
    action = "add",
    tweetId,
    submitText,
  } = props;

  const [text, setText] = useState(initText);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const isMounted = useRef(true);
  const [preview, setPreview] = useState(
    initMedia
      ? {
          image: initMedia.type === "image" ? initMedia.url : "",
          video: initMedia.type === "video" ? initMedia.url : "",
          media: null,
        }
      : { image: "", video: "", media: null }
  );

  const user = useSelector((state) => state.profile.user);
  const theme = useSelector((state) => state.theme);
  const dispatch = useDispatch();
  const hasMedia = Boolean(preview.media || preview.image || preview.video);
  const submitDisabled =
    isSubmitting ||
    isProcessingImage ||
    (!text.trim() && !hasMedia);

  useEffect(() => {
    setText(initText);
  }, [initText]);

  useEffect(
    () => () => {
      isMounted.current = false;
    },
    []
  );

  const handleSubmit = async () => {
    if (submitDisabled) return;

    setIsSubmitting(true);
    setUploadStatus("در حال آماده‌سازی پست...");

    let completed = false;
    try {
      const formData = new FormData();
      formData.append("userId", user.id);
      formData.append("text", "");
      if (action === "edit" && tweetId) formData.append("tweetId", tweetId);

      const needsEncryption = Boolean(text.trim() || preview.media);
      const key = needsEncryption
        ? await ensureKeyAvailable(user.id)
        : null;
      if (text.trim() || preview.media) {
        setUploadStatus("در حال رمزگذاری متن...");
        const encryptedText = await encryptText(text, key);
        formData.set(
          "text",
          JSON.stringify({
            e2ee: true,
            iv: encryptedText.iv,
            ciphertext: encryptedText.ciphertext,
          })
        );
      }

      if (preview.media) {
        setUploadStatus("در حال رمزگذاری تصویر...");
        const encryptedImage = await encryptBytes(
          await preview.media.arrayBuffer(),
          key
        );
        formData.append(
          "media",
          new Blob([encryptedImage.ciphertext], {
            type: "application/octet-stream",
          }),
          "encrypted-image.bin"
        );
        formData.append("mediaEncrypted", "true");
        formData.append("mediaIv", encryptedImage.iv);
        formData.append("mediaType", preview.media.type);
      }

      setUploadStatus("در حال بارگذاری...");
      const requestOptions = {
        headers: { Authorization: `Bearer ${user.token}` },
        onUploadProgress: (event) => {
          if (isMounted.current && event.total) {
            const percent = Math.round((event.loaded * 100) / event.total);
            setUploadStatus(`در حال بارگذاری... ${percent}٪`);
          }
        },
      };

      if (action === "add") {
        await axios.post(`${URL}/tweet/add-tweet`, formData, requestOptions);
        toast("پست ارسال شد.");
      } else if (action === "edit" && tweetId) {
        await axios.put(`${URL}/tweet/edit`, formData, requestOptions);
        toast("پست به‌روزرسانی شد.");
      }

      completed = true;
      dispatch({ type: SET_UPDATE });
      if (isMounted.current) {
        setText("");
        setPreview({ image: "", video: "", media: null });
        setUploadStatus("");
        setIsSubmitting(false);
        handleClose && handleClose();
      }
    } catch (error) {
      const responseData = error.response && error.response.data;
      const validationErrors =
        responseData && Array.isArray(responseData.errors)
          ? responseData.errors.map((item) => item.message).join(" ")
          : responseData && responseData.errors;
      const message =
        (responseData && responseData.error) ||
        validationErrors ||
        error.message ||
        "Something went wrong.";
      if (isMounted.current) {
        setUploadStatus("ارسال پست ناموفق بود. لطفاً دوباره تلاش کنید.");
      }
      toast(typeof message === "string" ? message : "Something went wrong.");
    } finally {
      if (!completed && isMounted.current) setIsSubmitting(false);
    }
  };

  const handlePhoto = async (event) => {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file) return;

    setIsProcessingImage(true);
    setUploadStatus("در حال فشرده‌سازی تصویر...");
    try {
      const compressedImage = await compressImage(file);
      const imagePreview = await readAsDataUrl(compressedImage);
      if (!isMounted.current) return;
      setPreview({ image: imagePreview, video: "", media: compressedImage });
      setUploadStatus("تصویر فشرده شد و برای رمزگذاری آماده است.");
    } catch (error) {
      if (isMounted.current) {
        const message = error.message || "فشرده‌سازی تصویر انجام نشد.";
        setUploadStatus(message);
        toast(message);
      }
    } finally {
      if (isMounted.current) setIsProcessingImage(false);
    }
  };

  return (
    <Flex bg={theme.bg} color={theme.color}>
      <div>
        <img
          src={user.avatar}
          width="49px"
          height="49px"
          style={{ borderRadius: "50%" }}
          alt=""
        />
      </div>
      <div style={{ width: "100%" }}>
        <textarea
          rows={rows || 5}
          placeholder="What's happening?"
          value={text}
          onChange={(event) => setText(event.target.value)}
          disabled={isSubmitting}
        />

        <div style={{ marginBottom: "10px" }}>
          {preview.image && (
            <EncryptedImage
              media={preview.image}
              userId={user.id}
              style={{ width: "100%" }}
            />
          )}
          {preview.video && (
            <video src={preview.video} style={{ width: "100%" }} controls />
          )}
          {preview.media && (
            <button
              type="button"
              onClick={() => {
                setPreview({ image: "", video: "", media: null });
                setUploadStatus("");
              }}
              disabled={isSubmitting || isProcessingImage}
            >
              حذف تصویر
            </button>
          )}
        </div>

        {uploadStatus && (
          <p
            role="status"
            aria-live="polite"
            dir="rtl"
            style={{ color: theme.color, margin: "8px 0" }}
          >
            {uploadStatus}
          </p>
        )}

        <Flex style={{ alignItems: "center", justifyContent: "flex-end" }}>
          <div>
            <label htmlFor="photo" aria-label="Upload an image">
              <UploadButton />
            </label>
            <input
              type="file"
              id="photo"
              name="photo"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhoto}
              disabled={isSubmitting || isProcessingImage}
              aria-label="Upload an image"
              style={{
                position: "absolute",
                width: "1px",
                height: "1px",
                padding: 0,
                margin: "-1px",
                overflow: "hidden",
                clip: "rect(0, 0, 0, 0)",
                whiteSpace: "nowrap",
                border: 0,
              }}
            />
          </div>
          <div>
            <Button
              onClick={handleSubmit}
              disabled={submitDisabled}
              defaultBg={theme.defaultBg}
              darkBg={theme.darkBg}
              dir="rtl"
            >
              {isProcessingImage
                ? uploadStatus || "Compressing image..."
                : isSubmitting
                ? uploadStatus || "Sending..."
                : submitText || (action === "edit" ? "Update" : "Tweet")}
            </Button>
          </div>
        </Flex>
      </div>
    </Flex>
  );
};

export default TweetModal;
