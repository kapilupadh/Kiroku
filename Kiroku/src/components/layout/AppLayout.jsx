import React from "react";
import Navbar from "../Navbar";

export default function AppLayout({
  children,
  rightSidebar,
  user,
  onLogout,
  activeTab,
  setActiveTab,
  showChat,
  onToggleChat,
}) {
  return (
    /* h-screen: Locks height to viewport 
       overflow-hidden: Kills the global browser scrollbar */
    <div className="flex h-screen flex-col bg-zinc-950 text-zinc-100 overflow-hidden">
      <Navbar
        user={user}
        onLogout={onLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        showChat={showChat}
        onToggleChat={onToggleChat}
      />

      <div className="mx-auto grid w-full max-w-1600px flex-1 grid-cols-12 overflow-hidden">
        {/* LEFT SIDEBAR (Future) */}
        <aside className="hidden border-r border-zinc-900 xl:col-span-2 xl:block h-full overflow-hidden">
          {/* ... */}
        </aside>

        {/* MIDDLE CONTENT: Independent Scroll */}
        <main className="col-span-12 border-r border-zinc-900 bg-zinc-950 lg:col-span-7 xl:col-span-7 h-full overflow-y-auto scrollbar-hide">
          <div className="p-6 md:p-10">{children}</div>
        </main>

        {/* RIGHT SIDEBAR: Independent Scroll */}
        <aside className="relative hidden bg-zinc-950/30 lg:col-span-3 lg:block h-full overflow-y-auto scrollbar-hide border-l border-zinc-900">
          <div className="p-6">{rightSidebar}</div>
        </aside>
      </div>
    </div>
  );
}
