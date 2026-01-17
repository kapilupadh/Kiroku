import React from 'react';
import { Star, Clock, Tv, Play, Info } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AnimeDetails({ anime }) {
  if (!anime) return null;

  return (
    <div className="space-y-6">
      {/* 1. Large Feature Image */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative aspect-video overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900"
      >
        <img src={anime.poster} alt={anime.title} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-transparent" />
      </motion.div>

      {/* 2. Title & Global Stats */}
      <div className="space-y-2">
        <h2 className="text-xl font-bold tracking-tight text-zinc-100 leading-tight">
          {anime.title}
        </h2>
        <div className="flex items-center gap-4 text-xs font-medium text-zinc-500">
          <span className="flex items-center gap-1 text-yellow-500">
            <Star size={12} fill="currentColor" /> {anime.rating}
          </span>
          <span className="flex items-center gap-1"><Tv size={12} /> {anime.episodes} Episodes</span>
          <span className="flex items-center gap-1"><Clock size={12} /> {anime.duration?.split(' ')[0]}m</span>
        </div>
      </div>

      {/* 3. Categories (Pills) */}
      <div className="flex flex-wrap gap-2">
        {anime.categories?.map(genre => (
          <span key={genre} className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            {genre}
          </span>
        ))}
      </div>

      {/* 4. Synopsis (The "Description" you wanted) */}
      <div className="space-y-2 border-t border-zinc-900 pt-6">
        <div className="flex items-center gap-2 text-zinc-100">
          <Info size={14} className="text-sky-500" />
          <span className="text-xs font-bold uppercase tracking-widest">Synopsis</span>
        </div>
        <p className="text-sm leading-relaxed text-zinc-400">
          {anime.synopsis || "No description available for this record."}
        </p>
      </div>

      {/* 5. Future Action Button */}
      <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-100 py-3 text-xs font-bold text-zinc-950 transition-transform active:scale-[0.98]">
        <Play size={14} fill="currentColor" />
        ADD TO MY LIST
      </button>
    </div>
  );
}