import apiClient from "../lib/apiClient";

// --- PROFILE ---

export const getProfile = async (userId) => {
    try {
        // Try getting from backend first for freshness
        const profile = await apiClient.get(`/auth/profile/${userId}`);
        if (profile) return profile;
    } catch (error) {
        // Fallback or ignore
    }
    
    // Fallback to localStorage if API fails or returns null (optimization)
    const storedUser = localStorage.getItem("kiroku_user");
    if (storedUser) {
        const user = JSON.parse(storedUser);
        if (user.id === userId && user.profile) return user.profile;
    }
    return null;
};

export const createProfile = async (userId, username, avatarUrl = null) => {
    try {
        const result = await apiClient.req("/auth/profile", "PUT", { username, avatarUrl });
        
        // Update local storage if success
        if (result.success && result.profile) {
            const storedUserStr = localStorage.getItem("kiroku_user");
            if (storedUserStr) {
                const user = JSON.parse(storedUserStr);
                user.profile = result.profile;
                localStorage.setItem("kiroku_user", JSON.stringify(user));
            }
        }
        
        return result;
    } catch (error) {
        return { success: false, message: error.message };
    }
};

// --- POSTS ---

export const getPosts = async () => {
    try {
        return await apiClient.get("/fandom/posts");
    } catch (error) {
        console.error("Error fetching posts:", error);
        return [];
    }
};

export const createPost = async (userId, content) => {
    try {
        const result = await apiClient.post("/fandom/posts", { content });
        return result;
    } catch (error) {
        return { success: false, message: error.message };
    }
};

// --- LIKES ---

export const toggleLike = async (userId, postId) => {
    try {
        const result = await apiClient.post("/fandom/likes", { postId });
        return result.liked;
    } catch (error) {
        console.error("Error toggling like:", error);
        return false;
    }
};

export const getUserLikes = async (userId) => {
    try {
        return await apiClient.get(`/fandom/likes/${userId}`);
    } catch (error) {
        return [];
    }
};

// --- COMMENTS ---

export const getCommentsByPost = async (postId) => {
    try {
        return await apiClient.get(`/fandom/comments/${postId}`);
    } catch (error) {
        return [];
    }
};

export const addComment = async (userId, postId, content) => {
    try {
        const result = await apiClient.post("/fandom/comments", { postId, content });
        return result; // result.comment
    } catch (error) {
        return { success: false, message: error.message };
    }
};

export const deleteComment = async (commentId, userId) => {
    try {
        await apiClient.delete(`/fandom/comments/${commentId}`);
        return { success: true };
    } catch (error) {
        return { success: false, message: error.message };
    }
};

