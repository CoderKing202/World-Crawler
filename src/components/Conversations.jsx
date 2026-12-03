
import React, { useState, useEffect } from "react";
import styles from "../styles/conversationStyles.module.css";
import { useNavigate, useLocation } from "react-router-dom";
import socket from "../../socket.js";
import { API_URL } from "../config.js";

function Conversations({ username }) {
  const navigate = useNavigate();
  const pathObject = useLocation();

  const [trigger, setTrigger] = useState(false);
  const [search, setSearch] = useState("");
  const [conversationList, setConversationList] = useState([]);

  // Fetch conversations
  useEffect(() => {
    let cancelled = false;

    const fetchConversations = async () => {
      try {
        const response = await fetch(`${API_URL}/conversations`, {
          credentials: "include",
        });

        const result = await response.json();

        if (result.success && !cancelled) {
          setConversationList(result.receivers);
        }
      } catch (error) {
        console.error("Error fetching conversations:", error);
      }
    };

    fetchConversations();

    return () => {
      cancelled = true;
    };
  }, [trigger]);

  // Listen for incoming unread messages
  useEffect(() => {
    const handleUnreadMessage = async (data) => {
      const isCurrentChat =
        pathObject.pathname === `/messages/${data.senderName}`;

      if (isCurrentChat) {
        // Message arrived in the currently open conversation.
        try {
          const response = await fetch(`${API_URL}/readMessage`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
              message: data.newMessage,
            }),
          });

          const result = await response.json();

          if (result.success) {
            setConversationList((prev) =>
              prev.map((conversation) =>
                conversation.user.username === data.senderName
                  ? { ...conversation, pendingMessages: false }
                  : conversation
              )
            );
          }
        } catch (error) {
          console.error("Error marking message as read:", error);
        }
      } else {
        // Message arrived in another conversation.
        // Refresh the list to obtain its updated unread status.
        setTrigger((prev) => !prev);
      }
    };

    socket.on("unreadMessageinConvo", handleUnreadMessage);

    return () => {
      socket.off("unreadMessageinConvo", handleUnreadMessage);
    };
  }, [pathObject.pathname]);

  // Open conversation
  const openConversation = async (selectedUsername) => {
    try {
      const response = await fetch(
        `${API_URL}/user/readConversation`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            username: selectedUsername,
          }),
        }
      );

      const result = await response.json();

      if (result.success) {
        // Update unread status without changing conversation order.
        setConversationList((prev) =>
          prev.map((conversation) =>
            conversation.user.username === selectedUsername
              ? { ...conversation, pendingMessages: false }
              : conversation
          )
        );

        navigate(`/messages/${selectedUsername}`);
      }
    } catch (error) {
      console.error("Error opening conversation:", error);
    }
  };

  // Filter conversations
  const filteredConversations = conversationList.filter((conversation) =>
    conversation.user.username
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  return (
    <>
      <div className={styles.searchBar}>
        <input
          type="search"
          placeholder="Search conversations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      {filteredConversations.length > 0 ? (
        filteredConversations.map((conversation) => (
          <div
            key={conversation.user._id}
            className={`
              ${styles.conversation}
              ${conversation.user.username === username ? styles.active : ""}
              ${conversation.pendingMessages ? styles.unread : ""}
            `}
            onClick={() =>
              openConversation(conversation.user.username)
            }
          >
            <div className={styles.conversationsDetails}>
              <img
                className={styles.profileImage}
                src={conversation.user.profileImage}
                onError={(e) => {
                  e.currentTarget.src =
                    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSHQ3V29WLjT5GB2D7afLWVSshBhLM_FjlHMoLyTmIAHQ&s=10";
                }}
                alt="Profile"
              />

              {conversation.user.username}

              {conversation.pendingMessages && (
                <span className={styles.unreadIndicator}></span>
              )}
            </div>
          </div>
        ))
      ) : (
        <p className={styles.noConversations}>
          {search.trim()
            ? "No matching conversations found."
            : "No conversations yet."}
        </p>
      )}
    </>
  );
}

export default Conversations;
