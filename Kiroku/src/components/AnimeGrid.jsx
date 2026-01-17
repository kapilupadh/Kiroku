import React from "react";
import { motion } from "framer-motion";
import AnimeCard from "./AnimeCard";


export default function AnimeGrid({animeList, onAnimeClick, selectedId}){
    if(!animeList || animeList.length === 0){
        return (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-zinc-800">
                <p className="text-cm text-zinc-500">No records found.</p>
            </div>
        );
    }

    return (
        <motion.div 
        className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {animeList.map((anime, index)=>(
                <AnimeCard
                key={anime.id}
                anime= {anime}
                index={index}
                onSelect={onAnimeClick}
                isSelected={selectedId === anime.id} />
            ))}
        </motion.div>
    );
}