const BASE_URL = "https://api.jikan.moe/v4";

/**
* @param {string} query 
*/

export const getAnimeData = async (query = "") => {
    try {
        // 1. Dynamic Endpoint Selection
        // If query is present, we use the /anime search endpoint with sorting by score
        const endpoint = query 
            ? `${BASE_URL}/anime?q=${encodeURIComponent(query)}&order_by=score&sort=desc`
            : `${BASE_URL}/top/anime`;

        const response = await fetch(endpoint);
        
        if (!response.ok) {
            throw new Error("API Limit Reached or Network Error");
        }
        
        const result = await response.json();

        // 2. Consistent Mapping
        // We return the exact same object structure so the UI never breaks
        return result.data.map(anime => ({
            id: anime.mal_id,
            title: anime.title_english || anime.title,
            poster: anime.images?.jpg?.large_image_url,
            rating: anime.score,
            episodes: anime.episodes,
            duration: anime.duration,
            synopsis: anime.synopsis,
            categories: anime.genres.map(g => g.name),
            year: anime.year,
            status: anime.status
        }));
    } catch (error) {
        console.error("Fetch error: ", error);
        return [];
    }
};