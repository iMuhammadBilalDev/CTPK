import { useState, useEffect } from "react";
import BottomNav from "../../BottomNavi";
import Navbar from "../../Navbar";
import { useNavigate } from "react-router";
import { Loader2 } from 'lucide-react';
import SearchBar from "../../SearchBar";

function Feed() {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userRefType, setUserRefType] = useState(null);
  const [userProfileLoading, setUserProfileLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 1,
  });
  const navigate = useNavigate();

  // Fetch user profile to get refType
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setUserProfileLoading(true);
        const token = localStorage.getItem("access_token");
        
        if (!token) {
          console.log("No token found");
          setUserProfileLoading(false);
          return;
        }

        console.log("Token found, fetching profile...");

        // Try multiple possible endpoints
        const endpoints = [
          `${apiBaseUrl}/api/auth/profile`
        ];

        let profileData = null;

        for (const endpoint of endpoints) {
          try {
            console.log(`Trying endpoint: ${endpoint}`);
            
            const response = await fetch(endpoint, {
              method: 'GET',
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            });

            console.log(`Response status for ${endpoint}:`, response.status);
            
            if (response.ok) {
              const data = await response.json();
              console.log(`Response data from ${endpoint}:`, data);
              
              // Check for refType in various possible locations
              if (data.refType) {
                profileData = { refType: data.refType };
                console.log(`Found refType directly: ${data.refType}`);
                break;
              } else if (data.payload && data.payload.refType) {
                profileData = { refType: data.payload.refType };
                console.log(`Found refType in payload: ${data.payload.refType}`);
                break;
              } else if (data.user && data.user.refType) {
                profileData = { refType: data.user.refType };
                console.log(`Found refType in user: ${data.user.refType}`);
                break;
              } else if (data.data && data.data.refType) {
                profileData = { refType: data.data.refType };
                console.log(`Found refType in data: ${data.data.refType}`);
                break;
              } else {
                console.log(`No refType found in ${endpoint} response`);
              }
            } else {
              console.log(`Failed to fetch from ${endpoint}:`, response.status);
            }
          } catch (endpointError) {
            console.log(`Error with endpoint ${endpoint}:`, endpointError.message);
            continue;
          }
        }

        if (profileData && profileData.refType) {
          setUserRefType(profileData.refType);
        } else {
          console.log("No refType found from any API endpoint, checking localStorage...");
          
          // Check all possible localStorage keys
          const possibleKeys = [
            'user_data',
            'userInfo', 
            'userData',
            'user',
            'profile',
            'currentUser'
          ];

          for (const key of possibleKeys) {
            try {
              const storedData = localStorage.getItem(key);
              if (storedData) {
                console.log(`Found data in localStorage key '${key}':`, storedData);
                const parsedData = JSON.parse(storedData);
                if (parsedData.refType) {
                  console.log(`Found refType in localStorage '${key}': ${parsedData.refType}`);
                  setUserRefType(parsedData.refType);
                  break;
                }
              }
            } catch (parseError) {
              console.log(`Error parsing localStorage key '${key}':`, parseError);
            }
          }
        }

      } catch (error) {
        console.error("Error in fetchUserProfile:", error);
      } finally {
        setUserProfileLoading(false);
      }
    };

    fetchUserProfile();
  }, [apiBaseUrl]);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError(null);

        const token = localStorage.getItem("access_token");
        if (!token) {
          throw new Error("Authentication token not found");
        }

        const response = await fetch(
          `${apiBaseUrl}/api/post?limit=${pagination.limit}&page=${pagination.page}`,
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
          setPagination((prev) => ({
            ...prev,
            total: data.payload.total_count,
            pages: data.payload.pages,
          }));
        } else {
          throw new Error(data.message || "API request failed");
        }
      } catch (error) {
        console.error("Error fetching posts:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    // Only fetch posts after user profile is loaded
    if (!userProfileLoading) {
      fetchPosts();
    }
  }, [pagination.page, pagination.limit, apiBaseUrl, userProfileLoading]);

  // Check if user can see the buttons (Company or Dealership only, NOT Individual)
  const canShowButtons = userRefType === "Company" || userRefType === "Dealership";

  console.log("=== DETAILED DEBUG INFO ===");
  console.log("Current userRefType:", userRefType);
  console.log("Can show buttons:", canShowButtons);
  console.log("User profile loading:", userProfileLoading);
  console.log("All localStorage keys:", Object.keys(localStorage));
  
  // Log all localStorage contents for debugging
  Object.keys(localStorage).forEach(key => {
    try {
      const value = localStorage.getItem(key);
      // eslint-disable-next-line no-mixed-operators
      if (value && value.includes('ref') || value.includes('Type')) {
        console.log(`localStorage['${key}']:`, value);
      }
    } catch (e) {
      // Ignore parsing errors
    }
  });

  return (
    <div className="min-h-screen bg-whiteText">
      <Navbar />
     <div className="fixed top-16 left-0 w-full z-50 bg-white px-4">
  <SearchBar />
</div>
      
      {/* Only show buttons for Company and Dealership users (NOT Individual) */}
      {!userProfileLoading && canShowButtons && (
        <div className="flex space-x-4 w-full max-w-sm mx-auto justify-center pt-36  px-2">
          <button
            className="px-6 py-2.5 rounded-full text-sm font-lightPlus flex-1 bg-blackColor text-whiteText "
            onClick={() => navigate("/create-post")}
          >
            Create Post
          </button>

          <button
            className="px-6 py-2.5 rounded-full text-sm font-lightPlus flex-1 bg-white text-blackColor border border-black "
            onClick={() => navigate("/your-post")}
          >
            Your Posts
          </button>
        </div>
      )}

      {/* Show message for Individual users */}
      {!userProfileLoading && userRefType === "Individual" && (
        <div className="text-center text-sm text-gray-500 mt-4 px-4">
        </div>
      )}

      {/* Show loading state while profile is being fetched */}
      {userProfileLoading && (
        <div className="flex justify-center items-center py-4">
          <div className="text-sm text-gray-500"></div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-14 w-14 text-[#6750a4] animate-spin" />
        </div>
      ) : error ? (
        <div className="text-center py-8 text-red-500">{error}</div>
      ) : (
        <div className="mt-4 max-w-2xl mx-auto px-4">
          {posts.length > 0 ? (
            <>
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="p-4 mb-4 bg-white rounded-lg shadow border border-gray-200"
                >
                  <h3 className="font-bold text-lg">
                    {post.title || "Untitled Post"}
                  </h3>
                  <p className="mt-2 text-gray-600">
                    {post.content || "No content available"}
                  </p>
                  {post.images && post.images.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {post.images.map((img, idx) => (
                        <img
                          key={idx}
                          src={`${apiBaseUrl}${img.url}`}
                          alt="Post attachment"
                          className="w-full h-24 object-cover rounded"
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Pagination controls */}
              <div className="flex justify-between mt-4">
                <button
                  disabled={pagination.page === 1}
                  onClick={() =>
                    setPagination((prev) => ({ ...prev, page: prev.page - 1 }))
                  }
                  className="px-4 py-2 rounded bg-gray-200 disabled:opacity-50"
                >
                  Previous
                </button>
                <span>
                  Page {pagination.page} of {pagination.pages}
                </span>
                <button
                  disabled={pagination.page >= pagination.pages}
                  onClick={() =>
                    setPagination((prev) => ({ ...prev, page: prev.page + 1 }))
                  }
                  className="px-4 py-2 rounded bg-gray-200 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </>
          ) : (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-14 w-14 text-[#6750a4] animate-spin" />
            </div>
          )}
        </div>
      )}

      <BottomNav />
    </div>
  );
}

export default Feed;