import React, { useEffect, useState, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useSocket } from "../SocketContext";
import { API } from "../utils/api";

const ChatRoom = () => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);

  const location = useLocation();
  const socket = useSocket();

  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("token");

  const queryParams = new URLSearchParams(location.search);
  const sellerId = queryParams.get("seller");
  const productId = queryParams.get("product");

  const [conversationId, setConversationId] = useState(null);

  // Find or create conversation for buyer-seller-product
  const getOrCreateConversation = async () => {
    try {
      const res = await API.post(
        "/conversations/find-or-create",
        { sellerId, productId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setConversationId(res.data._id);
      socket?.emit("joinConversation", res.data._id);
      fetchMessages(res.data._id);
    } catch (err) {
      console.error("Error getting conversation:", err);
    }
  };

  // Fetch messages for conversation
  const fetchMessages = async (convId) => {
    if (!convId) return;
    try {
      const res = await API.get(`/messages/conversation/${convId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages(res.data || []);
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  // Send message
  const sendMessage = async () => {
    if (!newMessage.trim() || !conversationId) return;

    try {
      const res = await API.post(
        "/messages",
        {
          receiver: sellerId,
          productId,
          content: newMessage,
          conversationId,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessages((prev) => [...prev, res.data]);
      setNewMessage("");
      socket?.emit("sendMessage", res.data);
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  useEffect(() => {
    if (sellerId && productId) {
      getOrCreateConversation();
    }
  }, [sellerId, productId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (msg) => {
      if (msg.conversation === conversationId) {
        setMessages((prev) => [...prev, msg]);
      }
    };

    socket.on("receiveMessage", handleReceiveMessage);

    return () => {
      socket.off("receiveMessage", handleReceiveMessage);
    };
  }, [socket, conversationId]);

  return (
    <div className="flex h-screen flex-col bg-gray-100">
      <div className="p-4 border-b font-bold text-lg bg-gray-200">
        Chat with Seller
      </div>
      <div className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col">
        {messages.map((msg, idx) => (
          <div
            key={msg._id || idx}
            className={`mb-2 flex ${
              msg.sender._id === userId ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`p-2 rounded-lg max-w-xs ${
                msg.sender._id === userId
                  ? "bg-green-500 text-white"
                  : "bg-white border"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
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
    </div>
  );
};

export default ChatRoom;
