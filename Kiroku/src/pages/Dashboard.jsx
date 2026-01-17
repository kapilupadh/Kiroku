import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search } from 'lucide-react'; // FIXED: Added missing Search import
import { getAnimeData } from '../services/animeService'; 
import AnimeGrid from '../components/AnimeGrid';
import useDebounce from '../hooks/useDebounce';

// Receive selectedId to pass it down to the grid
export default function Dashboard({ onAnimeSelect, searchQuery, selectedId }) {
  const [animeList, setAnimeList] = useState([]);
  const [loading, setLoading] = useState(true);

  const debounceSearch = useDebounce(searchQuery, 500);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const data = await getAnimeData(debounceSearch); 
      setAnimeList(data);
      setLoading(false);
    };

    loadData();
  }, [debounceSearch]); 

  return (
    <div className="min-h-screen p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex items-center justify-between border-b border-zinc-800 pb-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
              {searchQuery ? `Results for: ${searchQuery}` : "Trending Now"}
            </h1>
            <p className="text-sm text-zinc-500">
              {searchQuery ? `Found ${animeList.length} matches` : "The most popular anime airing right now."}
            </p>
          </div>
          
          <div className="hidden h-9 items-center rounded-md border border-zinc-800 bg-zinc-900 px-4 text-xs font-medium text-zinc-400 md:flex uppercase tracking-widest">
            {searchQuery ? "Sort: Relevance" : "Sort: Popularity"}
          </div>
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
                   {searchQuery ? "Searching Records" : "Syncing Data"}
                </span>
              </div>
            </motion.div>
          ) : animeList.length > 0 ? (
            <motion.div 
              key={debounceSearch || "trending"} 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <AnimeGrid 
                animeList={animeList}
                onAnimeClick={onAnimeSelect} 
                selectedId={selectedId} // FIXED: Passing selection ID
              />
            </motion.div>
          ) : (
            <motion.div 
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/50 text-center"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 text-zinc-500">
                <Search size={20} />
              </div>
              <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-widest">No Matches Found</h3>
              <p className="mt-1 text-xs text-zinc-500">
                We couldn't find any anime matching "{searchQuery}".
              </p>
              <button 
                onClick={() => onAnimeSelect(null)}
                className="mt-6 text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
              >
                Try another search
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}