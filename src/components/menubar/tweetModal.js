import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { toast } from "react-toastify";
import { SET_UPDATE } from "../../redux/actions";
import { Flex, Button } from "../styles/modal"; // adjust import if needed
import UploadButton from "../uploadButton";
import { ensureKeyAvailable, encryptText } from "../../utils/crypto";

const URL = process.env.REACT_APP_SERVER_URL;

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
  const [isTweetDisabled, setIsTweetDisabled] = useState(!initText);
  const [preview, setPreview] = useState(
    initMedia
      ? { image: initMedia.type === "image" ? initMedia.url : "", video: initMedia.type === "video" ? initMedia.url : "", media: null }
      : { image: "", video: "", media: null }
  );

  const user = useSelector((state) => state.profile.user);
  const theme = useSelector((state) => state.theme);
  const dispatch = useDispatch();

  useEffect(() => {
    setText(initText);
    setIsTweetDisabled(!initText);
  }, [initText]);
  const handleSubmit = async () => {
    setIsTweetDisabled(true);

    // build JSON payload
    const data = {
      userId: user.id,
      text,
    };

    if (action === "edit" && tweetId) {
      data.tweetId = tweetId;
    }

    try {
      // Encrypt text before sending if non-empty
      if (data.text) {
        try {
          const key = await ensureKeyAvailable(user.id);
          const enc = await encryptText(data.text, key);
          data.text = JSON.stringify({ e2ee: true, iv: enc.iv, ciphertext: enc.ciphertext });
        } catch (e) {
          setIsTweetDisabled(false);
          toast('Encryption failed or cancelled');
          return;
        }
      }

      if (action === "add") {
        await axios.post(`${URL}/tweet/add-tweet`, data, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        toast("Your tweet was sent");
      } else if (action === "edit" && tweetId) {
        await axios.put(`${URL}/tweet/edit`, data, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        toast("Your tweet was updated");
      }

      setIsTweetDisabled(false);
      setText("");
      setPreview({ image: "", video: "", media: null });
      dispatch({ type: SET_UPDATE });
      handleClose && handleClose();
    } catch (err) {
      setIsTweetDisabled(false);
      toast(err.response?.data?.errors || "Something went wrong");
    }
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    const isImage = file.type.includes("image");

    reader.onloadend = () => {
      isImage
        ? setPreview({ image: reader.result, video: "", media: file })
        : setPreview({ image: "", video: reader.result, media: file });
    };

    reader.readAsDataURL(file);
  };

  return (
    <React.Fragment>
      <Flex bg={theme.bg} color={theme.color}>
        <div>
          <img
            src={user.avatar}
            width="49px"
            height="49px"
            style={{ borderRadius: "50%" }}
          />
        </div>
        <div style={{ width: "100%" }}>
          <textarea
            rows={rows || 5}
            placeholder="What's happening?"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              e.target.value
                ? setIsTweetDisabled(false)
                : setIsTweetDisabled(true);
            }}
          ></textarea>

          <div style={{ marginBottom: "10px" }}>
            {preview.image && <img src={preview.image} style={{ width: "100%" }} />}
            {preview.video && (
              <video src={preview.video} style={{ width: "100%" }} controls />
            )}
          </div>

          <Flex style={{ alignItems: "center", justifyContent: "flex-end" }}>
            <div>
              <label htmlFor="photo">
                <UploadButton />
              </label>
              <input
                type="file"
                id="photo"
                name="photo"
                accept="image/*,video/*"
                onChange={handlePhoto}
                style={{ display: "none" }}
              />
            </div>
            <div>
              <Button
                onClick={handleSubmit}
                disabled={isTweetDisabled}
                defaultBg={theme.defaultBg}
                darkBg={theme.darkBg}
              >
                {submitText || (action === "edit" ? "Update" : "Tweet")}
              </Button>
            </div>
          </Flex>
        </div>
      </Flex>
    </React.Fragment>
  );
};

export default TweetModal;
