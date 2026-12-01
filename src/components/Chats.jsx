
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Messages from "./Messages.jsx";

function Chats({ isLogin }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLogin) {
      navigate("/");
    }
  }, [isLogin, navigate]);

  return <Messages isLogin={isLogin} />;
}

export default Chats;
