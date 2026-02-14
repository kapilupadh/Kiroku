import React from "react";
import { motion } from "framer-motion";
import { Search, Bell, User, LogOut, MessageSquare } from "lucide-react";

// Added searchQuery and setSearchQuery to the props
// Added activeTab and setActiveTab to props. Search bar moved to Dashboard.
export default function Navbar({
  user,
  onLogout,
  activeTab,
  setActiveTab,
  showChat,
  onToggleChat,
}) {
  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      className="sticky top-0 z-50 w-full border-b border-zinc-800 bg-zinc-950/75 backdrop-blur-xl"
    >
      <div className="container mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        {/* LEFT SECTION */}
        <div className="flex items-center gap-8">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 font-bold tracking-tighter cursor-pointer"
          >
            <span className="text-md">Kiroku</span>
          </motion.div>

          <div className="hidden items-center gap-5 text-xs font-medium text-zinc-400 md:flex">
            {["Browse", "My List", "Trending", "Explore Fandom"].map((item) => (
              <button
                key={item}
                onClick={() => setActiveTab(item)}
                className={`relative transition-colors ${
                  activeTab === item
                    ? "text-zinc-100 font-bold"
                    : "hover:text-zinc-200"
                }`}
              >
                {item}
                {activeTab === item && (
                  <motion.div
                    layoutId="navbar-tab"
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-zinc-100 rounded-full"
                    transition={{ duration: 0.2 }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT SECTION */}
        <div className="flex items-center gap-4">
          {/* Search Input - NOW CONNECTED */}
          {/* Search Input - REMOVED (Moved to Dashboard) */}

          <div className="flex items-center gap-3 border-l border-zinc-800 pl-4">
            <motion.button
              onClick={() => onToggleChat?.()}
              className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                showChat
                  ? "text-emerald-400 bg-emerald-500/10"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              <MessageSquare size={16} />
            </motion.button>

            <motion.button className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition-colors hover:text-amber-200">
              <Bell size={16} />
            </motion.button>
            <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/50 p-1 pr-2">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-zinc-800 text-zinc-300">
                <User size={14} />
              </div>
              <span className="text-[10px] font-semibold text-zinc-200 uppercase tracking-wider">
                {user?.user_metadata?.first_name || "GUEST"}
              </span>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onLogout}
                className="ml-1 text-zinc-500 hover:text-red-400 transition-colors cursor-pointer"
              >
                <LogOut size={14} />
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
