
import React, { useState, useEffect } from "react";
import styles from "../styles/conversationStyles.module.css";
import { useNavigate } from "react-router-dom";
import socket from "../../socket.js";
import { useLocation } from "react-router-dom";

function Conversations({ username }) {
  const navigate = useNavigate();
  const [trigger,setTrigger] = useState(false)
  const pathObject = useLocation()
  console.log(pathObject)
  const [conversationList, setConversationList] = useState([]);
  socket.on("unreadMessageinConvo",async (data)=>{
    console.log(`/messages/${data.username}`)
    if(pathObject.pathname === `/messages/${data.username}`){
      
      const response = await fetch("http://localhost:5000/readMessage",{
        method:"POST"
        ,headers:{
          "Content-Type":"application/json"
        },
        credentials:"include",
        body:JSON.stringify({
          message:data.newMessage
        })
      })
      const result = await response.json()
      if(result.success){
        console.log(result)
      }
    }
    setTrigger(!trigger)
  })
  
  
  const openConversation = async (username) => {
    const response = await fetch("http://localhost:5000/user/readConversation",{
      method:"POST",
      headers:{
        "Content-Type":"application/json"
      },
      credentials:"include",
      body:JSON.stringify({
        username
      })
    })
    const result = await response.json()
    if(result.success){
      setTrigger(!trigger)
      navigate(`/messages/${username}`);
    }
    
  };
 
  useEffect(() => {
    (async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/conversations",
          { credentials: "include" }
        );

        const result = await response.json();

        if (result.success) {
          setConversationList(result.receivers);
          console.log(result.receivers)
        }
      } catch (error) {
        console.error(error);
      }
    })();
  }, [trigger]);

  return (
    <>
      {conversationList.map((conversation) => (
        <div
          key={conversation.user._id}
          
          className={`
            ${styles.conversation}
            ${conversation.user.username === username ? styles.active : ""}
            ${conversation.pendingMessages ? styles.unread : ""}
          `}
          onClick={() => openConversation(conversation.user.username)}
        >
          <div className={styles.conversationsDetails}>
            <img
              className={styles.profileImage}
              src={conversation.user.profileImage}
              onError={(e) => {
                e.target.src =
                  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSHQ3V29WLjT5GB2D7afLWVSshBhLM_FjlHMoLyTmIAHQ&s=10";
              }}
              alt="friends image"
            />

            {conversation.user.username}

            {conversation.pendingMessages && (
              <span className={styles.unreadIndicator}></span>
            )}
          </div>
        </div>
      ))}
    </>
  );
}

export default Conversations;
