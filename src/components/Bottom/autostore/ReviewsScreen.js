import React, { useState, useEffect, useCallback } from "react";
import { Star } from "lucide-react";
import { useNavigate } from "react-router";

// Define apiBaseUrl using environment variable
const apiBaseUrl = process.env.REACT_APP_API_URL || "https://vps.cartraderpk.com";

const ReviewsScreen = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  const fetchReviews = useCallback(async (isRefresh = false) => {
    // Use apiBaseUrl in API_CONFIG
    const API_CONFIG = {
      baseUrl: `${apiBaseUrl}/api/review`,
      params: {
        limit: 6,
        page: 1,
        entity_id: "68514d0f1614808853abd105",
        entity_type: "AutoStore",
      },
    };

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError(null);

    try {
      const queryParams = new URLSearchParams(API_CONFIG.params);
      const response = await fetch(`${API_CONFIG.baseUrl}?${queryParams}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.status === "success") {
        setReviews(data.payload.results || []);
      } else {
        throw new Error("API returned error status");
      }
    } catch (err) {
      setError(err.message);
      console.error("Error fetching reviews:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []); // Empty deps array is fine since apiBaseUrl is stable

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleRefresh = () => {
    fetchReviews(true);
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        className={`w-4 h-4 ${index < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
          }`}
      />
    ));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="w-full max-w-md mx-auto min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white">
        <div className="flex items-center px-4 space-x-8 py-4">
          <button onClick={() => navigate(-1)} className="mr-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6 text-black"
              viewBox="0 -960 960 960"
              fill="#1f1f1f"
            >
              <path d="m330-444 201 201-51 51-288-288 288-288 51 51-201 201h438v72H330Z" />
            </svg>

          </button>{" "}
          <h1 className="text-large font-regularPlus text-black">All Reviews</h1>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4">
        {loading && !refreshing ? (
          <div
            className="flex flex-col items-center justify-center"
            style={{ paddingTop: "200px" }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-10 h-10 animate-spin text-black mb-2"
              viewBox="0 -960 960 960"
              fill="#1f1f1f"
            >
              <path d="M480.28-96Q401-96 331-126t-122.5-82.5Q156-261 126-330.96t-30-149.5Q96-560 126-629.5q30-69.5 82.5-122T330.96-834q69.96-30 149.5-30t149.04 30q69.5 30 122 82.5T834-629.28q30 69.73 30 149Q864-401 834-331t-82.5 122.5Q699-156 629.28-126q-69.73 30-149 30Zm-.28-72q130 0 221-91t91-221q0-130-91-221t-221-91q-130 0-221 91t-91 221q0 130 91 221t221 91Zm0-312Z" />
            </svg>

          </div>
        ) : error ? (
          <div
            className="flex flex-col items-center justify-center"
            style={{ paddingTop: "200px" }}
          >
            <p className="text-red-500 text-sm text-center mb-4">
              Error loading reviews
            </p>
            <button
              onClick={handleRefresh}
              className="flex items-center px-4 py-2 bg-red-500 text-white text-sm rounded-full"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4 mr-2"
                viewBox="0 -960 960 960"
                fill="#1f1f1f"
              >
                <path d="M480-192q-120 0-204-84t-84-204q0-120 84-204t204-84q65 0 120.5 27t95.5 72v-99h72v240H528v-72h131q-29-44-76-70t-103-26q-90 0-153 63t-63 153q0 90 63 153t153 63q84 0 144-55.5T693-456h74q-9 112-91 188t-196 76Z" />
              </svg>

              Try Again
            </button>
          </div>
        ) : reviews.length === 0 ? (
          <div
            className="flex flex-col items-center text-center"
            style={{ paddingTop: "200px" }}
          >
            <h2 className="text-[15px] font-regularPlus text-black mb-2 -mt-44">
              Nothing Here!
            </h2>
            <p className="text-sm font-lightPlus text-black mb-8 leading-relaxed">
              There are no Review available right now
            </p>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center -mt-7 justify-center font-lightPlus px-6 py-2.5 border shadow-md bg-[#f7f2fa] text-[#6750a4] text-sm  rounded-full border  disabled:opacity-50 transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`w-5 h-5 mr-2 ${refreshing ? "animate-spin" : ""}`}
                viewBox="0 -960 960 960"
                fill="#6750a4"
              >
                <path d="M480-192q-120 0-204-84t-84-204q0-120 84-204t204-84q65 0 120.5 27t95.5 72v-99h72v240H528v-72h131q-29-44-76-70t-103-26q-90 0-153 63t-63 153q0 90 63 153t153 63q84 0 144-55.5T693-456h74q-9 112-91 188t-196 76Z" />
              </svg>

              Refresh
            </button>
          </div>
        ) : (
          <div className="py-4 space-y-3">
            {reviews.map((review, index) => (
              <div
                key={index}
                className="bg-white border border-gray-100 rounded-lg p-4 shadow-sm"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center mb-1">
                      <h3 className="font-medium text-gray-900 text-sm mr-2">
                        {review.reviewer_name || "Anonymous"}
                      </h3>
                      <div className="flex items-center">
                        {renderStars(review.rating || 0)}
                      </div>
                    </div>
                    <p className="text-xs text-gray-400">
                      {review.created_at
                        ? formatDate(review.created_at)
                        : "Date not available"}
                    </p>
                  </div>
                </div>

                {review.comment && (
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {review.comment}
                  </p>
                )}

                {review.reply && (
                  <div className="mt-3 pl-3 border-l-2 border-gray-100">
                    <p className="text-xs font-medium text-gray-700 mb-1">
                      Store Reply:
                    </p>
                    <p className="text-xs text-gray-500">{review.reply}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewsScreen;