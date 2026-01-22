import { supabase } from "../lib/supabaseClient";

const BASE_URL = "https://api.jikan.moe/v4";

/**
 * @param {string} query
 */

export const getAnimeData = async (query = "") => {
    try {
        const queryKey = query ? `search:${query.toLowerCase()}` : "top_anime";
        let rawData = null;

        // 1. CHECK DB (CACHE)
        const { data: cacheData, error: cacheError } = await supabase
            .from('anime_cache')
            .select('raw_data')
            .eq('query_key', queryKey)
            .single();

        if (cacheData && !cacheError) {
            console.log("⚡ Serving from Supabase Cache:", queryKey);
            rawData = cacheData.raw_data;
        } else {
            console.log("🌍 Fetching from Jikan API:", queryKey);

            // 2. FETCH API (FALLBACK)
            const endpoint = query 
                ? `${BASE_URL}/anime?q=${encodeURIComponent(query)}&order_by=score&sort=desc`
                : `${BASE_URL}/top/anime`;

            const response = await fetch(endpoint);
            
            if (!response.ok) {
                throw new Error("API Limit Reached or Network Error");
            }
            
            const result = await response.json();
            rawData = result;

            // 3. STORE RAW IN DB
            const { error: insertError } = await supabase
                .from('anime_cache')
                .upsert(
                    { query_key: queryKey, raw_data: rawData },
                    { onConflict: 'query_key' }
                );

            if (insertError) {
                console.warn("⚠️ Failed to cache data:", insertError.message);
            }
        }

        // 4. CLEAN DATA (Process Raw -> UI Model)
        // We return the exact same object structure so the UI never breaks
        return rawData.data.map(anime => ({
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

// --- LIBRARY FUNCTIONS ---

export const getUserLibrary = async (userId) => {
    const { data, error } = await supabase
        .from('user_library')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Error fetching library:", error);
        return [];
    }

    // Convert back to UI format if needed, or simply return as is if the structure matches.
    // Our DB table structure is flat, but we might want to map it to match getAnimeData's return
    // For now, let's map it to ensure consistency with AnimeGrid
    return data.map(item => ({
        id: item.anime_id,
        title: item.title,
        poster: item.poster,
        rating: item.score,
        // user_library doesn't store episodes/duration/categories/synopsis by default columns unless we pull from raw_data
        // Let's use raw_data if available for full details
        ...(item.raw_data || {}), 
        // Ensure core overriding fields are set
        id: item.anime_id,
        title: item.title,
        poster: item.poster,
        score: item.score,
        status: item.status // User's status (Plan to Watch), not Anime status (Airing) if we want
    }));
};

export const addToLibrary = async (userId, anime) => {
    // We store a simplified version + raw_data for details
    const { error } = await supabase
        .from('user_library')
        .upsert({
            user_id: userId,
            anime_id: anime.id,
            title: anime.title,
            poster: anime.poster,
            score: anime.rating,
            status: 'Plan to Watch', // Default for now
            raw_data: anime // Store full object for retrieval
        }, { onConflict: 'user_id, anime_id' });

    if (error) throw error;
    return true;
};

export const removeFromLibrary = async (userId, animeId) => {
    const { error } = await supabase
        .from('user_library')
        .delete()
        .eq('user_id', userId)
        .eq('anime_id', animeId);

    if (error) throw error;
    return true;
};

// --- BROWSE FEATURE ---

// Helper to clean raw data
const cleanAnimeData = (rawList) => {
    if (!rawList) return [];
    return rawList.map(anime => ({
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
};

// Rate Limiter Helper
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const fetchWithDelay = async (url, delayMs) => {
    await delay(delayMs);
    const res = await fetch(url);
    if (!res.ok) throw new Error("API Limit");
    return res.json();
};

export const getBrowseSections = async () => {
    try {
        // We use Promise.allSettled to ensure that if one request fails (e.g., 404 or 429), the others still load.
        // We increased the staggered delay to 600ms to be safer with Jikan's rate limit.
        
        const queries = [
            { key: "Top Airing Now", url: `${BASE_URL}/top/anime?filter=airing&limit=10`, delay: 0 },
            { key: "Upcoming Hype", url: `${BASE_URL}/top/anime?filter=upcoming&limit=10`, delay: 600 },
            { key: "All Time Popular", url: `${BASE_URL}/top/anime?filter=bypopularity&limit=10`, delay: 1200 },
            { key: "Fantasy Worlds", url: `${BASE_URL}/anime?genres=10&order_by=score&sort=desc&limit=10`, delay: 1800 },
            { key: "Romance & Drama", url: `${BASE_URL}/anime?genres=22&order_by=score&sort=desc&limit=10`, delay: 2400 },
            { key: "Relaxing Slice of Life", url: `${BASE_URL}/anime?genres=36&order_by=score&sort=desc&limit=10`, delay: 3000 },
            { key: "Dark & Gritty", url: `${BASE_URL}/anime?genres=14&order_by=score&sort=desc&limit=10`, delay: 3600 },
            { key: "Competitive Sports", url: `${BASE_URL}/anime?genres=30&order_by=score&sort=desc&limit=10`, delay: 4200 }
        ];

        const promises = queries.map(q => fetchWithDelay(q.url, q.delay).then(data => ({ status: 'fulfilled', key: q.key, data: data.data })));

        const results = await Promise.allSettled(promises);
        
        const finalSections = {};

        results.forEach((result, index) => {
            if (result.status === 'fulfilled' && result.value.status === 'fulfilled') {
                finalSections[result.value.key] = cleanAnimeData(result.value.data);
            } else {
                console.warn(`Failed to fetch section: ${queries[index].key}`, result.reason || "Unknown Error");
            }
        });

        return finalSections;
    } catch (error) {
        console.error("Critical Browse Fetch Error:", error);
        return {};
    }
};

export const getAnimeByGenre = async (genreId) => {
    try {
        // If genreId is a string URL (for special filters like 'airing'), handle it
        let url = `${BASE_URL}/anime?genres=${genreId}&order_by=score&sort=desc&limit=24`;
        
        // Special mappings for non-ID categories
        if (genreId === 'airing') url = `${BASE_URL}/top/anime?filter=airing&limit=24`;
        if (genreId === 'upcoming') url = `${BASE_URL}/top/anime?filter=upcoming&limit=24`;
        if (genreId === 'popular') url = `${BASE_URL}/top/anime?filter=bypopularity&limit=24`;
        if (genreId === 'movie') url = `${BASE_URL}/top/anime?type=movie&limit=24`;

        const response = await fetch(url);
        const data = await response.json();
        return cleanAnimeData(data.data);
    } catch (error) {
        console.error("Genre Fetch Error:", error);
        return [];
    }
};