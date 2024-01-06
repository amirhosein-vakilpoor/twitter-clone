import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { ActivityBox, ActivityIcon } from "../styles/common";
import Icon from "../icon";
import { SET_UPDATE } from "../../redux/actions";

const URL = process.env.REACT_APP_SERVER_URL;

const Delete = (props) => {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const token = useSelector((state) => state.profile.user.token);
  const { tweet, myId, onClick, deleteTweet } = props;
  const deletePath = [
    "M 11.167969 1.691406 L 8.96875 1.691406 C 8.855469 0.742188 8.046875 0 7.066406 0 C 6.085938 0 5.277344 0.742188 5.167969 1.691406 L 2.964844 1.691406 C 2.078125 1.691406 1.351562 2.417969 1.351562 3.308594 L 1.351562 3.390625 C 1.351562 4.070312 1.777344 4.652344 2.371094 4.890625 L 2.371094 12.519531 C 2.371094 13.410156 3.097656 14.132812 3.988281 14.132812 L 10.144531 14.132812 C 11.035156 14.132812 11.761719 13.410156 11.761719 12.519531 L 11.761719 4.890625 C 12.359375 4.652344 12.78125 4.070312 12.78125 3.390625 L 12.78125 3.308594 C 12.78125 2.417969 12.058594 1.691406 11.167969 1.691406 Z M 7.066406 0.765625 C 7.625 0.765625 8.089844 1.164062 8.191406 1.691406 L 5.941406 1.691406 C 6.042969 1.164062 6.507812 0.765625 7.066406 0.765625 Z M 10.996094 12.519531 C 10.996094 12.988281 10.613281 13.367188 10.144531 13.367188 L 3.988281 13.367188 C 3.519531 13.367188 3.136719 12.988281 3.136719 12.519531 L 3.136719 5.003906 L 10.996094 5.003906 Z M 12.015625 3.390625 C 12.015625 3.859375 11.636719 4.238281 11.167969 4.238281 L 2.964844 4.238281 C 2.5 4.238281 2.117188 3.859375 2.117188 3.390625 L 2.117188 3.308594 C 2.117188 2.839844 2.5 2.460938 2.964844 2.460938 L 11.167969 2.460938 C 11.636719 2.460938 12.015625 2.839844 12.015625 3.308594 Z M 12.015625 3.390625 ",
  ];

  return (
    <>
      <ActivityBox
        hoverColor="rgb(29,161,242)"
        hoverBg="rgba(29,161,242,0.1)"
        onClick={onClick}
      >
        <ActivityIcon>
          <Icon
            viewBox="0 0 15 15"
            d={deletePath}
            width="18.75px"
            height="18.75px"
            fill="rgb(101, 119, 134)"
          />
        </ActivityIcon>
      </ActivityBox>
    </>
  );
};

export default Delete;
