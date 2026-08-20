import React, { useEffect, useState } from "react";
import Chatbot from "./Chatbot";

const ChatbotWrapper: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const checkLogin = () => {
      const token = localStorage.getItem("token");

      setIsLoggedIn(!!token);
    };

    checkLogin();

    window.addEventListener("storage", checkLogin);

    return () => {
      window.removeEventListener("storage", checkLogin);
    };
  }, []);

  if (!isLoggedIn) {
    return null;
  }

  return <Chatbot />;
};

export default ChatbotWrapper;