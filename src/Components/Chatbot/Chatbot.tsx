import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  IconMessageChatbot,
  IconX,
  IconSend,
  IconHeartbeat,
} from "@tabler/icons-react";

interface Message {
  sender: "user" | "bot";
  text: string;
}

const Chatbot: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "bot",
      text: "Hello! I'm the Pulse Hospital Assistant. How can I help you today?",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim() || loading) {
      return;
    }

    const userMessage = input.trim();

    setMessages((prev) => [
      ...prev,
      {
        sender: "user",
        text: userMessage,
      },
    ]);

    setInput("");
    setLoading(true);

    try {
      /*
       * Use the same storage key that your login
       * uses to store the JWT.
       */
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:9000/chat",
        {
          message: userMessage,
        },
        {
          headers: {
            "Content-Type": "application/json",
            ...(token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {}),
          },
        }
      );

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text:
            response.data?.reply ??
            "Sorry, I didn't receive a valid response.",
        },
      ]);
    } catch (error) {
      console.error("Chatbot error:", error);

      let errorMessage =
        "Sorry, I couldn't process your request right now.";

      if (axios.isAxiosError(error)) {
        console.error("Status:", error.response?.status);
        console.error("Response:", error.response?.data);

        if (error.response?.status === 401) {
          errorMessage =
            "Your login session has expired. Please login again.";
        } else if (error.response?.status === 403) {
          errorMessage =
            "You are not authorized to use the Pulse Hospital Assistant.";
        } else if (error.response?.status === 500) {
          errorMessage =
            "The Pulse Hospital Assistant is temporarily unavailable. " +
            "Please try again or contact the hospital.";
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: errorMessage,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Enter") {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* =====================================================
          FLOATING CHATBOT BUTTON
          ===================================================== */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open Pulse Hospital Assistant"
          title="Pulse Hospital Assistant"
          style={{
            position: "fixed",
            right: "22px",
            bottom: "22px",
            width: "46px",
            height: "46px",
            borderRadius: "50%",
            border: "none",
            background: "#1f6feb",
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            zIndex: 9999,
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.22)",
            transition: "transform 0.2s ease, box-shadow 0.2s ease",
          }}
          onMouseEnter={(event) => {
            event.currentTarget.style.transform = "scale(1.08)";
            event.currentTarget.style.boxShadow =
              "0 6px 16px rgba(0, 0, 0, 0.28)";
          }}
          onMouseLeave={(event) => {
            event.currentTarget.style.transform = "scale(1)";
            event.currentTarget.style.boxShadow =
              "0 4px 12px rgba(0, 0, 0, 0.22)";
          }}
        >
          <IconMessageChatbot
            size={21}
            stroke={1.8}
          />
        </button>
      )}

      {/* =====================================================
          CHAT WINDOW
          ===================================================== */}
      {open && (
        <div
          style={{
            position: "fixed",
            right: "22px",
            bottom: "22px",
            width: "360px",
            height: "520px",
            background: "#ffffff",
            borderRadius: "16px",
            boxShadow: "0 10px 35px rgba(0, 0, 0, 0.25)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            zIndex: 9999,
            border: "1px solid #e5e7eb",
          }}
        >
          {/* =================================================
              HEADER
              ================================================= */}
          <div
            style={{
              background:
                "linear-gradient(135deg, #1f6feb 0%, #1557b0 100%)",
              color: "#ffffff",
              padding: "14px 16px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.16)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <IconHeartbeat
                  size={21}
                  stroke={1.8}
                />
              </div>

              <div>
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: "15px",
                    lineHeight: 1.2,
                  }}
                >
                  Pulse Hospital
                </div>

                <div
                  style={{
                    fontSize: "11px",
                    opacity: 0.9,
                    marginTop: "3px",
                  }}
                >
                  AI Healthcare Assistant
                </div>
              </div>
            </div>

            <button
              onClick={() => setOpen(false)}
              aria-label="Close chatbot"
              title="Close"
              style={{
                border: "none",
                background: "transparent",
                color: "#ffffff",
                width: "30px",
                height: "30px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <IconX size={19} stroke={2} />
            </button>
          </div>

          {/* =================================================
              MESSAGES
              ================================================= */}
          <div
            style={{
              flex: 1,
              padding: "14px",
              overflowY: "auto",
              background: "#f8fafc",
            }}
          >
            {messages.map((message, index) => {
              const isUser = message.sender === "user";

              return (
                <div
                  key={`${message.sender}-${index}`}
                  style={{
                    display: "flex",
                    justifyContent: isUser
                      ? "flex-end"
                      : "flex-start",
                    marginBottom: "10px",
                  }}
                >
                  <div
                    style={{
                      maxWidth: "82%",
                      padding: "10px 13px",
                      borderRadius: isUser
                        ? "14px 14px 4px 14px"
                        : "14px 14px 14px 4px",
                      background: isUser
                        ? "#1f6feb"
                        : "#ffffff",
                      color: isUser
                        ? "#ffffff"
                        : "#1f2937",
                      whiteSpace: "pre-wrap",
                      fontSize: "13px",
                      lineHeight: 1.55,
                      boxShadow: isUser
                        ? "none"
                        : "0 1px 4px rgba(0,0,0,0.08)",
                      border: isUser
                        ? "none"
                        : "1px solid #e5e7eb",
                    }}
                  >
                    {message.text}
                  </div>
                </div>
              );
            })}

            {/* Typing indicator */}
            {loading && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-start",
                  marginBottom: "10px",
                }}
              >
                <div
                  style={{
                    padding: "10px 13px",
                    borderRadius: "14px 14px 14px 4px",
                    background: "#ffffff",
                    border: "1px solid #e5e7eb",
                    color: "#6b7280",
                    fontSize: "13px",
                  }}
                >
                  Pulse Assistant is typing...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* =================================================
              INPUT
              ================================================= */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px",
              borderTop: "1px solid #e5e7eb",
              background: "#ffffff",
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(event) => {
                setInput(event.target.value);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Ask Pulse Assistant..."
              disabled={loading}
              style={{
                flex: 1,
                minWidth: 0,
                padding: "10px 12px",
                border: "1px solid #d1d5db",
                borderRadius: "9px",
                outline: "none",
                fontSize: "13px",
                color: "#111827",
                background: "#ffffff",
              }}
            />

            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              aria-label="Send message"
              title="Send"
              style={{
                width: "40px",
                height: "40px",
                border: "none",
                borderRadius: "9px",
                background: "#1f6feb",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor:
                  loading || !input.trim()
                    ? "not-allowed"
                    : "pointer",
                opacity:
                  loading || !input.trim()
                    ? 0.55
                    : 1,
              }}
            >
              <IconSend
                size={18}
                stroke={1.9}
              />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;