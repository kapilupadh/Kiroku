import React, { useState } from 'react';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import { motion, AnimatePresence } from "framer-motion"; // Added AnimatePresence for sexy sidebar transitions
import { X, Star } from "lucide-react";

export default function App() {
  const [selectedAnime, setSelectedAnime] = useState(null);
  
  // NEW: Search State
  const [searchQuery, setSearchQuery] = useState(""); 
  
  const [user, setUser] = useState({ firstName: "KIROKU_DEV" });
  
  const handleLogout = () => setUser(null);
  const clearSelection = () => setSelectedAnime(null);

  const DetailsPanel = (
    <AnimatePresence mode="wait">
      {selectedAnime ? (
        <motion.div 
          key={selectedAnime.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          className="space-y-6"
        >
          {/* 1. Fixed Poster Container */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl">
            <img 
              src={selectedAnime.poster} 
              className="w-full aspect-[3/4] object-cover object-top transition-transform duration-700 hover:scale-105" 
              alt={selectedAnime.title}
            />

            <motion.button 
              whileHover={{ scale: 1.1, backgroundColor: "rgba(9, 9, 11, 0.8)" }}
              whileTap={{ scale: 0.9 }}
              onClick={clearSelection}
              className="absolute top-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700/50 bg-zinc-950/40 text-zinc-100 backdrop-blur-md transition-all hover:border-zinc-500 cursor-pointer"
            >
              <X size={16} strokeWidth={2.5} />
            </motion.button>
          </div>
          
          {/* 2. Content Area */}
          <div className="space-y-4 px-1">
            <div className="space-y-2">
              <h2 className="text-xl font-bold tracking-tight text-zinc-100 leading-tight">
                {selectedAnime.title}
              </h2>
              <div className="flex items-center gap-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                <span className="flex items-center gap-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                  {selectedAnime.status}
                </span>
                <span>•</span>
                <span className="text-yellow-500 flex items-center gap-1">
                   <Star size={10} fill="currentColor" /> {selectedAnime.rating}
                </span>
              </div>
            </div>

            <div className="space-y-3 border-t border-zinc-900 pt-5">
              <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em]">Synopsis</p>
              <p className="text-sm text-zinc-400 leading-relaxed font-medium">
                {selectedAnime.synopsis || "No data available for this entry."}
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.02, backgroundColor: "#ffffff" }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-4 mt-2 rounded-lg bg-zinc-100 text-zinc-950 text-[11px] font-black uppercase tracking-[0.2em] shadow-xl transition-all cursor-pointer"
            >
              Add to Kiroku
            </motion.button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );

  return (
    <AppLayout
      user={user}
      onLogout={handleLogout}
      rightSidebar={DetailsPanel}
      // NEW: Passing search props to the layout (so the Navbar can use them)
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
    >
      <Dashboard 
        onAnimeSelect={(anime) => setSelectedAnime(anime)} 
        searchQuery={searchQuery} // Passing query to dashboard to filter/fetch
        selectedId={selectedAnime?.id}
      />
    </AppLayout>
  );
}