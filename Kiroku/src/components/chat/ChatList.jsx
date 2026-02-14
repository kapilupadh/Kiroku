import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Plus, Search } from "lucide-react";
import { useSocket } from "../../context/SocketContext";
import { getConversations } from "../../services/chatService";

export default function ChatList({ onSelectConversation, activeId, user }) {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const socket = useSocket();

  const fetchConvos = async () => {
    try {
      const data = await getConversations();
      setConversations(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchConvos();
    }
  }, [user]);

  // Listen for new messages to update preview
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (msg) => {
      // Check if we already have this conversation in list
      // If yes, update lastMessage and move to top
      // If no, re-fetch (simplest for now)
      fetchConvos();
    };

    socket.on("receive_message", handleNewMessage);

    return () => {
      socket.off("receive_message", handleNewMessage);
    };
  }, [socket]);

  return (
    <div className="h-full flex flex-col">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xs font-black uppercase tracking-widest text-zinc-500">
          Encrypted Channels
        </h2>
        <button className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800 text-zinc-400 hover:bg-emerald-500 hover:text-white transition-colors">
          <Plus size={14} />
        </button>
      </div>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-zinc-900/50 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="flex-1 space-y-2 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-800">
          {conversations.length === 0 ? (
            <div className="text-center py-10 text-zinc-600 text-xs">
              No active signals.
            </div>
          ) : (
            conversations.map((convo) => {
              const other = convo.participants[0]; // Assuming 1-on-1 for now
              if (!other) return null;

              return (
                <motion.button
                  key={convo.id}
                  onClick={() => onSelectConversation(convo)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`w-full p-3 rounded-xl border text-left transition-all ${
                    activeId === convo.id
                      ? "bg-zinc-800/80 border-emerald-500/30 shadow-lg shadow-emerald-900/10"
                      : "bg-zinc-900/30 border-transparent hover:bg-zinc-800/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="h-10 w-10 rounded-full bg-zinc-800 overflow-hidden flex items-center justify-center text-xs font-bold text-zinc-500">
                        {other.avatar ? (
                          <img
                            src={other.avatar}
                            alt={other.username}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          other.username[0].toUpperCase()
                        )}
                      </div>
                      <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-zinc-950" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="font-bold text-sm text-zinc-200 truncate">
                          {other.username}
                        </span>
                        <span className="text-[10px] text-zinc-600">
                          {new Date(convo.updatedAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 truncate font-mono">
                        {convo.lastMessage || (
                          <span className="text-zinc-700 italic">
                            Encrypted...
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </motion.button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
