import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star } from "lucide-react";

// --- COMPONENTS ---
import AppLayout from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Fandom from "./pages/Fandom";

import AuthForm from "./components/auth/AuthForm";
import ChatList from "./components/chat/ChatList";
import ChatWindow from "./components/chat/ChatWindow";
import DetailsPanel from "./components/DetailsPanel";
import ErrorBoundary from "./components/ErrorBoundary";

// --- HOOKS ---
import useAuth from "./hooks/useAuth";

// --- SERVICES ---
import {
  getAnimeData,
  getUserLibrary,
  addToLibrary,
  removeFromLibrary,
} from "./services/animeService";

import { startConversation, getConversation } from "./services/chatService"; // Import chat functions

export default function App() {
  // 1. Auth State Management
  const {
    registerUser,
    loginUser,
    logoutUser,
    resetPassword,
    confirmReset,
    getCurrentUser,
  } = useAuth();
  const [user, setUser] = useState(null);
  const [authError, setAuthError] = useState("");
  const [isLoading, setIsLoading] = useState(true); // Loading state for initial session check

  // 2. UI State
  const [selectedAnime, setSelectedAnime] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("Trending"); // Default Tab
  const [userLibrary, setUserLibrary] = useState([]); // Array of IDs in library

  // Chat State
  const [showChat, setShowChat] = useState(false);
  const [activeConversation, setActiveConversation] = useState(null);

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

  const handleConfirmReset = async (email, otp, newPassword) => {
    const result = await confirmReset(email, otp, newPassword);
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
    setShowChat(false);
    setActiveConversation(null);
  };

  const clearSelection = () => setSelectedAnime(null);

  // ... inside App component ...

  // Toggle/Update Library State (Updated for Options)
  const handleToggleLibrary = async (
    anime,
    options = {},
    isRemoving = false,
  ) => {
    if (!user) return;

    if (isRemoving) {
      setUserLibrary((prev) => prev.filter((id) => id !== anime.id));
      await removeFromLibrary(user.id, anime.id);
    } else {
      // Optimistic add if new
      if (!userLibrary.includes(anime.id)) {
        setUserLibrary((prev) => [...prev, anime.id]);
      }
      // Upsert (Add or Update)
      try {
        await addToLibrary(user.id, anime, options);
      } catch (err) {
        console.error("Failed to add to library", err);
        alert(`Failed to save to library: ${err.message}`);
        // Revert optimistic update
        if (!userLibrary.includes(anime.id)) {
          setUserLibrary((prev) => prev.filter((id) => id !== anime.id));
        }
      }
    }
  };

  const toggleChat = () => {
    setShowChat((prev) => !prev);
    if (showChat) {
      // Closing
      setActiveConversation(null);
    }
  };

  const handleStartChat = async (targetUserId) => {
    try {
      // 1. Create or Get conversation ID
      const { id } = await startConversation(targetUserId);
      // 2. Fetch full details for ChatWindow
      const conversation = await getConversation(id);
      // 3. Open Chat UI
      setActiveConversation(conversation);
      setShowChat(true);
    } catch (err) {
      console.error("Failed to start chat", err);
    }
  };

  // Right Sidebar Logic
  let RightSidebarContent = null;

  if (showChat) {
    if (activeConversation) {
      RightSidebarContent = (
        <ChatWindow
          conversation={activeConversation}
          currentUser={user} // Pass user (not null here due to auth guard)
          onBack={() => setActiveConversation(null)}
        />
      );
    } else {
      RightSidebarContent = (
        <ChatList
          user={user}
          activeId={activeConversation?.id}
          onSelectConversation={(convo) => setActiveConversation(convo)}
        />
      );
    }
  } else {
    // Render the new DetailsPanel Component
    RightSidebarContent = (
      <DetailsPanel
        selectedAnime={selectedAnime}
        onClose={clearSelection}
        userLibrary={userLibrary}
        onToggleLibrary={handleToggleLibrary}
      />
    );
  }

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
            onConfirmReset={handleConfirmReset}
            errorMessage={authError}
          />
        </div>
      ) : (
        <AppLayout
          user={user}
          onLogout={handleLogout}
          rightSidebar={RightSidebarContent}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          showChat={showChat}
          onToggleChat={toggleChat}
        >
          {activeTab === "Explore Fandom" ? (
            <Fandom user={user} onStartChat={handleStartChat} />
          ) : (
            <ErrorBoundary>
              <Dashboard
                onAnimeSelect={(anime) => setSelectedAnime(anime)}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                selectedId={selectedAnime?.id}
                activeTab={activeTab} // NEW PROP
                userLibraryIds={userLibrary} // NEW PROP (Optional, if dashboard needs to know)
                userId={user.id} // NEW PROP (To fetch library)
              />
            </ErrorBoundary>
          )}
        </AppLayout>
      )}
    </>
  );
}
