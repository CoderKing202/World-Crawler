import React from "react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import styles from "../styles/otherStyles.module.css";
import Notification from "./Notifications";
import socket from "../../socket.js";
import { useEffect } from "react";
import { API_URL } from "../config.js";

function Navbar({ isLogin, setLogin, setLoading }) {
  const pathObject = useLocation();
  const [chatNotificationCount, setChatNotificationCount] = useState(0);
  const [chatNotificationConv, setChatNotificationConv] = useState([]);
  const navigate = useNavigate();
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

    await fetch(`${API_URL}/user/logout`, {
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
 // Load unread conversations
useEffect(() => {
  if (!isLogin) {
    setChatNotificationConv([]);
    setChatNotificationCount(0);
    return;
  }

  let cancelled = false;

  const fetchUnreadConversations = async () => {
    try {
      const response = await fetch(`${API_URL}/getUnseenConversations`, {
        credentials: "include",
      });

      const result = await response.json();

      if (result.success && !cancelled) {
        setChatNotificationConv(result.unseenMessageFromEachConvo);
        setChatNotificationCount(
          result.unseenMessageFromEachConvo.length
        );
      }
    } catch (error) {
      console.error(error);
    }
  };

  fetchUnreadConversations();

  return () => {
    cancelled = true;
  };
}, [isLogin, pathObject.pathname]);

// Handle incoming messages
useEffect(() => {
  if (!isLogin) return;

  const handleUnreadMessage = async (data) => {
    const senderName = data.senderName;

    if (!senderName) return;

    const isCurrentChat =
      pathObject.pathname === `/messages/${senderName}`;

    if (isCurrentChat) {
      // Current conversation: mark message as read.
      try {
        await fetch(`${API_URL}/readMessage`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            message: data.newMessage,
          }),
        });
      } catch (error) {
        console.error(error);
      }

      return;
    }

    // Check whether this conversation is already unread.
    const alreadyUnread = chatNotificationConv.some(
      (conversation) =>
        conversation.conversation === data.newMessage.conversation
    );

    if (!alreadyUnread) {
      setChatNotificationConv((prev) => [
        ...prev,
        data.newMessage,
      ]);

      setChatNotificationCount((prev) => prev + 1);

      const audio = new Audio(
        `${import.meta.env.BASE_URL}newMessage.mp3`
      );

      audio.play().catch(() => {});
    }
  };

  socket.on("unreadMessage", handleUnreadMessage);

  return () => {
    socket.off("unreadMessage", handleUnreadMessage);
  };
}, [isLogin, pathObject.pathname, chatNotificationConv]);
  // checking that is the conversation we recieved is not present in the current conversations who have received unseen messages
  useEffect(() => {
    (async () => {
      const isLoginResponse = await fetch(`${API_URL}/user/isLogin`, {
        method: "POST",
        credentials: "include",
      });
      const isLoginResult = await isLoginResponse.json();

      if (isLoginResult.isLogin) {
        const response = await fetch(`${API_URL}/getUnseenConversations`, {
          credentials: "include",
        });
        const result = await response.json();
        if (result.success) {
          setChatNotificationCount(result.unseenMessageFromEachConvo.length);
          // console.log(result.unseenMessageFromEachConvo);
          setChatNotificationConv(result.unseenMessageFromEachConvo);
        }
      }
    })();
  }, [pathObject.pathname]);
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
