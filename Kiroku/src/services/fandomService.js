import { supabase } from "../lib/supabaseClient";

// --- PROFILE ---

export const getProfile = async (userId) => {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
    
    if (error && error.code !== 'PGRST116') { // PGRST116 is "Row not found"
        console.error("Error fetching profile:", error);
    }
    return data; // returns null if not found
};

export const createProfile = async (userId, username, avatarUrl = null) => {
    // 1. Validate "Kiroku"
    if (username.toLowerCase().trim() === "kiroku") {
        return { success: false, message: "Use of the name 'Kiroku' is reserved for the system." };
    }

    if (username.length < 3) {
        return { success: false, message: "Username must be at least 3 characters." };
    }

    // 2. Insert
    const { data, error } = await supabase
        .from('profiles')
        .insert([{ id: userId, username, avatar_url: avatarUrl }])
        .select()
        .single();

    if (error) {
        if (error.code === '23505') return { success: false, message: "Username already taken." };
        return { success: false, message: error.message };
    }

    return { success: true, profile: data };
};

// --- POSTS ---

export const getPosts = async () => {
    // Join posts with profiles to get username/avatar
    const { data, error } = await supabase
        .from('posts')
        .select(`
            id,
            content,
            likes_count,
            comments_count,
            created_at,
            user_id,
            profiles (username, avatar_url)
        `)
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Error fetching posts:", error);
        return [];
    }
    return data;
};

export const createPost = async (userId, content) => {
    const { data, error } = await supabase
        .from('posts')
        .insert([{ user_id: userId, content }])
        .select(`
            *,
            profiles (username, avatar_url)
        `)
        .single();

    if (error) return { success: false, message: error.message };
    return { success: true, post: data };
};

// --- LIKES ---

export const toggleLike = async (userId, postId) => {
    // Check if already liked
    const { data: existing } = await supabase
        .from('likes')
        .select('id')
        .eq('user_id', userId)
        .eq('post_id', postId)
        .single();

    if (existing) {
        // UNLIKE
        await supabase.from('likes').delete().eq('id', existing.id);
        // Decrement counter (Client side/optimistic is faster, but for now we do strict RPC or simple separate update)
        // Since we don't have an RPC for atomic decrement setup, we'll just trigger a simple update or rely on client refetch.
        // Let's do a stored procedure call if possible, OR just unsafe optimistic decrement server side.
        
        // Safe way: fetch post, decrement, update. Or use `rpc` if customized.
        // For this MVP, we will manually update the posts table count.
        await decrementLikes(postId);
        return false; // Not Liked anymore
    } else {
        // LIKE
        await supabase.from('likes').insert([{ user_id: userId, post_id: postId }]);
        await incrementLikes(postId);
        return true; // Liked
    }
};

const incrementLikes = async (postId) => {
    // Note: Concurrency issue possible here without RPC, but acceptable for MVP
    const { data } = await supabase.from('posts').select('likes_count').eq('id', postId).single();
    await supabase.from('posts').update({ likes_count: (data?.likes_count || 0) + 1 }).eq('id', postId);
};

const decrementLikes = async (postId) => {
    const { data } = await supabase.from('posts').select('likes_count').eq('id', postId).single();
    const newCount = Math.max(0, (data?.likes_count || 0) - 1);
    await supabase.from('posts').update({ likes_count: newCount }).eq('id', postId);
};

// Helper: Check which posts a user has liked (to color the heart button)
export const getUserLikes = async (userId) => {
    const { data } = await supabase.from('likes').select('post_id').eq('user_id', userId);
    return data ? data.map(l => l.post_id) : [];
};

// --- COMMENTS ---

export const getCommentsByPost = async (postId) => {
    const { data, error } = await supabase
        .from('comments')
        .select(`
            id,
            content,
            created_at,
            user_id,
            profiles (username, avatar_url)
        `)
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

    if (error) {
        console.error("Error fetching comments:", error);
        return [];
    }
    return data;
};

export const addComment = async (userId, postId, content) => {
    const { data, error } = await supabase
        .from('comments')
        .insert([{ user_id: userId, post_id: postId, content }])
        .select(`
            *,
            profiles (username, avatar_url)
        `)
        .single();

    if (error) {
        console.error("Error adding comment:", error);
        return { success: false, message: error.message };
    }
    
    // Increment comments count on post (if column exists)
    await incrementComments(postId);
    
    return { success: true, comment: data };
};

export const deleteComment = async (commentId, userId) => {
    // First get the comment to find the post_id
    const { data: comment } = await supabase
        .from('comments')
        .select('post_id')
        .eq('id', commentId)
        .eq('user_id', userId)
        .single();

    if (!comment) {
        return { success: false, message: "Comment not found or unauthorized" };
    }

    const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId)
        .eq('user_id', userId);

    if (error) {
        console.error("Error deleting comment:", error);
        return { success: false, message: error.message };
    }

    // Decrement comments count
    await decrementComments(comment.post_id);

    return { success: true };
};

const incrementComments = async (postId) => {
    const { data } = await supabase.from('posts').select('comments_count').eq('id', postId).single();
    await supabase.from('posts').update({ comments_count: (data?.comments_count || 0) + 1 }).eq('id', postId);
};

const decrementComments = async (postId) => {
    const { data } = await supabase.from('posts').select('comments_count').eq('id', postId).single();
    const newCount = Math.max(0, (data?.comments_count || 0) - 1);
    await supabase.from('posts').update({ comments_count: newCount }).eq('id', postId);
};

