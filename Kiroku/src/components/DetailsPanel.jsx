import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Star,
  BookOpen,
  MessageSquare,
  Globe,
  Lock,
  Save,
} from "lucide-react";

export default function DetailsPanel({
  selectedAnime,
  onClose,
  userLibrary,
  onToggleLibrary,
}) {
  const [showModal, setShowModal] = useState(false);
  const [status, setStatus] = useState("Plan to Watch");
  const [review, setReview] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [score, setScore] = useState(0);

  // Check if anime is in library
  const libraryEntry = userLibrary.find((id) => id === selectedAnime?.id); // Note: userLibrary in App.jsx is just IDs ??
  // Wait, in App.jsx userLibrary is array of IDs: const [userLibrary, setUserLibrary] = useState([]);
  // I need to know the *current* status/review if editing.
  // For now, App.jsx only holds IDs. I might need to fetch full library or pass it down.
  // Simplifying: If in library, we treat as "Edit" but maybe empty fields if we don't have data loaded?
  // Ideally App.jsx should pass full library objects or we fetch specific entry.
  // Given current App.jsx structure, `userLibrary` is just IDs.
  // For this step, I will stick to "Add/Update" logic. If it exists, we overwrite.

  const STATUS_OPTIONS = [
    "Plan to Watch",
    "OnGoing",
    "Completed",
    "Delayed",
    "Dropped",
  ];

  const handleSave = () => {
    onToggleLibrary(selectedAnime, { status, review, isPublic, rating: score });
    setShowModal(false);
  };

  const handleRemove = () => {
    onToggleLibrary(selectedAnime, null, true); // remove flag
    setShowModal(false);
  };

  if (!selectedAnime) return null;

  return (
    <>
      <motion.div
        key={selectedAnime.id}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
        className="space-y-6"
      >
        {/* Poster */}
        <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl">
          <img
            src={selectedAnime.poster}
            className="w-full aspect-3/4 object-cover object-top transition-transform duration-700 hover:scale-105"
            alt={selectedAnime.title}
          />
          <motion.button
            whileHover={{
              scale: 1.1,
              backgroundColor: "rgba(9, 9, 11, 0.8)",
            }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className="absolute top-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700/50 bg-zinc-950/40 text-zinc-100 backdrop-blur-md transition-all hover:border-zinc-500 cursor-pointer"
          >
            <X size={16} strokeWidth={2.5} />
          </motion.button>
        </div>

        {/* Content */}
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
            <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em]">
              Synopsis
            </p>
            <p className="text-sm text-zinc-400 leading-relaxed font-medium">
              {selectedAnime.synopsis || "No data available for this entry."}
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowModal(true)}
            className={`w-full py-4 mt-2 rounded-lg text-[11px] font-black uppercase tracking-[0.2em] shadow-xl transition-all cursor-pointer ${
              userLibrary.includes(selectedAnime.id)
                ? "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                : "bg-zinc-100 text-zinc-950 hover:bg-white"
            }`}
          >
            {userLibrary.includes(selectedAnime.id)
              ? "Edit Kiroku Entry"
              : "Add to Kiroku"}
          </motion.button>
        </div>
      </motion.div>

      {/* MODAL */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl relative"
            >
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 text-zinc-500 hover:text-white"
              >
                <X size={20} />
              </button>

              <h3 className="text-lg font-bold text-zinc-100 mb-6 uppercase tracking-wider">
                Log Entry
              </h3>

              <div className="space-y-5">
                {/* Status */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
                    Status
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {STATUS_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => setStatus(opt)}
                        className={`px-3 py-2 rounded-lg text-xs font-bold transition-all border ${
                          status === opt
                            ? "bg-zinc-100 text-black border-zinc-100"
                            : "bg-zinc-950 text-zinc-500 border-zinc-800 hover:border-zinc-700"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Review */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
                    Review / Thoughts
                  </label>
                  <textarea
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    placeholder="Write your thoughts..."
                    className="w-full h-32 bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600 resize-none"
                  />
                </div>

                {/* Visibility */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
                    Visibility
                  </span>
                  <button
                    onClick={() => setIsPublic(!isPublic)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                      isPublic
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-red-500/10 text-red-400"
                    }`}
                  >
                    {isPublic ? (
                      <>
                        <Globe size={12} /> Public
                      </>
                    ) : (
                      <>
                        <Lock size={12} /> Private
                      </>
                    )}
                  </button>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  {userLibrary.includes(selectedAnime.id) && (
                    <button
                      onClick={handleRemove}
                      className="flex-1 py-3 rounded-lg bg-red-900/20 text-red-400 text-xs font-bold uppercase tracking-widest hover:bg-red-900/30 transition-colors"
                    >
                      Remove
                    </button>
                  )}
                  <button
                    onClick={handleSave}
                    className="flex-2 py-3 rounded-lg bg-zinc-100 text-black text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors flex items-center justify-center gap-2"
                  >
                    <Save size={14} /> Save Entry
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
