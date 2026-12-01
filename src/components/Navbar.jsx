import React from "react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import styles from "../styles/otherStyles.module.css";
import Notification from "./Notifications";
import socket from "../../socket.js";
import { useEffect } from "react";

function Navbar({ isLogin, setLogin, setLoading }) {
  const [chatNotificationCount, setChatNotificationCount] = useState(0);
  const [chatNotificationConv, setChatNotificationConv] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const [isVisible, setVisible] = useState(false);
  const [notificationStatus, setNotificationState] = useState("close");
  const toggleDropDown = (e) => {
    e.stopPropagation();
    setVisible(!isVisible);
  };
  document.addEventListener("click", (e) => {
    if (isVisible) {
      toggleDropDown(e);
    }
  });
  const logOut = async () => {
    setLoading(true);

    await fetch("http://localhost:5000/user/logout", {
      method: "POST",
      credentials: "include",
    });
    socket.disconnect();
    //console.log("hello")
    setLoading(false);
    navigate("/");
    setLogin(false);
  };
  const openNotification = () => {
    setNotificationState("open");
  };
  const closeNotification = () => {
    setNotificationState("close");
  };
  useEffect(() => {
    socket.on("unreadMessage", (data) => {
      // console.log("Message Reached");
      // console.log(data.conversation)
      // console.log(chatNotificationConv)
      setChatNotificationConv((prevChatNotificationConv) => {
        // console.log(prevChatNotificationConv)
        let unseenMessages = prevChatNotificationConv.filter(
          (unseenMessage) => {
            // console.log(unseenMessage.conversation);
            return unseenMessage.conversation == data.newMessage.conversation;
          },
        );
        // console.log(unseenMessages);
        if (unseenMessages.length == 0) {
          setChatNotificationCount(
            (prevChatNotificationCount) => prevChatNotificationCount + 1,
          );
          const chatNotificationAudio = new Audio(
            "/World-Crawler/newMessage.mp3",
          );
          chatNotificationAudio.play();
          console.log([data.newMessage, ...prevChatNotificationConv])
          return [data.newMessage, ...prevChatNotificationConv];
        }
        else{
          return [...prevChatNotificationConv]
        }
      });
    });
  }, []);
  // checking that is the conversation we recieved is not present in the current conversations who have received unseen messages
  useEffect(() => {
    (async () => {
      const isLoginResponse = await fetch(
        `http://localhost:5000/user/isLogin`,
        {
          method: "POST",
          credentials: "include",
        },
      );
      const isLoginResult = await isLoginResponse.json();

      if (isLoginResult.isLogin) {
        const response = await fetch(
          "http://localhost:5000/getUnseenConversations",
          {
            credentials: "include",
          },
        );
        const result = await response.json();
        if (result.success) {
          setChatNotificationCount(result.unseenMessageFromEachConvo.length);
          // console.log(result.unseenMessageFromEachConvo);
          setChatNotificationConv(result.unseenMessageFromEachConvo);
        }
      }
    })();
  }, [location.pathname]);
  return (
    <>
      <div>
        <header>
          <nav className="navbar">
            <div id="logo">
              <Link to="/">
                <img
                  src={`${import.meta.env.BASE_URL}/logo.png`}
                  alt="World Crawler logo"
                  id="website_logo"
                />
              </Link>
            </div>
            <div>
              <Link to="/search">
                <img
                  id="search_img"
                  src={`${import.meta.env.BASE_URL}/search_icon.png`}
                  alt="Search Icon"
                />
              </Link>
            </div>

            <div id="menu">
              <Link to="/">Home</Link>
              <Link to="/reels">Reels</Link>
              {isLogin ? (
                <>
                  <div id={styles.chatNotificationBox}>
                    {chatNotificationCount != 0 && (
                      <div id={styles.chatNotification}>
                        {chatNotificationCount}
                      </div>
                    )}
                    <Link id={styles.chatLink} to="/chats">
                      Chat
                    </Link>
                  </div>
                  <Link to="/profile">Profile</Link>
                </>
              ) : (
                <></>
              )}
            </div>

            <div id="userSelectionOrLogout">
              {isLogin ? (
                <>
                  <button onClick={logOut} id="logout">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <img
                    id="userDemoImg"
                    src={`${import.meta.env.BASE_URL}/user.png`}
                    alt="Login/SignUp image"
                  />
                  <img
                    src={`${import.meta.env.BASE_URL}/drop_down.png`}
                    id="dropDownImg"
                    onClick={toggleDropDown}
                  />
                  <div
                    id="userDropDown"
                    style={{
                      visibility: isVisible ? "visible" : "hidden",
                    }}
                  >
                    <Link to="/login">Login</Link>
                    <Link to="/signUp">SignUp</Link>
                  </div>
                </>
              )}
            </div>
            <div id={styles.notificationBell}>
              {isLogin ? (
                <>
                  <Notification
                    notificationStatus={notificationStatus}
                    closeNotification={closeNotification}
                    openNotification={openNotification}
                  />
                </>
              ) : (
                <></>
              )}
            </div>
          </nav>
        </header>
        {/* <main></main>
        <footer></footer> */}
      </div>
    </>
  );
}

export default Navbar;
