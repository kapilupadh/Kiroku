import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star } from "lucide-react";

// --- COMPONENTS ---
import AppLayout from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Fandom from "./pages/Fandom";
import AuthForm from "./components/auth/AuthForm"; // Ensure this path is correct

// --- HOOKS ---
import useAuth from "./hooks/useAuth";

// --- SERVICES ---
import {
  getAnimeData,
  getUserLibrary,
  addToLibrary,
  removeFromLibrary,
} from "./services/animeService";

export default function App() {
  // 1. Auth State Management
  const { registerUser, loginUser, logoutUser, resetPassword, getCurrentUser } =
    useAuth();
  const [user, setUser] = useState(null);
  const [authError, setAuthError] = useState("");
  const [isLoading, setIsLoading] = useState(true); // Loading state for initial session check

  // 2. UI State
  const [selectedAnime, setSelectedAnime] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("Trending"); // Default Tab
  const [userLibrary, setUserLibrary] = useState([]); // Array of IDs in library

  // 3. Check for existing session on App Load
  useEffect(() => {
    async function checkSession() {
      const sessionUser = await getCurrentUser();
      if (sessionUser) {
        setUser(sessionUser);
        refreshLibrary(sessionUser.id);
      }
      setIsLoading(false);
    }
    checkSession();
  }, []);

  // Helper to refresh library IDs
  const refreshLibrary = async (userId) => {
    if (!userId) return;
    const library = await getUserLibrary(userId);
    setUserLibrary(library.map((item) => item.id));
  };

  // --- HANDLERS ---
  const handleLogin = async (email, password) => {
    const result = await loginUser(email, password);
    if (result.success) {
      setUser(result.user);
      setAuthError("");
      refreshLibrary(result.user.id);
    } else {
      setAuthError(result.message);
    }
  };

  const handleRegister = async (formData) => {
    const result = await registerUser(formData);
    if (result.success) {
      setUser(result.user);
      setAuthError("");
      setUserLibrary([]); // New user has empty library
    } else {
      setAuthError(result.message);
    }
  };

  const handleResetPassword = async (email) => {
    const result = await resetPassword(email);
    if (!result.success) {
      setAuthError(result.message);
    } else {
      setAuthError("");
    }
    return result;
  };

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
    setSelectedAnime(null);
    setUserLibrary([]);
  };

  const clearSelection = () => setSelectedAnime(null);

  // Toggle Library State
  const toggleLibrary = async (anime) => {
    if (!user) return;

    // Check if in library
    const exists = userLibrary.includes(anime.id);

    // Optimistic Update
    if (exists) {
      setUserLibrary((prev) => prev.filter((id) => id !== anime.id));
      await removeFromLibrary(user.id, anime.id);
    } else {
      setUserLibrary((prev) => [...prev, anime.id]);
      await addToLibrary(user.id, anime);
    }
  };

  // --- RENDER HELPERS ---
  // The Sidebar details panel (Your existing cool UI)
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
          {/* Poster */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl">
            <img
              src={selectedAnime.poster}
              className="w-full aspect-[3/4] object-cover object-top transition-transform duration-700 hover:scale-105"
              alt={selectedAnime.title}
            />
            <motion.button
              whileHover={{
                scale: 1.1,
                backgroundColor: "rgba(9, 9, 11, 0.8)",
              }}
              whileTap={{ scale: 0.9 }}
              onClick={clearSelection}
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
              onClick={() => toggleLibrary(selectedAnime)}
              className={`w-full py-4 mt-2 rounded-lg text-[11px] font-black uppercase tracking-[0.2em] shadow-xl transition-all cursor-pointer ${
                userLibrary.includes(selectedAnime.id)
                  ? "bg-zinc-800 text-zinc-400 hover:bg-red-900/50 hover:text-red-200"
                  : "bg-zinc-100 text-zinc-950 hover:bg-white"
              }`}
            >
              {userLibrary.includes(selectedAnime.id)
                ? "Remove from Kiroku"
                : "Add to Kiroku"}
            </motion.button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );

  // --- LOADING STATE ---
  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-500">
        Initializing Kiroku...
      </div>
    );
  }

  // --- MAIN RENDER ---
  return (
    <>
      {/* AUTH GUARD: If no user, show Login. If user, show AppLayout */}
      {!user ? (
        <div className="min-h-screen bg-zinc-900 text-zinc-100 p-6 flex items-center justify-center">
          <AuthForm
            onLogin={handleLogin}
            onRegister={handleRegister}
            onResetPassword={handleResetPassword}
            errorMessage={authError}
          />
        </div>
      ) : (
        <AppLayout
          user={user}
          onLogout={handleLogout}
          rightSidebar={DetailsPanel}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        >
          {activeTab === "Explore Fandom" ? (
            <Fandom user={user} />
          ) : (
            <Dashboard
              onAnimeSelect={(anime) => setSelectedAnime(anime)}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedId={selectedAnime?.id}
              activeTab={activeTab} // NEW PROP
              userLibraryIds={userLibrary} // NEW PROP (Optional, if dashboard needs to know)
              userId={user.id} // NEW PROP (To fetch library)
            />
          )}
        </AppLayout>
      )}
    </>
  );
}
