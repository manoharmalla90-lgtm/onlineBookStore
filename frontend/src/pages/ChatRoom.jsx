import React, { useEffect, useState, useRef, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSocket } from "../SocketContext";
import { API } from "../utils/api";

const ChatRoom = () => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [conversationId, setConversationId] = useState(null);
  const [loading, setLoading] = useState(true);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();
  const socket = useSocket();

  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("token");

  const queryParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const sellerId = queryParams.get("seller");
  const productId = queryParams.get("product");

  // Guard: Missing required params
  if (!sellerId || !productId) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-red-500 font-semibold">
          Missing seller or product information. Please check the link or try again.
        </div>
      </div>
    );
  }

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const getOrCreateConversation = async () => {
      setLoading(true);
      try {
        const res = await API.post(
          "/conversations/find-or-create",
          { sellerId, productId },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!res.data._id) {
          console.warn("No conversationId from server in response.data");
          return;
        }
        setConversationId(res.data._id);
        socket?.emit("joinConversation", res.data._id);
        fetchMessages(res.data._id);
      } catch (err) {
        console.error("Error getting conversation:", err);
      } finally {
        setLoading(false);
      }
    };
    getOrCreateConversation();
  }, [sellerId, productId, socket, token]);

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

  useEffect(() => {
    if (!socket || !conversationId) return;
    const handleReceiveMessage = (msg) => {
      const conv = msg.conversation?._id || msg.conversation || msg.conversationId;
      if (conv === conversationId) {
        setMessages((prev) => [...prev, msg]);
      }
    };
    socket.on("receiveMessage", handleReceiveMessage);
    return () => socket.off("receiveMessage", handleReceiveMessage);
  }, [socket, conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!newMessage.trim()) return;
    if (!conversationId || !sellerId || !productId || !socket) return;

    socket.emit("sendMessage", {
      receiver: sellerId,
      productId,
      content: newMessage,
      conversationId,
    });
    setNewMessage("");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-gray-600 font-medium">Loading chat...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-gray-100">
      <div className="p-4 border-b font-bold text-lg bg-gray-200">Chat with Seller</div>
      <div className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col">
        {messages.map((msg, idx) => (
          <div
            key={msg._id || `${msg.sender?._id}-${idx}`}
            className={`mb-2 flex ${msg.sender?._id === userId ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`p-2 rounded-lg max-w-xs ${
                msg.sender?._id === userId ? "bg-green-500 text-white" : "bg-white border"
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
          ref={inputRef}
          type="text"
          placeholder="Type a message..."
          className="flex-1 border rounded-full px-4 py-2 mr-2"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button onClick={sendMessage} className="bg-green-500 text-white px-4 py-2 rounded-full">
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatRoom;