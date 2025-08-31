import React, { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "../styles/common";
import { useDispatch } from "react-redux";
import { SET_UPDATE } from "../../redux/actions";

const URL = process.env.REACT_APP_SERVER_URL;
const FollowUnfollowButton = (props) => {
    const { userId, myId, isFollowing: _isFollowing, token } = props;
    const [isFollowing, setIsFollowing] = useState(_isFollowing);
    const [showingUnfollow, setShowingUnfollow] = useState(false);
    const [followDisabled, setFollowDisabled] = useState(false);
    const dispatch = useDispatch();
    const handleMouseOver = () => {
        setShowingUnfollow(!showingUnfollow);
    };
    useEffect(() => {
        setIsFollowing(_isFollowing); // Update state when prop changes
    }, [_isFollowing]);

    const handleFollow = async (e, userId, follow) => {
        e.preventDefault();
        setFollowDisabled(true);
        await axios.post(
            `${URL}/follow`,
            {
                followedId: userId,
                followerId: myId,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );
        setIsFollowing(follow);
        setShowingUnfollow(follow);
        setFollowDisabled(false);
        dispatch({ type: SET_UPDATE });
    };


    return userId !== myId && (
        <React.Fragment>
            {isFollowing && (
                <Button
                    disabled={followDisabled}
                    onMouseEnter={() => handleMouseOver()}
                    onMouseLeave={() => handleMouseOver()}
                    onClick={(e) =>
                        handleFollow(e, userId, false)
                    }
                    bg="rgb(29, 161, 242)"
                    hoverBg="rgb(202,32,85)"
                    color="rgb(255,255,255)"
                    padding="2% 5%"
                >
                    {showingUnfollow ? "Unfollow" : "Following"}
                </Button>
            )}
            {!isFollowing && (
                <Button
                    disabled={followDisabled}
                    onClick={(e) => handleFollow(e, userId, true)}
                    bg="transparent"
                    hoverBg="rgba(29, 161, 242,0.1)"
                    color="rgb(29, 161, 242)"
                    padding="2% 5%"
                    border="1px solid rgb(29,161,242)"
                >
                    Follow
                </Button>
            )}
        </React.Fragment>
    )

}

export default FollowUnfollowButton;