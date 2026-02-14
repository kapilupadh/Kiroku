import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Heart,
  MessageCircle,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  getProfile,
  createProfile,
  getPosts,
  createPost,
  toggleLike,
  getUserLikes,
  getCommentsByPost,
  addComment,
  deleteComment,
} from "../services/fandomService";
import { followUser, getMyFollowing } from "../services/chatService";

export default function Fandom({ user, onStartChat }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState([]);
  const [likedPosts, setLikedPosts] = useState([]);
  const [followingIds, setFollowingIds] = useState(new Set()); // Track who we follow

  // Creation States
  const [aliasInput, setAliasInput] = useState("");
  const [creationError, setCreationError] = useState("");
  const [isCreatingProfile, setIsCreatingProfile] = useState(false);

  // Post States
  const [postContent, setPostContent] = useState("");
  const [isPosting, setIsPosting] = useState(false);

  // Comment States
  const [expandedComments, setExpandedComments] = useState({}); // { postId: true/false }
  const [commentsData, setCommentsData] = useState({}); // { postId: [comments] }
  const [commentInputs, setCommentInputs] = useState({}); // { postId: "text" }
  const [loadingComments, setLoadingComments] = useState({}); // { postId: true/false }

  // --- INITIAL LOAD ---
  useEffect(() => {
    async function init() {
      if (!user) return;
      setLoading(true);
      try {
        const userProfile = await getProfile(user.id);

        if (userProfile) {
          setProfile(userProfile);
          // Load Feed
          const feed = await getPosts();
          setPosts(feed);
          // Load Likes
          const likes = await getUserLikes(user.id);
          setLikedPosts(likes);
          // Load Following
          const following = await getMyFollowing(user.id);
          if (Array.isArray(following)) {
            setFollowingIds(new Set(following.map((f) => f.id)));
          }
        }
      } catch (err) {
        console.error("Fandom Init Error:", err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [user]);

  // --- HANDLERS ---

  const handleCreateAlias = async (e) => {
    e.preventDefault();
    setCreationError("");
    setIsCreatingProfile(true);

    const result = await createProfile(user.id, aliasInput);
    if (result.success) {
      setProfile(result.profile);
      // Fetch initial empty feed
      const feed = await getPosts();
      setPosts(feed);
    } else {
      setCreationError(result.message);
    }
    setIsCreatingProfile(false);
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!postContent.trim()) return;

    setIsPosting(true);
    const result = await createPost(profile.id, postContent);
    if (result.success) {
      setPostContent("");
      // Add new post to top of list optimistically
      setPosts([result.post, ...posts]);
    }
    setIsPosting(false);
  };

  const handleLike = async (postId) => {
    // Optimistic UI Update
    const isLiked = likedPosts.includes(postId);
    const newLikedPosts = isLiked
      ? likedPosts.filter((id) => id !== postId)
      : [...likedPosts, postId];

    setLikedPosts(newLikedPosts);

    // Update count in UI
    setPosts((prevPosts) =>
      prevPosts.map((p) => {
        if (p.id === postId) {
          return { ...p, likes_count: p.likes_count + (isLiked ? -1 : 1) };
        }
        return p;
      }),
    );

    // Server Call
    await toggleLike(profile.id, postId);
  };

  const handleCommentToggle = async (postId) => {
    const isExpanded = expandedComments[postId];

    if (!isExpanded) {
      // Load comments if not already loaded
      if (!commentsData[postId]) {
        setLoadingComments({ ...loadingComments, [postId]: true });
        const comments = await getCommentsByPost(postId);
        setCommentsData({ ...commentsData, [postId]: comments });
        setLoadingComments({ ...loadingComments, [postId]: false });
      }
      setExpandedComments({ ...expandedComments, [postId]: true });
    } else {
      setExpandedComments({ ...expandedComments, [postId]: false });
    }
  };

  const handleAddComment = async (postId) => {
    const content = commentInputs[postId]?.trim();
    if (!content) return;

    const result = await addComment(profile.id, postId, content);
    if (result.success) {
      // Add comment to local state
      const existingComments = commentsData[postId] || [];
      setCommentsData({
        ...commentsData,
        [postId]: [...existingComments, result.comment],
      });
      // Clear input
      setCommentInputs({ ...commentInputs, [postId]: "" });
      // Update comment count in posts
      setPosts((prevPosts) =>
        prevPosts.map((p) =>
          p.id === postId
            ? { ...p, comments_count: (p.comments_count || 0) + 1 }
            : p,
        ),
      );
    }
  };

  const handleDeleteComment = async (postId, commentId) => {
    const result = await deleteComment(commentId, profile.id);
    if (result.success) {
      // Remove from local state
      setCommentsData({
        ...commentsData,
        [postId]: commentsData[postId].filter((c) => c.id !== commentId),
      });
      // Update count
      setPosts((prevPosts) =>
        prevPosts.map((p) =>
          p.id === postId
            ? { ...p, comments_count: Math.max(0, (p.comments_count || 0) - 1) }
            : p,
        ),
      );
    }
  };

  const handleShare = (postId) => {
    // Copy link to clipboard
    const url = `${window.location.origin}${window.location.pathname}?post=${postId}`;
    navigator.clipboard.writeText(url).then(() => {
      // Could add a toast notification here
      console.log("Link copied to clipboard!");
    });
  };

  const handleFollow = async (targetId) => {
    // Optimistic
    const isFollowing = followingIds.has(targetId);
    const newSet = new Set(followingIds);
    if (isFollowing) newSet.delete(targetId);
    else newSet.add(targetId);
    setFollowingIds(newSet);

    try {
      await followUser(targetId);
    } catch (err) {
      console.error(err);
      // Revert if error? For now, ignore.
    }
  };

  // --- RENDER ---

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-500">
        Connecting to the Network...
      </div>
    );
  }

  // 1. PROFILE CREATION GATE
  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-2xl"
        >
          <div className="mb-6 flex items-center gap-3 text-red-500">
            <Sparkles size={24} />
            <h2 className="text-xl font-bold tracking-tight text-white uppercase">
              Initialize Alias
            </h2>
          </div>
          <p className="text-zinc-400 mb-8 leading-relaxed">
            To enter the Fandom, you must forge a unique identity. This name
            will act as your signature across the Kiroku network.
          </p>

          <form onSubmit={handleCreateAlias} className="space-y-4">
            <div className="relative">
              <input
                type="text"
                value={aliasInput}
                onChange={(e) => setAliasInput(e.target.value)}
                placeholder="Enter unique alias..."
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 px-4 py-3 rounded-lg focus:outline-none focus:border-red-500 transition-colors placeholder:text-zinc-600 font-mono"
              />
            </div>
            {creationError && (
              <p className="text-red-400 text-xs font-mono">{creationError}</p>
            )}
            <button
              disabled={isCreatingProfile || !aliasInput}
              className="w-full bg-zinc-100 text-black font-bold py-3 rounded-lg uppercase tracking-widest hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isCreatingProfile ? "Forging Identity..." : "Enter Fandom"}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // 2. FANDOM FEED
  return (
    <div className="min-h-screen p-6 md:p-10 max-w-4xl mx-auto">
      <header className="mb-10 text-center">
        <h1 className="text-3xl font-black text-zinc-100 tracking-tighter uppercase mb-2">
          Explore Fandom
        </h1>
        <p className="text-zinc-500 text-sm">
          Welcome back,{" "}
          <span className="text-zinc-300 font-bold">{profile.username}</span>.
          Share your chronicles.
        </p>
      </header>

      {/* INPUT AREA */}
      <div className="mb-12">
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-linear-to-r from-red-500 to-purple-600 rounded-xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
          <form
            onSubmit={handlePostSubmit}
            className="relative bg-zinc-900 border border-zinc-800 rounded-xl p-4 shadow-xl"
          >
            <textarea
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              placeholder="What's the anime of the day?"
              className="w-full bg-transparent text-zinc-200 placeholder:text-zinc-600 resize-none focus:outline-none min-h-[80px]"
            />
            <div className="flex justify-between items-center mt-3 pt-3 border-t border-zinc-800/50">
              <div className="text-[10px] text-zinc-600 font-mono uppercase">
                Markdown Supported
              </div>
              <button
                disabled={!postContent.trim() || isPosting}
                className="bg-zinc-100 text-black px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider hover:bg-white flex items-center gap-2 disabled:opacity-50 transition-all"
              >
                <span>Echo</span>
                <Send size={12} />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* FEED */}
      <div className="space-y-6">
        <AnimatePresence>
          {posts.map((post) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              layout
              className="bg-zinc-900/50 border border-zinc-800/50 p-6 rounded-xl hover:border-zinc-700 transition-colors"
            >
              <div className="flex items-start gap-4">
                {/* Avatar Placeholder */}
                <div className="h-10 w-10 shrink-0 rounded-full bg-linear-to-br from-zinc-700 to-zinc-800 flex items-center justify-center text-zinc-400 font-bold">
                  {post.profiles?.username?.[0]?.toUpperCase()}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-zinc-200 font-bold text-sm hover:underline cursor-pointer">
                      @{post.profiles?.username}
                    </span>
                    <span className="text-zinc-600 text-xs">•</span>
                    <span className="text-zinc-600 text-xs font-mono">
                      {new Date(post.created_at).toLocaleDateString()}
                    </span>

                    {/* Follow/Message Actions */}
                    {post.profiles?.id !== profile.id && ( // Don't show for self
                      <div className="flex items-center gap-2 ml-2">
                        <button
                          onClick={() => handleFollow(post.profiles?.id)}
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border transition-all ${
                            followingIds.has(post.profiles?.id)
                              ? "bg-zinc-800 text-zinc-500 border-zinc-700 hover:bg-red-900/30 hover:text-red-400 hover:border-red-900/50"
                              : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
                          }`}
                        >
                          {followingIds.has(post.profiles?.id)
                            ? "Following"
                            : "Follow"}
                        </button>

                        <button
                          onClick={() => onStartChat(post.profiles?.id)}
                          className="text-zinc-500 hover:text-emerald-400 transition-colors"
                          title="Send Message"
                        >
                          <Send size={14} />
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="text-zinc-300 text-sm leading-relaxed mb-4 whitespace-pre-wrap">
                    {post.content}
                  </p>

                  {/* Actions */}
                  <div className="flex items-center gap-6">
                    <button
                      onClick={() => handleLike(post.id)}
                      className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${
                        likedPosts.includes(post.id)
                          ? "text-red-500"
                          : "text-zinc-500 hover:text-red-400"
                      }`}
                    >
                      <Heart
                        size={16}
                        fill={
                          likedPosts.includes(post.id) ? "currentColor" : "none"
                        }
                      />
                      {post.likes_count > 0 && post.likes_count}
                    </button>

                    <button
                      onClick={() => handleCommentToggle(post.id)}
                      className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${
                        expandedComments[post.id]
                          ? "text-blue-500"
                          : "text-zinc-500 hover:text-blue-400"
                      }`}
                    >
                      <MessageCircle size={16} />
                      {post.comments_count > 0 && post.comments_count}
                    </button>

                    <button
                      onClick={() => handleShare(post.id)}
                      className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-green-400 transition-colors ml-auto"
                    >
                      <Share2 size={16} />
                    </button>
                  </div>

                  {/* Comments Section */}
                  <AnimatePresence>
                    {expandedComments[post.id] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="mt-4 pt-4 border-t border-zinc-800/50"
                      >
                        {/* Comment Input */}
                        <div className="flex gap-2 mb-3">
                          <input
                            type="text"
                            value={commentInputs[post.id] || ""}
                            onChange={(e) =>
                              setCommentInputs({
                                ...commentInputs,
                                [post.id]: e.target.value,
                              })
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleAddComment(post.id);
                            }}
                            placeholder="Add a comment..."
                            className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-700"
                          />
                          <button
                            onClick={() => handleAddComment(post.id)}
                            disabled={!commentInputs[post.id]?.trim()}
                            className="px-3 py-1.5 bg-zinc-800 text-zinc-200 rounded-lg text-xs font-medium hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            Echo
                          </button>
                        </div>

                        {/* Comments List */}
                        <div className="space-y-2">
                          {loadingComments[post.id] ? (
                            <div className="text-xs text-zinc-600 text-center py-2">
                              Loading comments...
                            </div>
                          ) : commentsData[post.id]?.length > 0 ? (
                            commentsData[post.id].map((comment) => (
                              <div
                                key={comment.id}
                                className="flex gap-2 text-xs"
                              >
                                <div className="h-6 w-6 shrink-0 rounded-full bg-linear-to-br from-zinc-800 to-zinc-900 flex items-center justify-center text-zinc-500 text-[10px] font-bold">
                                  {comment.profiles?.username?.[0]?.toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-0.5">
                                    <span className="text-zinc-300 font-semibold">
                                      @{comment.profiles?.username}
                                    </span>
                                    <span className="text-zinc-700 text-[10px]">
                                      {new Date(
                                        comment.created_at,
                                      ).toLocaleDateString()}
                                    </span>
                                    {comment.user_id === profile.id && (
                                      <button
                                        onClick={() =>
                                          handleDeleteComment(
                                            post.id,
                                            comment.id,
                                          )
                                        }
                                        className="ml-auto text-zinc-600 hover:text-red-400 transition-colors"
                                      >
                                        <Trash2 size={12} />
                                      </button>
                                    )}
                                  </div>
                                  <p className="text-zinc-400 leading-relaxed">
                                    {comment.content}
                                  </p>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="text-xs text-zinc-700 text-center py-2">
                              No comments yet. Be the first to comment!
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {posts.length === 0 && (
          <div className="text-center py-20 text-zinc-600 text-sm">
            No signals detected in the network. Be the first to transmit.
          </div>
        )}
      </div>
    </div>
  );
}
