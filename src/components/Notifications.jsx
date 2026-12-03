import React, { useRef } from "react";
import styles from "../styles/otherStyles.module.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import socket from "../../socket.js";
import { API_URL } from "../config.js";

function Notification({
  notificationStatus,
  closeNotification,
  openNotification,
}) {
  let notificationCount = (notifications) => {
    let i = 0;
    for (let notification of notifications) {
      if (notification.isRead === false) {
        i++;
      }
    }

    setTotalNotifications(i);
  };
  const observerReturner = () => {
    const observer = new IntersectionObserver(
      async (entries) => {
        for (let entry of entries) {
          // console.log(entry.isIntersecting);
          if (entry.isIntersecting) {
            const response = await fetch(
              `${API_URL}/read?notificationId=${entry.target.dataset.notificationId}`,
              {
                credentials: "include",
              },
            );
            const result = await response.json();
            if (result.success) {
              notificationCount(result.notifications);
              // console.log("success");
            }
          }
        }
      },
      {
        threshold: 0.7,
      },
    );
    return observer;
  };
  const observerRef = useRef(observerReturner());

  const [notifications, setNotifications] = useState([]);
  const [totalNotifications, setTotalNotifications] = useState(0);
  const navigate = useNavigate();
  useEffect(() => {
    socket.connect();
    const notificationSound = new Audio("/World-Crawler/notification.mp3");
    // console.log(notificationSound);
    socket.on("addNotification", (data) => {
      notificationSound.current = 0;
      notificationSound.play();
      setNotifications((prevNotification) => {
        return [data.newNotification, ...prevNotification];
      });
      setTotalNotifications(
        (prevTotalNotifications) => prevTotalNotifications + 1,
      );
    });
    socket.on("deleteNotification", (data) => {
      setTotalNotifications((prevTotalNotifications) =>
        prevTotalNotifications != 0 ? prevTotalNotifications - 1 : 0,
      );
      setNotifications((prevNotifications) => {
        let newNotifications = prevNotifications.filter(
          (notification) => notification._id != data.deletedNotification._id,
        );
        return newNotifications;
      });
    });
    return () => {
      socket.off("addNotification");
      socket.off("deleteNotification");
      socket.disconnect();
    };
  }, []);
  useEffect(() => {
    (async () => {
      const response = await fetch(`${API_URL}/getNotification`, {
        credentials: "include",
      });
      const result = await response.json(response);
      if (result.success) {
        setNotifications(result.notifications);
        // console.log(result.notifications);
        notificationCount(result.notifications);
      }
    })();
  }, []);
  const openNotificationLink = (mediaUrl, username, type = "generic") => {
    // console.log(mediaUrl, username);
    let contentSplit = mediaUrl.split("/");
    // console.log(contentSplit);
    let contentId = contentSplit[contentSplit.length - 1];
    // console.log(contentId);
    let contentType = contentSplit[contentSplit.length - 2];
    // console.log(contentType);
    let notificationLink = `/user/${username}/${contentType}/${contentId}`;
    if (type === "follow") {
      notificationLink = `/user/${username}`;
    } else {
      notificationLink = `/user/${username}/${contentType}/${contentId}`;
    }
    // console.log(notificationLink);
    navigate(notificationLink);
  };
  return (
    <>
      {totalNotifications != 0 ? (
        <div id={styles.notification} onClick={openNotification}>
          {totalNotifications}
        </div>
      ) : (
        <></>
      )}

      <img
        style={{ cursor: "pointer" }}
        id={styles.notification_img}
        src={`${import.meta.env.BASE_URL}/notification_bell.png`}
        alt="notification bell"
        onClick={openNotification}
      />
      <div
        id={styles.notificationBox}
        style={{ height: notificationStatus == "close" ? 0 : 400 }}
      >
        <img
          src="/World-Crawler/closeBtn.png"
          alt="close image"
          id={styles.closeNotification}
          onClick={closeNotification}
        />
        <div id={styles.notificationList}>
          {notifications.map((notification) => {
            return (
              <div
                key={notification._id}
                data-notification-id={notification._id}
                ref={(ref) => {
                  if (ref) {
                    observerRef.current.observe(ref);
                  } else {
                    observerRef.current.disconnect();
                  }
                }}
                className={styles.notification}
                onClick={() => {
                  // console.log(notification);
                  // console.log(mediaUrl, username);

                  const senderUsername = notification.sender.username;
                  // console.log(mediaUrl, username);
                  if (notification.type === "follow") {
                    // console.log(senderUsername)
                    openNotificationLink("", senderUsername, notification.type);
                  } else {
                    const username = notification.post.author.username;
                    const mediaUrl = notification.post.mediaUrl;
                    openNotificationLink(mediaUrl, username, notification.type);
                  }
                }}
              >
                <span>{notification.message}</span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

export default Notification;
