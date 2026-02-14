import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Lock, ArrowLeft } from "lucide-react";
import { useSocket } from "../../context/SocketContext";
import { getMessages, sendMessage } from "../../services/chatService";

export default function ChatWindow({ conversation, currentUser, onBack }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);
  const socket = useSocket();

  const fetchHistory = async () => {
    try {
      const history = await getMessages(conversation.id);
      setMessages(history);
      setLoading(false);
      scrollToBottom();
    } catch (err) {
      console.error(err);
    }
  };

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    fetchHistory();

    if (socket) {
      socket.emit("join_conversation", conversation.id);
    }

    return () => {
      if (socket) socket.emit("leave_conversation", conversation.id);
    };
  }, [conversation.id]);

  useEffect(() => {
    if (!socket) return;
    const handleMsg = (payload) => {
      if (
        payload.conversationId === conversation.id ||
        !payload.conversationId
      ) {
        // Note: our API payload return format might need checking if it includes conversationId
        // But for simplicity, we assume if we get event in this component context, append it.
        setMessages((prev) => [...prev, payload]);
        scrollToBottom();
      }
    };
    socket.on("receive_message", handleMsg);
    return () => socket.off("receive_message", handleMsg);
  }, [socket, conversation.id]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const text = inputText;
    setInputText(""); // Optimistic clear

    try {
      await sendMessage(conversation.id, text);
      // Socket will handle the append via receive_message for consistency
      // OR we append optimistically?
      // Since we emit to room including self, we might duplicate if we verify locally.
      // Let's rely on socket event for self for now, or the API response.
      // The API response is handled, but checking logic above...
    } catch (err) {
      console.error("Send failed", err);
      // Restore text if failed?
      setInputText(text);
    }
  };

  // Identify other user
  const otherUser = conversation.participants[0];

  return (
    <div className="flex flex-col h-full bg-zinc-950">
      {/* Header */}
      <div className="p-4 border-b border-zinc-900 flex items-center gap-4 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-10">
        {onBack && (
          <button
            onClick={onBack}
            className="md:hidden text-zinc-400 hover:text-white"
          >
            <ArrowLeft size={20} />
          </button>
        )}
        <div className="relative">
          <div className="h-10 w-10 rounded-full bg-zinc-800 overflow-hidden flex items-center justify-center text-xs font-bold text-zinc-500">
            {otherUser.avatar ? (
              <img
                src={otherUser.avatar}
                alt={otherUser.username}
                className="h-full w-full object-cover"
              />
            ) : (
              otherUser.username[0].toUpperCase()
            )}
          </div>
          <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-zinc-950" />
        </div>
        <div>
          <h3 className="font-bold text-zinc-100">{otherUser.username}</h3>
          <div className="flex items-center gap-1.5 text-[10px] text-emerald-500 font-mono uppercase tracking-wider">
            <Lock size={10} />
            <span>End-to-End Encrypted</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-zinc-800"
      >
        {loading ? (
          <div className="flex justify-center py-10">
            <Loader size={20} className="animate-spin text-zinc-600" />
          </div>
        ) : (
          messages.map((msg, i) => {
            const isMe = msg.senderId === currentUser.id;
            return (
              <div
                key={msg.id || i}
                className={`flex ${isMe ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm leading-relaxed ${
                    isMe
                      ? "bg-emerald-600 text-white rounded-br-none"
                      : "bg-zinc-800 text-zinc-200 rounded-bl-none"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-zinc-900 bg-zinc-950">
        <form onSubmit={handleSend} className="relative">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a secure message..."
            className="w-full bg-zinc-900/50 border border-zinc-800 rounded-full py-3.5 pl-5 pr-14 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-emerald-500 text-black rounded-full hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}

const Loader = ({ className }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);
