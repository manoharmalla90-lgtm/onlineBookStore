// src/pages/ChatRoom.jsx
import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSocket } from "../SocketContext";
import { API } from "../utils/api";

const ChatRoom = () => {
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();
  const socket = useSocket();

  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("token");

  const queryParams = new URLSearchParams(location.search);
  const receiverId = queryParams.get("seller");

  // ---------------- Join personal room ----------------
  useEffect(() => {
    if (socket && userId) {
      socket.emit("join", userId);
      console.log("📌 Joined personal room:", userId);
    }
  }, [socket, userId]);

  // ---------------- Fetch conversations ----------------
  const fetchConversations = async () => {
    try {
      const res = await API.get("/messages", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setConversations(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("❌ Error fetching conversations:", err);
      setConversations([]);
    }
  };

  // ---------------- Fetch messages ----------------
  const fetchMessages = async (partnerId) => {
    if (!partnerId) return;
    try {
      const res = await API.get(`/messages/${partnerId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("❌ Error fetching messages:", err);
      setMessages([]);
    }
  };

  // ---------------- Send message ----------------
  const sendMessage = async () => {
    if (!newMessage.trim() || !activeChat) return;

    try {
      const res = await API.post(
        "/messages",
        {
          receiver: activeChat.user._id,
          content: newMessage,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Append instantly
      setMessages((prev) => [...prev, res.data]);
      setNewMessage("");

      // Emit to socket
      if (socket) {
        socket.emit("sendMessage", res.data);
      }

      fetchConversations();
    } catch (err) {
      console.error("❌ Error sending message:", err);
    }
  };

  // ---------------- Auto-scroll ----------------
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ---------------- Listen for incoming messages ----------------
  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (msg) => {
      const senderId = msg.sender?._id || msg.sender;
      const receiverId = msg.receiver?._id || msg.receiver;

      if (
        activeChat &&
        (senderId === activeChat.user._id || receiverId === activeChat.user._id)
      ) {
        setMessages((prev) => [...prev, msg]);
      }

      fetchConversations();
    };

    socket.on("receiveMessage", handleReceiveMessage);
    return () => socket.off("receiveMessage", handleReceiveMessage);
  }, [socket, activeChat]);

  // ---------------- Initial load ----------------
  useEffect(() => {
    fetchConversations();
  }, []);

  // ---------------- Auto-open chat ----------------
  useEffect(() => {
    if (receiverId && conversations.length > 0) {
      const partner = conversations.find((c) => c.user._id === receiverId);
      if (partner) {
        setActiveChat(partner);
        fetchMessages(partner.user._id);
      }
    }
  }, [receiverId, conversations]);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-1/3 border-r bg-white flex flex-col">
        <div className="p-4 border-b font-bold text-lg bg-gray-200">Chats</div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <p className="text-gray-500 p-4">No conversations yet.</p>
          ) : (
            conversations.map((c) => (
              <div
                key={c.user._id}
                className={`p-3 cursor-pointer border-b hover:bg-gray-100 ${
                  activeChat?.user._id === c.user._id ? "bg-blue-100" : ""
                }`}
                onClick={() => {
                  setActiveChat(c);
                  fetchMessages(c.user._id);
                  navigate(`/chat?seller=${c.user._id}`);
                }}
              >
                <p className="font-semibold">
                  {c.user.username || c.user.email}
                </p>
                <p className="text-sm text-gray-600 truncate">
                  {c.lastMessage}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className="w-2/3 flex flex-col">
        {activeChat ? (
          <>
            {/* Header */}
            <div className="p-4 border-b bg-gray-200 flex items-center">
              <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center mr-3">
                {(activeChat.user.username || activeChat.user.email)[0]
                  .toUpperCase()}
              </div>
              <div>
                <p className="font-bold">
                  {activeChat.user.username || activeChat.user.email}
                </p>
                <p className="text-sm text-gray-600">Online</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
              {messages.map((msg, idx) => {
                const senderId = msg.sender?._id || msg.sender;
                return (
                  <div
                    key={msg._id || idx}
                    className={`mb-2 flex ${
                      senderId === userId ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`p-2 rounded-lg max-w-xs ${
                        senderId === userId
                          ? "bg-green-500 text-white"
                          : "bg-white border"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t flex bg-white">
              <input
                type="text"
                placeholder="Type a message..."
                className="flex-1 border rounded-full px-4 py-2 mr-2"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              />
              <button
                onClick={sendMessage}
                className="bg-green-500 text-white px-4 py-2 rounded-full"
              >
                Send
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Select a conversation to start chatting
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatRoom;
