import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import Like from "./like";
import Retweet from "./retweet";
import Comment from "./comment";
import {
  PeopleFlex,
  TweetDetails,
  TweetUsername,
  EmptyMsg,
  User,
  UserImage,
} from "../styles/profile";
import { isImage, isVideo } from "../../media";
import Loading from "../loading";
import Bookmark from "./bookmark";
import Modal from "../modal";
import CommentModal from "../tweet/commentModal";
import Delete from "./delete";
import Edit from "./edit";
import DeleteModal from "../tweet/deleteModal";
import moment from 'jalali-moment'
import TweetModal from '../menubar/tweetModal'
import { ensureKeyAvailable, decryptText } from '../../utils/crypto';
import EncryptedImage from "../tweet/encryptedImage";

const URL = process.env.REACT_APP_SERVER_URL;

const Activity = (props) => {
  const [tweets, setTweets] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [tweetId, setTweetId] = useState(null);
  const [tweetText, setTweetText] = useState(null);
  const [tweetMediaUrl, setTweetMediaUrl] = useState(null);

  const { username } = useParams();
  const user = useSelector((state) => state.profile.user);
  const myId = user.id;
  const token = user.token;
  const refresh = useSelector((state) => state.update.refresh);
  const theme = useSelector((state) => state.theme);

  const {
    url,
    dataKey,
    header,
    handleHeaderText,
    feed,
    removeBookmark,
    isBookmark,
  } = props;

  useEffect(() => {
    // ComponentDidMount
    const cancelToken = axios.CancelToken;
    const source = cancelToken.source();
    getData(source);
    return () => {
      source.cancel();
    };
  }, [url, refresh]);

  const getData = async (source) => {
    try {
      const res = await axios.get(url, {
        cancelToken: source.token,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      let tweetsData = res.data.tweets || [];
      // Attempt to decrypt texts that are E2EE payloads
      try {
        const key = await ensureKeyAvailable(myId).catch(() => null);
        if (key) {
          const decryptPromises = tweetsData.map(async (tweet) => {
            try {
              const t = tweet["Tweets.text"];
              if (!t) return tweet;
              let parsed = null;
              try { parsed = JSON.parse(t); } catch (e) { return tweet; }
              if (parsed && parsed.e2ee && parsed.iv && parsed.ciphertext) {
                const dec = await decryptText(parsed.ciphertext, parsed.iv, key);
                return { ...tweet, ["Tweets.text"]: dec };
              }
            } catch (err) {
              return tweet;
            }
            return tweet;
          });
          tweetsData = await Promise.all(decryptPromises);
        }
      } catch (err) {
        console.log('Decryption error', err);
      }

      setTweets(tweetsData);
      handleHeaderText &&
        handleHeaderText(`${res.data.tweets.length} ${header}`);
    } catch (err) {
      console.log(err);
    }
  };

  const updateDetails = (idx, newState) => {
    setTweets([
      ...tweets.slice(0, idx),
      {
        ...tweets[idx],
        [newState[0][0]]: newState[0][1],
        [newState[1][0]]: newState[1][1],
      },
      ...tweets.slice(idx + 1),
    ]);
  };

  const handleClose = () => {
    setIsModalOpen(false);
  };

  if (!tweets) return <Loading />;

  if (isBookmark && !tweets.length)
    return (
      <div style={{ textAlign: "center", padding: "40px 0px" }}>
        <h3 style={{ fontSize: "19px", fontWeight: 700, color: theme.color }}>
          You haven’t added any Tweets to your Bookmarks yet
        </h3>
        <p>When you do, they’ll show up here.</p>
      </div>
    );

  if (!tweets.length)
    return (
      <EmptyMsg>
        {feed
          ? "You are all caught up!"
          : `@${username} has no ${dataKey} yet!`}
      </EmptyMsg>
    );
  return (
    <React.Fragment>
      {isModalOpen && (
        <Modal
          children={
            <CommentModal handleClose={handleClose} tweetId={tweetId} />
          }
          handleClose={handleClose}
          padding="15px"
        />
      )}
      {isDeleteModalOpen && (
        <Modal
          children={
            <DeleteModal handleClose={setIsDeleteModalOpen.bind(null, false)} tweetId={tweetId} />
          }
          handleClose={setIsDeleteModalOpen.bind(null, false)}
          padding="15px"
        />
      )}
      {isEditModalOpen && (
        <Modal
          children={
            <TweetModal
              action="edit"
              tweetId={tweetId}
              initText={tweetText}
              initMedia={{ type: "image", url: tweetMediaUrl }}
              submitText="Save Changes"
              handleClose={() => setIsEditModalOpen(false)}
            />
          }
          handleClose={setIsEditModalOpen.bind(null, false)}
          padding="15px"
        />
      )}
      {tweets.map((tweet, idx) => {
        const date = new Date(tweet["Tweets.createdAt"]);
        return (
          <React.Fragment>
            <Link
              key={tweet["Tweets.id"]}
              to={`/${tweet.username}/status/${tweet["Tweets.id"]}`}
            >
              <PeopleFlex hover border={theme.border} tweetHov={theme.tweetHov}>
                <User>
                  <UserImage src={`https://ui-avatars.com/api/?name=${tweet.username}`} />
                </User>
                <div style={{ width: "80%" }}>
                  <TweetDetails color={theme.color}>
                    {/* <object> to hide nested <a> warning */}
                    <object style={{ maxWidth: '50%' }}>
                      <Link to={`/profile/${tweet.username}`}>
                        <h3
                          style={{
                            overflow: "hidden",
                            whiteSpace: "nowrap",
                            textOverflow: "ellipsis",

                          }}>
                          {tweet.firstname} {tweet.lastname}
                        </h3>
                      </Link>
                    </object>
                    <TweetUsername>
                      @{tweet.username}
                    </TweetUsername>
                    <span onClick={(e) => { console.log(e) }} title={moment(date, 'YYYY/MM/DD').locale('fa').format('YYYY/MM/DD HH:mm')} style={{ maxWidth: "40%", marginRight: 5, textAlign: 'center', }}>
                      {moment(date, 'YYYY/MM/DD').locale('fa').fromNow()}
                      {/* {date.toLocaleString("default", { month: "short" })}{" "}
                      {date.getDate()}{" "}
                      {new Date().getFullYear() !== date.getFullYear() &&
                        date.getFullYear()} */}
                    </span>
                  </TweetDetails>
                  <div style={{ color: theme.color, wordBreak: "break-word" }}>
                    <p dangerouslySetInnerHTML={{ __html: tweet["Tweets.text"].replace(/\n/g, "<br/>") }}></p>
                  </div>
                  {tweet["Tweets.media"] && isImage(tweet["Tweets.media"]) && (
                    <EncryptedImage
                      media={tweet["Tweets.media"]}
                      userId={myId}
                      style={{ width: "100%" }}
                    />
                  )}
                  {tweet["Tweets.media"] && isVideo(tweet["Tweets.media"]) && (
                    <video
                      src={tweet["Tweets.media"]}
                      style={{ width: "100%" }}
                      controls
                    ></video>
                  )}
                  <TweetDetails style={{ justifyContent: "space-between" }}>
                    <Comment
                      tweets={tweets}
                      tweet={tweet}
                      idx={idx}
                      myId={myId}
                      getData={getData}
                      onClick={(e) => {
                        e.preventDefault();
                        setTweetId(tweet["Tweets.id"]);
                        setIsModalOpen(true);
                      }}
                    />

                    <Retweet
                      tweets={tweets}
                      tweet={tweet}
                      idx={idx}
                      updateDetails={updateDetails}
                      myId={myId}
                      getData={getData}
                    />
                    <Like
                      tweets={tweets}
                      tweet={tweet}
                      idx={idx}
                      updateDetails={updateDetails}
                      myId={myId}
                      getData={getData}
                    />
                    <Bookmark
                      tweet={tweet}
                      myId={myId}
                      removeBookmark={removeBookmark}
                    />
                    <Delete
                      tweet={tweet}
                      myId={myId}
                      onClick={(e) => {
                        e.preventDefault();
                        setTweetId(tweet["Tweets.id"]);
                        setIsDeleteModalOpen(true)
                      }
                      }
                    />
                    <Edit
                      tweet={tweet}
                      myId={myId}
                      onClick={(e) => {
                        e.preventDefault();
                        setTweetId(tweet["Tweets.id"]);
                        setTweetText(tweet["Tweets.text"]);
                        setTweetMediaUrl(tweet['Tweets.media'])
                        setIsEditModalOpen(true);
                      }}
                    />

                  </TweetDetails>
                </div>
              </PeopleFlex>
            </Link>
          </React.Fragment>
        );
      })}
    </React.Fragment>
  );
};

export default Activity;
