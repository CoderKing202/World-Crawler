
import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styles from "../styles/messageStyle.module.css";
import socket from "../../socket.js";
import Conversations from "./Conversations";
import { API_URL } from "../config.js";

function Messages({ isLogin }) {
  const navigate = useNavigate();

  const [hamburgerMenuState, setHamburgerMenuState] = useState(true);
  const [message, setMessage] = useState("");
  const [chats, setChats] = useState([]);

  const { username } = useParams();
  const bottomRef = useRef(null);

  // Listen for incoming messages
  useEffect(() => {
    const handleNewMessage = (newMessage) => {
      setChats((previousChat) => [...previousChat, newMessage]);
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, []);

  // Check login
  useEffect(() => {
  (async () => {
    try {
      const response = await fetch(
        `${API_URL}/user/isLogin`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!result.isLogin) {
        navigate("/");
      }
    } catch (error) {
      console.error(error);
      navigate("/");
    }
  })();
}, [navigate]);

  // Fetch messages only when a conversation is selected
  useEffect(() => {
    if (!username) {
      setChats([]);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const response = await fetch(
          `${API_URL}/messages/${username}`,
          { credentials: "include" }
        );

        const result = await response.json();

        if (!cancelled) {
          setChats(result.messages || []);
        }
      } catch (error) {
        console.error("Error fetching messages:", error);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [username]);

  // Scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats]);

  // Send message
  const sendMessage = async (e) => {
    e.preventDefault();

    if (!username || !message.trim()) return;

    try {
      const response = await fetch(`${API_URL}/message`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          message,
        }),
      });

      const result = await response.json();
      const newMessage = result.message || null;

      if (newMessage) {
        newMessage.isMine = true;
        setChats((previousChats) => [...previousChats, newMessage]);
        setMessage("");
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const toggleMobileSideMenu = () => {
    setHamburgerMenuState((previous) => !previous);
  };

  return (
    <div id={styles.messageBox}>

      {/* Desktop conversation list */}
      <div id={styles.messagePCBox}>
        <div id={styles.friends}>
          <Conversations username={username} />
        </div>

        {/* Message panel */}
        <div id={styles.messages}>

          {username ? (
            <>
              <div id={styles.chatBox}>
                <div id={styles.chatMessage}>
                  {chats.map((chat) => (
                    <div
                      key={chat._id}
                      className={styles.chatLine}
                      id={
                        chat.isMine
                          ? styles.chatSenderLine
                          : styles.chatReceiverLine
                      }
                    >
                      <div
                        id={
                          chat.isMine
                            ? styles.senderChat
                            : styles.receiverChat
                        }
                      >
                        {chat.content}
                      </div>
                    </div>
                  ))}

                  <div ref={bottomRef} />
                </div>
              </div>

              <form id={styles.chatWidget} onSubmit={sendMessage}>
                <textarea
                  id={styles.chatText}
                  name="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write a message..."
                  required
                />

                <button id={styles.sendButton} type="submit">
                  Send
                </button>
              </form>
            </>
          ) : (
            <div id={styles.emptyChat}>
              <div>
                <h2>Your messages</h2>
                <p>
                  Select any conversation from the left side to start chatting.
                </p>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Mobile hamburger */}
      <div
        className={
          hamburgerMenuState
            ? styles.hamburgerPhoneMenu
            : styles.hideHamburgerPhoneMenu
        }
        id={styles.hamburgerPhoneMenuId}
        onClick={toggleMobileSideMenu}
      >
        ☰
      </div>

      {/* Mobile conversation drawer */}
      <div
        className={`${styles.phonesideMenuFriendsClass} ${
          hamburgerMenuState
            ? styles.hidephonesideMenuFriends
            : styles.showphonesideMenuFriends
        }`}
      >
        <div id={styles.closeButtonBox}>
          <img
            src="/World-Crawler/closeBtn.png"
            id={styles.closeButton}
            onClick={toggleMobileSideMenu}
            alt="Close menu"
          />
        </div>

        <Conversations username={username} />
      </div>
    </div>
  );
}

export default Messages;
