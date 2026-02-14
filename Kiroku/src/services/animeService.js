import apiClient from "../lib/apiClient";

const BASE_URL = "https://api.jikan.moe/v4";

/**
 * @param {string} query
 */

export const getAnimeData = async (query = "") => {
    try {
        const queryKey = query ? `search:${query.toLowerCase()}` : "top_anime";
        let rawData = null;

        // 1. CHECK BACKEND CACHE
        try {
            const cacheRes = await apiClient.get(`/anime/cache/${encodeURIComponent(queryKey)}`);
            if (cacheRes.success) {
                console.log("⚡ Serving from Backend Cache:", queryKey);
                rawData = cacheRes.data;
            }
        } catch (err) {
            // Cache miss or error, proceed to fetch
        }

        if (!rawData) {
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

            // 3. STORE RAW IN BACKEND
            // We don't await this to keep UI fast (fire and forget)
            apiClient.post('/anime/cache', { queryKey, rawData }).catch(e => console.warn("Cache save failed", e));
        }

        // 4. CLEAN DATA (Process Raw -> UI Model)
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

// --- CACHE STATE ---
const CACHE = {
    browse: null,
    library: null,
    genres: {}
};

// ... existing code ...

export const getUserLibrary = async (userId) => {
    // Return cached if available and fresh (simple cache for now)
    // We invalidate this cache when adding/removing
    if (CACHE.library) {
        // We could implement timestamp expiry specific to this later
         console.log("⚡ Serving Library from Memory");
         return CACHE.library;
    }

    try {
        const data = await apiClient.get("/anime/library");
        
        const libraryData = data.map(item => ({
            id: item.animeId, 
            title: item.title,
            poster: item.poster,
            rating: item.score,
            ...(item.rawData || {}), 
            id: item.animeId,
            title: item.title,
            poster: item.poster,
            score: item.score,
            status: item.status,
            review: item.review,
            isPublic: item.isPublic,
            categories: item.rawData?.categories || []
        }));

        CACHE.library = libraryData; // Set Cache
        return libraryData;
    } catch (error) {
        console.error("Error fetching library:", error);
        return [];
    }
};

export const addToLibrary = async (userId, anime, options = {}) => {
    try {
        await apiClient.post("/anime/library", {
            animeId: parseInt(anime.id),
            title: anime.title,
            poster: anime.poster,
            score: anime.rating,
            status: options.status || 'Plan to Watch',
            review: options.review || '',
            isPublic: options.isPublic ?? true,
            rawData: anime
        });
        CACHE.library = null; // Invalidate Cache
        return true;
    } catch (error) {
        throw error;
    }
};

export const removeFromLibrary = async (userId, animeId) => {
    try {
        await apiClient.delete(`/anime/library/${animeId}`);
        CACHE.library = null; // Invalidate Cache
        return true;
    } catch (error) {
        throw error;
    }
};

// --- BROWSE FEATURE ---

// ... helpers ...
// Rate Limiter Helper
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const fetchWithDelay = async (url, delayMs, retries = 3) => {
    await delay(delayMs);
    try {
        const res = await fetch(url);
        if (!res.ok) {
            if (res.status === 429 && retries > 0) {
                console.warn(`Rate limit hit for ${url}. Retrying... (${retries} left)`);
                return fetchWithDelay(url, delayMs + 1000, retries - 1);
            }
            throw new Error(`API Error: ${res.status}`);
        }
        return res.json();
    } catch (err) {
        if (retries > 0) {
            console.warn(`Fetch failed for ${url}. Retrying... (${retries} left)`);
            return fetchWithDelay(url, delayMs + 1500, retries - 1);
        }
        throw err;
    }
};

export const getBrowseSections = async () => {
    if (CACHE.browse) {
        console.log("⚡ Serving Browse from Memory");
        return CACHE.browse;
    }

    try {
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

        // Only cache if we got at least some data
        if (Object.keys(finalSections).length > 0) {
            CACHE.browse = finalSections;
        }

        return finalSections;
    } catch (error) {
        console.error("Critical Browse Fetch Error:", error);
        return {};
    }
};

export const getAnimeByGenre = async (genreId) => {
    if (CACHE.genres[genreId]) {
        return CACHE.genres[genreId];
    }

    try {
        let url = `${BASE_URL}/anime?genres=${genreId}&order_by=score&sort=desc&limit=24`;
        if (genreId === 'airing') url = `${BASE_URL}/top/anime?filter=airing&limit=24`;
        if (genreId === 'upcoming') url = `${BASE_URL}/top/anime?filter=upcoming&limit=24`;
        if (genreId === 'popular') url = `${BASE_URL}/top/anime?filter=bypopularity&limit=24`;
        if (genreId === 'movie') url = `${BASE_URL}/top/anime?type=movie&limit=24`;

        const response = await fetch(url);
        const data = await response.json();
        const cleaned = cleanAnimeData(data.data);
        
        CACHE.genres[genreId] = cleaned;
        return cleaned;
    } catch (error) {
        console.error("Genre Fetch Error:", error);
        return [];
    }
};