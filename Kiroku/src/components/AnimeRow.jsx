import React, { useRef } from "react";
import { motion } from "framer-motion";
import AnimeCard from "./AnimeCard";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function AnimeRow({
  title,
  animeList,
  onAnimeSelect,
  selectedId,
}) {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const { current } = scrollRef;
      const scrollAmount = direction === "left" ? -800 : 800;
      current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  if (!animeList || animeList.length === 0) return null;

  return (
    <div className="space-y-4 mb-12">
      <div className="flex items-center justify-between px-2">
        <h2 className="text-xl font-bold text-zinc-100 tracking-tight">
          {title}
        </h2>

        {/* Scroll Controls */}
        <div className="hidden md:flex gap-2">
          <button
            onClick={() => scroll("left")}
            className="h-8 w-8 flex items-center justify-center rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700 transition-colors"
            aria-label="Scroll left"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => scroll("right")}
            className="h-8 w-8 flex items-center justify-center rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700 transition-colors"
            aria-label="Scroll right"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-6 scrollbar-hide snap-x snap-mandatory -mx-6 px-6 md:-mx-10 md:px-10"
      >
        {animeList.map((anime, index) => (
          <motion.div
            key={anime.id}
            className="flex-none snap-start"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
            viewport={{ once: true }}
          >
            {/* reusing AnimeCard but constraining width */}
            <div className="w-[160px] md:w-[200px]">
              <AnimeCard
                anime={anime}
                index={index}
                onSelect={onAnimeSelect}
                isSelected={selectedId === anime.id}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
