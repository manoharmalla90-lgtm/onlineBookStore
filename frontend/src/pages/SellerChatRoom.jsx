import React, { useEffect, useState, useRef } from "react";
import { useSocket } from "../SocketContext";
import { API } from "../utils/api";

const SellerChatRoom = () => {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const socket = useSocket();

  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("token");
  const messagesEndRef = useRef(null);

  // Fetch seller's conversations
  const fetchConversations = async () => {
    try {
      const res = await API.get("/messages/conversations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setConversations(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setConversations([]);
      console.error("Error fetching conversations:", err);
    }
  };

  // Fetch messages for active conversation
  const fetchMessages = async (convId) => {
    if (!convId) return;
    try {
      const res = await API.get(`/messages/conversation/${convId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages(res.data || []);
    } catch (err) {
      console.error("Error fetching messages:", err);
      setMessages([]);
    }
  };

  // Select conversation (buyer) to chat with
  const selectConversation = (conv) => {
    setActiveConversation(conv);
    fetchMessages(conv._id);
    socket?.emit("joinConversation", conv._id);
  };

  // Send message
  const sendMessage = async () => {
    if (!newMessage.trim() || !activeConversation) return;
    try {
      const res = await API.post(
        "/messages",
        {
          receiver:
            activeConversation.buyer._id === userId
              ? activeConversation.seller._id
              : activeConversation.buyer._id,
          content: newMessage,
          conversationId: activeConversation._id,
          productId: activeConversation.product._id,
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
    fetchConversations();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!socket) return;
    const handleReceiveMessage = (msg) => {
      if (
        activeConversation &&
        msg.conversation === activeConversation._id
      ) {
        setMessages((prev) => [...prev, msg]);
      }
    };
    socket.on("receiveMessage", handleReceiveMessage);
    return () => socket.off("receiveMessage", handleReceiveMessage);
  }, [socket, activeConversation]);

  return (
    <div className="flex h-screen">
      <div className="w-1/3 border-r bg-white flex flex-col">
        <div className="p-4 border-b font-bold text-lg">Chats</div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-4 text-gray-500">No buyers yet.</div>
          ) : (
            conversations.map((conv, idx) => {
              const buyer = conv.buyer;
              return (
                <div
                  key={`${conv._id}-${idx}`}
                  className={`p-3 cursor-pointer border-b hover:bg-gray-100 ${
                    activeConversation?._id === conv._id
                      ? "bg-blue-100"
                      : ""
                  }`}
                  onClick={() => selectConversation(conv)}
                >
                  <p className="font-semibold">
                    Buyer: {buyer.username || buyer.email}
                  </p>
                  <p className="text-sm text-gray-600 truncate">
                    Product: {conv.product?.name || "N/A"}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </div>
      <div className="w-2/3 flex flex-col bg-gray-100 p-4">
        {activeConversation ? (
          <>
            <div className="mb-3 font-bold text-xl">
              Chat with{" "}
              {activeConversation.buyer.username || activeConversation.buyer.email}
            </div>
            <div className="flex-1 overflow-y-auto bg-white p-4 rounded shadow">
              {messages.map((msg, idx) => {
                const senderId = msg.sender?._id || msg.sender;
                return (
                  <div
                    key={msg._id || idx}
                    className={`my-1 p-2 rounded ${
                      senderId === userId
                        ? "bg-green-500 text-white self-end"
                        : "bg-gray-300 self-start"
                    }`}
                    style={{
                      alignSelf: senderId === userId ? "flex-end" : "flex-start",
                    }}
                  >
                    {msg.content}
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
            <div className="mt-3 flex">
              <input
                type="text"
                className="flex-1 border rounded px-4 py-2 mr-2"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Type a message..."
              />
              <button
                className="bg-blue-600 text-white px-4 rounded"
                onClick={sendMessage}
              >
                Send
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Select a buyer to start chatting
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerChatRoom;
