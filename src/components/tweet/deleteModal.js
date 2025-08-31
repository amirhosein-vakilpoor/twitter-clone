import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { toast } from "react-toastify";
import { SET_UPDATE } from "../../redux/actions";

const URL = process.env.REACT_APP_SERVER_URL;

const DeleteModal = (props) => {
  const user = useSelector((state) => state.profile.user);
  const myId = user.id;
  const token = user.token;
  const [deleteDisabled, setDeleteDisabled] = useState(false);
  const dispatch = useDispatch();

  const { handleClose, tweetId } = props;
  // const deleteTweet = (idx) => {
  //   setTweets([
  //     ...tweets.slice(0, idx),
  //     ...tweets.slice(idx + 1),
  //   ]);
  // };
  const handleDelete = async (e) => {
    try {
      setDeleteDisabled(true);
      await axios.delete(
        `${URL}/tweet/remove`,
        {
          data: {
            userId: myId,
            tweetId: tweetId,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      // deleteTweet(tweetId)
      setDeleteDisabled(false);
      dispatch({ type: SET_UPDATE });
      toast("Tweet deleted");
      handleClose();
    } catch (err) {
      setDeleteDisabled(false);
      toast(err);
    }
  };

  return (
    <>
      <span>آیا واقعا می خوای حذفش کنی ؟</span>
      <br />
      <button
        disabled={deleteDisabled}
        onClick={async () => {
          await handleDelete();
        }}
        style={{ float: 'left' }}
      >بلی</button>
    </>
  );
};

export default DeleteModal;
