import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useNavigate } from "react-router";
import axios from "axios";

const Notifications = () => {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();

  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("access_token");
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await axios.get(`${apiBaseUrl}/api/notification/user`, {
        params: { page, limit: 15 },
        headers: { Authorization: `Bearer ${token}` },
      });

      const { results, total_count } = response.data.payload;
      console.log("API Response:", { results, total_count }); // Debug log
      setNotifications((prev) =>
        page === 0 ? results : [...prev, ...results]
      );
      setTotalCount(total_count);
      setHasMore(page * 15 + results.length < total_count);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      if (error.response?.status === 401) {
        setError("Please login to view notifications");
      } else {
        setError("Failed to load notifications. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, [page, apiBaseUrl]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleLoadMore = () => {
    if (hasMore) setPage((prev) => prev + 1);
  };

  const handleRetry = () => {
    setPage(0);
    fetchNotifications();
  };

  const handleScroll = (e) => {
    const scrollTop = e.target.scrollTop;
    console.log("Scroll position:", scrollTop); // Debug log
    setIsScrolled(scrollTop > 0);
  };

  console.log("totalCount" ,totalCount);
  
  return (
    <div className="flex flex-col h-screen bg-whiteText">
      {/* Header */}
      <div
        className={`flex items-center gap-4 p-4 transition-colors duration-200 ${
          isScrolled ? "bg-[#f5f5f5]" : "bg-whiteText"
        }`}
      >
        <ArrowLeft
          className="text-lg text-black cursor-pointer"
          onClick={() => navigate("/")}
        />
        <span className="text-xl font-medium text-black">Notifications</span>
      </div>

      {/* Content */}
      <div
        className="flex-1 flex flex-col bg-white overflow-y-auto px-4 min-h-0"
        onScroll={handleScroll}
      >
        {error ? (
          <div className="flex-1 flex flex-col items-center justify-center p-4">
            <p className="text-red-500 mb-4">{error}</p>
            <button
              onClick={handleRetry}
              className="px-4 py-2 bg-purple-600 text-white rounded"
            >
              Retry
            </button>
          </div>
        ) : loading && notifications.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="flex justify-center items-center h-screen">
              <Loader2 className="w-12 h-12 text-black animate-spin" />
            </div>
          </div>
        ) : notifications.length > 0 ? (
          <div className="bg-[#f5f5f5]">
            {notifications.map((notification, index) => (
              <div
                key={`${notification.id}-${index}`}
                className="flex items-center justify-between py-6 px-4 border-b border-gray-100"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-purple-200 rounded-full flex items-center justify-center">
                    <span className="text-[#eaddff] font-medium text-sm">
                      {(notification.title || notification.message || "")
                        .charAt(0)
                        .toUpperCase()}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <p className="text-black font-medium text-base">
                      {notification.title || notification.message}
                    </p>
                    <p className="text-black text-xs">A</p>
                  </div>
                </div>
                <span className="text-black text-xs">
                  {notification.created_at || "19 May 2025"}
                </span>
              </div>
            ))}
            {hasMore && (
              <div className="p-4 flex justify-center">
                <button
                  onClick={handleLoadMore}
                  disabled={loading}
                  className="px-4 py-2 bg-purple-600 text-white rounded disabled:opacity-50"
                >
                  {loading ? "Loading..." : "Load More"}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-black font-medium text-lg">
              You don't have any notifications
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;