import { motion } from "framer-motion";
import { Clock, Tv, Star } from "lucide-react";

// Added 'isSelected' to the props
export default function AnimeCard({ anime, index, onSelect, isSelected }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.04,
        ease: [0.23, 1, 0.32, 1],
      }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(anime)}
      // DYNAMIC CLASS: Changes border and background if 'isSelected' is true
      className={`group relative flex flex-col space-y-3 rounded-xl border p-2 transition-all duration-300 cursor-pointer shadow-2xl
                ${
                  isSelected
                    ? "border-green-500/50 bg-green-500/5 shadow-green-500/10"
                    : "border-zinc-800 bg-zinc-950 hover:border-zinc-700 shadow-black"
                }`}
    >
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-zinc-900">
        <motion.img
          src={anime.poster}
          alt={anime.title}
          whileHover={{ scale: 1.04 }}
          transition={{ duration: 0.6 }}
          className={`h-full w-full object-cover transition-opacity duration-300 
                        ${isSelected ? "opacity-100" : "opacity-90 group-hover:opacity-100"}`}
        />

        {/* Rating Badge */}
        <div
          className={`absolute top-2 right-2 flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold backdrop-blur-md border transition-colors
                    ${isSelected ? "bg-green-500 text-zinc-950 border-green-400" : "bg-zinc-950/80 text-zinc-100 border-zinc-800"}`}
        >
          <Star
            size={10}
            className={
              isSelected ? "fill-zinc-950" : "fill-yellow-500 text-yellow-500"
            }
          />
          <span>{anime.rating || "N/A"}</span>
        </div>

        {/* Selection Indicator Dot */}
        {isSelected && (
          <div className="absolute top-2 left-2 h-2 w-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_#22c55e]" />
        )}

        {/* Status Overlay (Bottom) */}
        <div className="absolute bottom-0 left-0 right-0 p-2 bg-linear-to-t from-black/90 to-transparent">
          <span className="text-[9px] font-bold text-zinc-300 uppercase tracking-wider">
            {anime.status}
          </span>
        </div>
      </div>

      <div className="space-y-2 px-1 pb-1">
        <h3
          className={`line-clamp-1 text-sm font-semibold tracking-tight transition-colors
                    ${isSelected ? "text-green-400" : "text-zinc-100"}`}
        >
          {anime.title}
        </h3>

        <div className="flex items-center gap-3 text-[10px] text-zinc-500 font-medium">
          <div className="flex items-center gap-1">
            <Tv size={10} />
            <span>{anime.episodes || "?"} ep</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock size={10} />
            <span>{anime.duration?.split(" ")[0] || "?"}m</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1">
          {(anime.categories || []).slice(0, 2).map((genre) => (
            <span
              key={genre}
              className={`rounded-md border px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wider transition-colors
                            ${isSelected ? "border-green-500/30 bg-green-500/10 text-green-400" : "border-zinc-800 bg-zinc-900 text-zinc-400"}`}
            >
              {genre}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
