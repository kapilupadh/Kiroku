import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search } from "lucide-react";
import {
  getAnimeData,
  getUserLibrary,
  getBrowseSections,
  getAnimeByGenre,
} from "../services/animeService";
import AnimeGrid from "../components/AnimeGrid";
import AnimeRow from "../components/AnimeRow";
import useDebounce from "../hooks/useDebounce";

const CATEGORIES = [
  { id: "all", label: "All Sections" },
  { id: "airing", label: "Top Airing" },
  { id: "upcoming", label: "Upcoming" },
  { id: "popular", label: "All Time Popular" },
  { id: "movie", label: "Movies" },
  { id: "10", label: "Fantasy" },
  { id: "1", label: "Action" },
  { id: "22", label: "Romance" },
  { id: "36", label: "Slice of Life" },
  { id: "14", label: "Horror" },
  { id: "30", label: "Sports" },
  { id: "24", label: "Sci-Fi" },
  { id: "41", label: "Suspense" },
];

// Receive selectedId to pass it down to the grid
export default function Dashboard({
  onAnimeSelect,
  searchQuery,
  setSearchQuery,
  selectedId,
  activeTab,
  userId,
}) {
  const [animeList, setAnimeList] = useState([]);
  const [browseSections, setBrowseSections] = useState({});
  const [selectedGenre, setSelectedGenre] = useState("all"); // 'all' or genreId
  const [loading, setLoading] = useState(true);

  const debounceSearch = useDebounce(searchQuery, 500);

  // RESET Genre when tab changes
  useEffect(() => {
    if (activeTab !== "Browse") setSelectedGenre("all");
  }, [activeTab]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      let data = [];

      // RESET STATES based on tab
      if (activeTab === "Browse") {
        if (selectedGenre === "all") {
          // OVERVIEW MODE
          const sections = await getBrowseSections();
          setBrowseSections(sections);
          setAnimeList([]);
        } else {
          // DEEP DIVE MODE
          const genreData = await getAnimeByGenre(selectedGenre);
          setAnimeList(genreData);
          setBrowseSections({});
        }
      } else if (activeTab === "My List") {
        if (userId) {
          // Fetch User Library
          data = await getUserLibrary(userId);
          // Client-side filtering
          if (debounceSearch) {
            data = data.filter((anime) =>
              anime.title.toLowerCase().includes(debounceSearch.toLowerCase()),
            );
          }
          setAnimeList(data);
          setBrowseSections({});
        } else {
          setAnimeList([]);
        }
      } else {
        // Default Trending / Search behavior
        data = await getAnimeData(debounceSearch);
        setAnimeList(data);
        setBrowseSections({});
      }

      setLoading(false);
    };

    loadData();
  }, [debounceSearch, activeTab, userId, selectedGenre]);

  return (
    <div className="min-h-screen p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 border-b border-zinc-800 pb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
                {activeTab === "My List"
                  ? "Personal Archive"
                  : activeTab === "Browse"
                    ? "Explore Database"
                    : searchQuery
                      ? `Results`
                      : "Trending Now"}
              </h1>
              <p className="text-sm text-zinc-500">
                {activeTab === "Browse"
                  ? selectedGenre === "all"
                    ? "Curated sections by category"
                    : `Showing ${CATEGORIES.find((c) => c.id === selectedGenre)?.label || "Category"}`
                  : `${animeList.length} records found`}
              </p>
            </div>

            {/* Middle Search - Only show if NOT browse or if in deep dive?? Use Search for all tabs? */}
            <div className="relative flex-1 max-w-md mx-4">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Search Database..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 rounded-md border border-zinc-800 bg-zinc-900/50 pl-10 pr-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-700 transition-all font-mono"
              />
            </div>

            <div className="hidden h-9 justify-end items-center rounded-md px-4 text-xs font-medium text-zinc-400 md:flex uppercase tracking-widest">
              {searchQuery ? "Sort: Relevance" : "Sort: Popularity"}
            </div>
          </div>

          {/* CATEGORY PILLS - Only visible in BROWSE tab */}
          {activeTab === "Browse" && (
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-6 px-6 md:mx-0 md:px-0">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedGenre(cat.id)}
                  className={`
                            px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all border
                            ${
                              selectedGenre === cat.id
                                ? "bg-zinc-100 text-zinc-950 border-zinc-100 scale-105"
                                : "bg-zinc-900/50 text-zinc-500 border-zinc-800 hover:border-zinc-600 hover:text-zinc-300"
                            }
                        `}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          )}
        </header>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-64 items-center justify-center text-zinc-500"
            >
              <div className="flex flex-col items-center gap-4">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-100" />
                <span className="text-[10px] uppercase tracking-[0.2em] font-medium text-zinc-400">
                  {searchQuery ? "Searching Records" : "Fetching Data"}
                </span>
              </div>
            </motion.div>
          ) : activeTab === "Browse" && selectedGenre === "all" ? (
            // BROWSE OVERVIEW (ROWS)
            <motion.div
              key="browse-rows"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="space-y-2"
            >
              {Object.entries(browseSections).map(([title, list]) => (
                <AnimeRow
                  key={title}
                  title={title}
                  animeList={list}
                  onAnimeSelect={onAnimeSelect}
                  selectedId={selectedId}
                />
              ))}
            </motion.div>
          ) : Array.isArray(animeList) && animeList.length > 0 ? (
            // STANDARD GRID RENDER (Trending, Search, My List, Deep Dive)
            <motion.div
              key={debounceSearch || selectedGenre || "grid"}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <AnimeGrid
                animeList={animeList}
                onAnimeClick={onAnimeSelect}
                selectedId={selectedId}
              />
            </motion.div>
          ) : (
            // EMPTY STATE
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/50 text-center"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 text-zinc-500">
                <Search size={20} />
              </div>
              <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-widest">
                No Matches Found
              </h3>
              <p className="mt-1 text-xs text-zinc-500">
                Try adjusting your search or category filter.
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedGenre("all");
                }}
                className="mt-6 text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
              >
                Clear Filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
