"use client";

import { useState, useEffect, useRef } from "react";
import { Heart, MessageSquare, MoreVertical } from 'lucide-react';
import { useNavigate } from "react-router-dom";
import { Loader2, } from 'lucide-react';
import SendIcon from '@mui/icons-material/Send';
/**
 * ReplyView Component
 */
const ReplyView = ({
  comment,
  onClose,
  postId,
  apiBaseUrl,
  setSelectedComment,
  fetchReplies,
}) => {
  const [replyText, setReplyText] = useState(
    `@${comment.user?.username || "Unknown"}: `
  );
  const [replies, setReplies] = useState([]);
  const [submittingReply, setSubmittingReply] = useState(false);
  const [loadingReplies, setLoadingReplies] = useState(true);
  const replyInputRef = useRef(null);

  // Manage body overflow for ReplyView
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  useEffect(() => {
    const fetchRepliesData = async () => {
      try {
        setLoadingReplies(true);
        const token = localStorage.getItem("access_token");
        const response = await fetch(
          `${apiBaseUrl}/api/comment/modify/reply/${comment._id}?page=1&limit=8`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        const data = await response.json();
        if (response.ok && data.status === "success") {
          setReplies(data.payload.replies || []);
        } else {
          console.warn("Failed to fetch replies:", data.message);
          setReplies([]);
        }
      } catch (error) {
        console.error("Error fetching replies:", error);
        setReplies([]);
      } finally {
        setLoadingReplies(false);
      }
    };
    fetchRepliesData();
  }, [comment._id, apiBaseUrl]);

  const handleSubmitReply = async (e) => {
    e.preventDefault();
    const textToSend = replyText
      .replace(`@${comment.user?.username || "Unknown"}: `, "")
      .trim();
    if (!textToSend) return;

    try {
      setSubmittingReply(true);
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${apiBaseUrl}/api/comment/${postId}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: textToSend,
          parentId: comment._id,
          repliedToUserId: comment.user?._id,
        }),
      });
      const data = await response.json();
      if (response.ok && data.status === "success") {
        setReplyText(`@${comment.user?.username || "Unknown"}: `);
        setReplies((prev) => [...prev, data.payload]);
        await fetchReplies(comment._id);
      } else {
        console.error("Failed to submit reply:", data.message);
      }
    } catch (error) {
      console.error("Error adding reply:", error);
    } finally {
      setSubmittingReply(false);
    }
  };

  // Handle reply within the ReplyView - update input field with mention
  const handleReplyWithinView = (replyToComment) => {
    const username = replyToComment.user?.username || "Unknown";
    setReplyText(`@${username}: `);
    // Focus the input field
    if (replyInputRef.current) {
      replyInputRef.current.focus();
      // Move cursor to end
      setTimeout(() => {
        replyInputRef.current.setSelectionRange(replyInputRef.current.value.length, replyInputRef.current.value.length);
      }, 0);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex flex-col h-screen">
      <div className="bg-white flex flex-col h-full">
        <div className="flex items-center p-4 space-x-6">
          <span
            className="material-symbols-outlined text-[24px] text-[#1d1b20] cursor-pointer mr-4"
            onClick={onClose}
          >
            arrow_back
          </span>

          <h2 className="text-large text-black font-semiBoldPlus flex-1 text-start">
            Reply
          </h2>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <div className="text-sm flex text-black mb-4 gap-72">
            Replies{" "}
            <span className="text-black text-small">{replies.length}</span>
          </div>
          {loadingReplies ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-black" />
            </div>
          ) : replies.length === 0 ? (
            <div className="text-center py-2 text-sm text-black">
              No replies yet
            </div>
          ) : (
            replies.map((reply) => (
              <div key={reply._id} className="mb-4 flex">
                <div className="w-6 h-6 rounded-full bg-purple-200 flex items-center justify-center mr-2 flex-shrink-0 overflow-hidden">
                  {reply.user?.photo && reply.user.photo.img_path ? (
                    <img
                      src={`${apiBaseUrl}${reply.user.photo.img_path}`}
                      alt={reply.user?.username || "User"}
                      className="w-full h-full object-cover rounded-full"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "";
                        e.target.parentNode.classList.add("bg-purple-200");
                        e.target.parentNode.innerHTML = `<span class="text-xs text-purple-800">${reply.user?.username?.[0].toUpperCase() || "U"
                          }</span>`;
                      }}
                    />
                  ) : (
                    <span className="text-xs text-purple-800">
                      {reply.user?.username
                        ? reply.user.username[0].toUpperCase()
                        : "U"}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-xs">
                    {reply.user?.username || "Unknown User"}
                  </p>
                  <p className="text-xs border shadow-md p-2 rounded-xl">
                    {reply.text}
                  </p>
                  <button
                    className="mt-1 text-xs text-gray-500 font-medium"
                    onClick={() => handleReplyWithinView(reply)}
                  >
                    Reply
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="p-2">
          <form
            onSubmit={handleSubmitReply}
            className="flex items-center w-full"
          >
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="18"
                  viewBox="0 -960 960 960"
                  width="18"
                  fill="#6B7280"
                >
                  <path d="M240-384h480v-72H240v72Zm0-132h480v-72H240v72Zm0-132h480v-72H240v72Zm-72 408q-29.7 0-50.85-21.15Q96-282.3 96-312v-480q0-29.7 21.15-50.85Q138.3-864 168-864h624q29.7 0 50.85 21.15Q864-821.7 864-792v696L720-240H168Z" />
                </svg>
              </span>

              <input
                ref={replyInputRef}
                type="text"
                placeholder=" "
                className="peer w-full border border-black rounded-lg py-2.5 pl-10 pr-4 focus:outline-none focus:ring-1 focus:ring-black"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                disabled={submittingReply}
              />
              <label
                className={`absolute left-10 px-1 bg-white transition-all ${replyText
                  ? "top-[-10px] text-sm text-black"
                  : "top-2.5 text-sm text-black"
                  } peer-focus:top-[-10px] peer-focus:text-sm peer-focus:text-black`}
              >
                Write reply
              </label>
            </div>
            <button
              type="submit"
              className="ml-3 "
              disabled={!replyText.trim() || submittingReply}
            >
              <SendIcon
                size={20}
                className={replyText.trim() ? "text-gray-700 mr-4" : "text-gray-700 mr-4"}
              />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

/**
 * YourPostView Component
 */
export default function YourPostView() {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  // Main state variables
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);

  // Comments related state
  const [selectedPost, setSelectedPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  // Reply related state
  const [selectedComment, setSelectedComment] = useState(null);
  const [replies, setReplies] = useState({});
  const [showReplies, setShowReplies] = useState({});
  const [showReplyView, setShowReplyView] = useState(false);

  // Popup menu state
  const [showPopup, setShowPopup] = useState(false);
  const [activePostId, setActivePostId] = useState(null);
  const [savingPost, setSavingPost] = useState(false);
  const popupRef = useRef(null);
  const commentSectionRef = useRef(null);
  const commentInputRef = useRef(null);
  const navigate = useNavigate();

  // Manage body overflow for comment section
  useEffect(() => {
    if (selectedPost && !showReplyView) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [selectedPost, showReplyView]);

  // Handle outside click for popup
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setShowPopup(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Handle outside click for comment section
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        commentSectionRef.current &&
        !commentSectionRef.current.contains(event.target) &&
        selectedPost &&
        !showReplyView
      ) {
        handleCloseComments();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [selectedPost, showReplyView]);

  // Handle scroll for header
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch user posts
  useEffect(() => {
    const fetchUserPosts = async () => {
      try {
        setLoading(true);
        setError(null);

        const token = localStorage.getItem("access_token");
        if (!token) {
          throw new Error("Authentication token not found");
        }

        const response = await fetch(
          `${apiBaseUrl}/api/post/userposts?page=1&limit=3`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch posts");
        }

        if (data.status === "success") {
          setPosts(data.payload.results || []);
        } else {
          throw new Error(data.message || "API request failed");
        }
      } catch (error) {
        console.error("Error fetching user posts:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserPosts();
  }, [apiBaseUrl]);

  const handleLike = async (postId, isLiked) => {
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${apiBaseUrl}/api/post/like/${postId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        setPosts((prevPosts) =>
          prevPosts.map((post) =>
            post._id === postId
              ? {
                ...post,
                is_liked: !isLiked,
                likesCount: isLiked
                  ? post.likesCount - 1
                  : post.likesCount + 1,
              }
              : post
          )
        );
      }
    } catch (error) {
      console.error("Error liking post:", error);
    }
  };

  const togglePopup = (postId, e) => {
    e.stopPropagation();
    setActivePostId(postId);
    setShowPopup((prev) => !prev);
  };

  const handleSavePost = async (postId) => {
    try {
      setSavingPost(true);
      const token = localStorage.getItem("access_token");

      const response = await fetch("https://vps.cartraderpk.com/api/saved", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ postId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to save post");
      }

      alert("Post saved successfully!");
      setShowPopup(false);
    } catch (error) {
      console.error("Error saving post:", error);
      alert(`Failed to save post: ${error.message}`);
    } finally {
      setSavingPost(false);
    }
  };

  const fetchComments = async (postId) => {
    try {
      setLoadingComments(true);
      const token = localStorage.getItem("access_token");
      if (!token) {
        throw new Error("Authentication token not found");
      }

      const response = await fetch(
        `${apiBaseUrl}/api/comment/modify/${postId}?page=1&limit=8`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch comments");
      }

      if (data.status === "success") {
        setComments(data.payload.parentComments || []);
      } else {
        throw new Error(data.message || "API request failed");
      }
    } catch (error) {
      console.error("Error fetching comments:", error);
    } finally {
      setLoadingComments(false);
    }
  };

  const fetchReplies = async (commentId) => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        throw new Error("Authentication token not found");
      }

      const response = await fetch(
        `${apiBaseUrl}/api/comment/modify/reply/${commentId}?page=1&limit=8`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch replies");
      }

      if (data.status === "success") {
        setReplies((prev) => ({
          ...prev,
          [commentId]: data.payload.replies || [],
        }));
      } else {
        throw new Error(data.message || "API request failed");
      }
    } catch (error) {
      console.error("Error fetching replies:", error);
    }
  };

  const handleOpenComments = async (post) => {
    setSelectedPost(post);
    setCommentText("");
    await fetchComments(post._id);
  };

  const handleCloseComments = () => {
    setSelectedPost(null);
    setComments([]);
    setSelectedComment(null);
    setShowReplyView(false);
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();

    if (!commentText.trim() || !selectedPost) return;

    try {
      setSubmittingComment(true);
      const token = localStorage.getItem("access_token");

      const response = await fetch(
        `${apiBaseUrl}/api/comment/${selectedPost._id}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ text: commentText }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add comment");
      }

      if (data.status === "success") {
        setCommentText("");
        await fetchComments(selectedPost._id);

        setPosts((prevPosts) =>
          prevPosts.map((post) =>
            post._id === selectedPost._id
              ? {
                ...post,
                commentCount: post.commentCount + 1,
              }
              : post
          )
        );
      } else {
        throw new Error(data.message || "API request failed");
      }
    } catch (error) {
      console.error("Error adding comment:", error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleViewReplies = async (comment) => {
    if (!replies[comment._id]) {
      await fetchReplies(comment._id);
    }

    setShowReplies((prev) => ({
      ...prev,
      [comment._id]: !prev[comment._id],
    }));
  };

  const handleReply = (comment) => {
    // Always open ReplyView for the first time
    setSelectedComment(comment);
    setShowReplyView(true);
  };

  const handleReplyToReply = (reply) => {
    // Always open ReplyView for the first time
    setSelectedComment(reply);
    setShowReplyView(true);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-10 w-10 text-[#6750a4] animate-spin" />
      </div>
    );
  }

  if (error) {
    return <div className="text-center py-8 text-red-500">{error}</div>;
  }

  return (
    <div className="w-full max-w-md mx-auto bg-white flex flex-col min-h-screen relative">
      <div
        className={`fixed top-0 left-0 right-0 z-10 flex items-center p-4 space-x-6 transition-all duration-300 ${isScrolled ? "bg-purple-100 shadow-md" : "bg-white"
          }`}
      >
        <span
          onClick={() => navigate("/")}
          className="material-symbols-outlined text-[24px] text-blackColor cursor-pointer mr-4"
        >
          arrow_back
        </span>

        <h1 className="text-large font-semiBoldPlus text-blackColor">Your Posts</h1>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-8 text-blackColor">No posts found</div>
      ) : (
        posts.map((post) => (
          <div key={post._id} className="border-gray-200 mt-5 ">
            <div className="flex items-center p-4">
              {post.user.photo && post.user.photo.img_path ? (
                <img
                  src={`${apiBaseUrl}${post.user.photo.img_path}`}
                  alt={post.user.username}
                  className="w-10 h-10 rounded-full object-cover mr-3"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "";
                    e.target.className =
                      "w-10 h-10 rounded-full bg-purple-200 flex items-center justify-center mr-3";
                    e.target.alt = "";
                  }}
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-purple-200 flex items-center justify-center mr-3">
                  <span className="text-lg text-purple-800">
                    {post.user.username[0].toUpperCase()}
                  </span>
                </div>
              )}
              <div>
                <p className="font-mediumPlus text-sm -mt-4 ">{post.user.username}</p>
              </div>
              <p className="font-regularPlus text-sm -ml-20 mt-20">{post.description}</p>

            </div>

            {post.images && post.images.length > 0 && (
              <div className="relative rounded-lg flex items-center justify-center">
                <img
                  src={`${apiBaseUrl}${post.images[0].img_path}`}
                  alt="Post"
                  className="w-[380px] h-[430px] rounded-lg flex justify-center  "
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "";
                    e.target.className =
                      "w-full h-64 bg-gray-200 flex rounded-lg items-center justify-center";
                  }}
                />
              </div>
            )}

            <div className="px-4 pt-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-5">
                  <button onClick={() => handleLike(post._id, post.is_liked)}>
                    <Heart
                      size={26}
                      fill={post.is_liked ? "red" : "none"}
                      stroke={post.is_liked ? "red" : "currentColor"}
                    />
                  </button>
                  <button onClick={() => handleOpenComments(post)}>
                    <MessageSquare size={26} />
                  </button>
                </div>

                <div className="relative">
                  <button onClick={(e) => togglePopup(post._id, e)}>
                    <MoreVertical size={24} />
                  </button>

                  {showPopup && activePostId === post._id && (
                    <div
                      ref={popupRef}
                      className="absolute right-0 -mt-8 w-28 h-16 px-4 flex justify-start bg-gray-200 rounded-md shadow-lg z-10 overflow-hidden border border-gray-200"
                    >
                      <button
                        onClick={() => handleSavePost(post._id)}
                        disabled={savingPost}
                        className="flex justify-center items-center w-full px-1 font-lightPlus py-3 text-xs hover:bg-gray-300 transition-colors"
                      >
                       <svg xmlns="http://www.w3.org/2000/svg" className="mr-2" height="24px" viewBox="0 -960 960 960" width="24px" fill="#1f1f1f"><path d="M240-144v-600q0-29.7 21.15-50.85Q282.3-816 312-816h336q29.7 0 50.85 21.15Q720-773.7 720-744v600l-240-96-240 96Zm72-107 168-67 168 67v-493H312v493Zm0-493h336-336Z"/></svg>
                        {savingPost ? "Saving..." : "Save"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-row items-center space-x-4 px-4">
              <p className="text-[11px] text-gray-500 font-lightPlus">
                {post.likesCount} {post.likesCount === 1 ? "like" : "likes"}
              </p>
              {post.commentCount > 0 && (
                <button
                  onClick={() => handleOpenComments(post)}
                  className="text-[11px] font-lightPlus text-gray-500"
                >
                  {post.commentCount}{" "}
                  {post.commentCount === 1 ? "comment" : "comments"}
                </button>
              )}
            </div>
          </div>
        ))
      )}

      {selectedPost && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex flex-col">
          <div
            ref={commentSectionRef}
            className="bg-white rounded-t-xl mt-auto flex flex-col h-[80vh]"
          >
            <div className="flex items-center p-4 space-x-6">
              <h2 className="text-large text-black font-regularPlus flex-1">
                Comments
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {loadingComments ? (
                <div className="flex justify-center items-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-black" />
                </div>
              ) : comments.length === 0 ? (
                <div className="text-center py-2 text-sm text-black">
                  No comments yet
                </div>
              ) : (
                comments.map((comment) => (
                  <div key={comment._id} className="mb-4 -mt-2">
                    <div className="flex">
                      <div className="w-8 h-8 rounded-full bg-purple-200 flex items-center justify-center mr-3 flex-shrink-0 overflow-hidden">
                        {comment.user.photo && comment.user.photo.img_path ? (
                          <img
                            src={`${apiBaseUrl}${comment.user.photo.img_path}`}
                            alt={comment.user.username}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "";
                              e.target.parentNode.classList.add(
                                "bg-purple-200"
                              );
                              e.target.parentNode.innerHTML = `<span class="text-xs text-purple-800">${comment.user.username[0].toUpperCase()}</span>`;
                            }}
                          />
                        ) : (
                          <span className="text-xs text-purple-800">
                            {comment.user?.username
                              ? comment.user.username[0].toUpperCase()
                              : "U"}
                          </span>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="rounded-2xl p-3">
                          <p className="font-regularPlus -ml-4 text-[15px]">
                            {comment.user?.username || "Unknown User"}
                          </p>
                        </div>
                        <p className="text-sm border shadow-md -ml-4 rounded-2xl p-2">
                          {comment.text}
                        </p>
                        <div className="flex mt-3 text-[11px] font-lightPlus -ml-2 text-gray-500 space-x-4">
                          <button
                            className="font-medium"
                            onClick={() => handleViewReplies(comment)}
                          >
                            {showReplies[comment._id]
                              ? "Hide Replies"
                              : "View Replies"}
                          </button>
                          <button
                            className="font-medium"
                            onClick={() => handleReply(comment)}
                          >
                            Reply
                          </button>
                        </div>
                      </div>
                    </div>
                    {showReplies[comment._id] && replies[comment._id] && (
                      <div className="ml-11 mt-2 space-y-3">
                        {replies[comment._id].map((reply) => (
                          <div key={reply._id} className="flex">
                            <div className="w-6 h-6 rounded-full bg-purple-200 flex items-center justify-center mr-2 flex-shrink-0 overflow-hidden">
                              {reply.user.photo && reply.user.photo.img_path ? (
                                <img
                                  src={`${apiBaseUrl}${reply.user.photo.img_path}`}
                                  alt={reply.user.username}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = "";
                                    e.target.parentNode.classList.add(
                                      "bg-purple-200"
                                    );
                                    e.target.parentNode.innerHTML = `<span class="text-xs text-purple-800">${reply.user.username[0].toUpperCase()}</span>`;
                                  }}
                                />
                              ) : (
                                <span className="text-xs text-purple-800">
                                  {reply.user?.username
                                    ? reply.user.username[0].toUpperCase()
                                    : "U"}
                                </span>
                              )}
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-xs">
                                {reply.user?.username || "Unknown User"}
                              </p>
                              <p className="text-xs border shadow-md p-2 rounded-xl">
                                {reply.text}
                              </p>
                              <button
                                className="mt-1 text-xs text-gray-500 font-medium"
                                onClick={() => handleReplyToReply(reply)}
                              >
                                Reply
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
            <div className="p-2">
              <form
                onSubmit={handleSubmitComment}
                className="flex items-center w-full"
              >
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="18"
                      viewBox="0 -960 960 960"
                      width="18"
                      fill="#6B7280"
                    >
                      <path d="M240-384h480v-72H240v72Zm0-132h480v-72H240v72Zm0-132h480v-72H240v72Zm-72 408q-29.7 0-50.85-21.15Q96-282.3 96-312v-480q0-29.7 21.15-50.85Q138.3-864 168-864h624q29.7 0 50.85 21.15Q864-821.7 864-792v696L720-240H168Z" />
                    </svg>
                  </span>


                  <input
                    type="text"
                    id="comment"
                    placeholder=" "
                    className="peer w-full border border-black rounded-lg py-3 pl-10 pr-4 focus:outline-none focus:ring-1 focus:ring-black"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    disabled={submittingComment}
                    ref={commentInputRef}
                  />
                  <label
                    htmlFor="comment"
                    className={`absolute left-10 px-1 bg-white transition-all ${commentText
                      ? "top-[-10px] text-sm font-lightPlus text-black"
                      : "top-4 text-sm font-lightPlus text-black"
                      } peer-focus:top-[-10px] peer-focus:text-sm peer-focus:text-black`}
                  >
                    Write comment
                  </label>
                </div>
                <button
                  type="submit"
                  className="ml-2 mr-5 "
                  disabled={!commentText.trim() || submittingComment}
                >
                  <SendIcon
                    size={20}
                    className={
                      commentText.trim() ? "text-gray-700" : "text-gray-700"
                    }
                  />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
      {showReplyView && selectedComment && selectedPost && (
        <ReplyView
          comment={selectedComment}
          onClose={() => {
            setShowReplyView(false);
            setSelectedComment(null);
          }}
          postId={selectedPost._id}
          apiBaseUrl={apiBaseUrl}
          setSelectedComment={setSelectedComment}
          fetchReplies={fetchReplies}
        />
      )}
    </div>
  );
}