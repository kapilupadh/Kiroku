import apiClient from "../lib/apiClient";

// --- SOCIAL ---
export const followUser = async (userId) => {
    return await apiClient.post(`/social/follow/${userId}`);
};

export const getFollowStatus = async (userId) => {
    return await apiClient.get(`/social/status/${userId}`);
};

export const getMyFollowing = async (userId) => {
    return await apiClient.get(`/social/${userId}/following`);
};

// --- CHAT ---
export const getConversations = async () => {
    return await apiClient.get("/chat/conversations");
};

export const getConversation = async (id) => {
    return await apiClient.get(`/chat/conversations/${id}`);
};

export const getMessages = async (conversationId) => {
    return await apiClient.get(`/chat/conversations/${conversationId}/messages`);
};

export const startConversation = async (targetUserId) => {
    return await apiClient.post("/chat/conversations", { targetUserId });
};

export const sendMessage = async (conversationId, content) => {
    return await apiClient.post(`/chat/conversations/${conversationId}/messages`, { content });
};
