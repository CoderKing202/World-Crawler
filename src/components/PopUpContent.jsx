import React, { useState } from "react";
import style from "../styles/uploadedContents.module.css";
import Comment from "./Comment";
import Like from "./Like";
import Share from "./Share";
import { API_URL } from "../config";

function PopUpContent({ popUpDetails, closePopUp, username }) {
  const [isLoginLike, setIsLoginLike] = useState(false);
  console.log(popUpDetails);
  const [src, setSrc] = useState(
    `${API_URL}/media/${popUpDetails.type}/${popUpDetails.id}`,
  );
  const [commentBoxStatus, setCommentBoxStatus] = useState(false);
  const [shareBoxStatus, setShareBoxStatus] = useState(false);
  return (
    <div id={style.popUpBg}>
      <div id={style.content}>
        <img
          src="/World-Crawler/whiteCloseBtn.png"
          id={style.closeContent}
          alt="close Content Image"
          onClick={closePopUp}
        />
        <div id={style.contentDetails}>
          {popUpDetails.type == "image" ? (
            <img
              src={src}
              onClick={(e) => {
                e.stopPropagation();
              }}
            />
          ) : (
            //  style={{border:"2px solid red"}}
            <video
              src={src}
              onClick={(e) => {
                e.stopPropagation();
              }}
              controls
            />
            // style={{border:"2px solid red"}}
          )}
          <div id={style.captionBox}>
            <span>{popUpDetails.caption}</span>
          </div>
        </div>
        <div id={style.contentWidget}>
          <Like
            likeStyle={{
              contentHeight: 180,
              contentWidth: 200,
              right: 0,
              bottom: 0,
            }}
            isLoginLike={isLoginLike}
            setIsLoginLike={setIsLoginLike}
            mediaSrc={src}
            type="popup"
          />
          <Comment
            commentBoxStatus={commentBoxStatus}
            setCommentBoxStatus={setCommentBoxStatus}
            setShareBoxStatus={setShareBoxStatus}
            commentStyle={{ right: 0, bottom: 0, contentHeight: 150 }}
            mediaSrc={src}
            setIsLoginLike={setIsLoginLike}
          />

          <Share
            shareBoxStatus={shareBoxStatus}
            setShareBoxStatus={setShareBoxStatus}
            setCommentBoxStatus={setCommentBoxStatus}
            shareStyle={{
              right: 0,
              bottom: 0,
              contentHeight: 170,
              contentWidth: 200,
            }}
            setIsLoginLike={setIsLoginLike}
            mediaSrc={src}
            username={username}
          />
        </div>
      </div>
    </div>
  );
}

export default PopUpContent;
