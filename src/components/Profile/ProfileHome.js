import { useState, useEffect } from "react";
import Navbar from "../Navbar";
import BottomNav from "../BottomNavi";
import SettingPopup from "../../components/Profile/SettingPopup";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import CameraAltRoundedIcon from '@mui/icons-material/CameraAltRounded';
import logo from '../../assets/logo.png';

export default function ProfileHome() {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  // State for active tab (Ads/Saved)
  const [activeTab, setActiveTab] = useState("Ads");
  // State for settings popup visibility
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  // State for user data with default values
  const [userData, setUserData] = useState({
    username: "",
    email: "",
    photo: { img_path: "" },
    adsCount: 0,
    refType: "",
  });
  // State for ads and saved items
  const [adsData, setAdsData] = useState({
    count: 0,
    results: [],
    loading: true,
    error: null,
  });
  const [savedData, setSavedData] = useState({
    count: 0,
    results: [],
    loading: true,
    error: null,
  });
  // Loading state for API calls
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch user profile data on component mount
  useEffect(() => {
    const accessToken = localStorage.getItem("access_token");

    // Redirect to login if no access token
    if (!accessToken) {
      navigate("/login");
      return;
    }

    const fetchUserProfile = async () => {
      try {
        setLoading(true);

        // API call to get user profile
        const response = await axios.get(`${apiBaseUrl}/api/auth/profile`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        // Update user data if successful
        if (response.data.status === "success") {
          setUserData({
            username: response.data.payload.username || "",
            email: response.data.payload.email || "",
            photo: response.data.payload.photo || { img_path: "" },
            adsCount: response.data.payload.refId?.numberOfOfferings || 0,
            refType: response.data.payload.refType || "",
          });
        }
      } catch (error) {
        console.error("Error fetching profile:", error);

        // Handle unauthorized/forbidden errors
        if (error.response?.status === 403 || error.response?.status === 401) {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("userType");
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [navigate, apiBaseUrl]);

  // Fetch ads and saved items when tab changes
  useEffect(() => {
    const accessToken = localStorage.getItem("access_token");
    if (!accessToken) return;

    const fetchData = async () => {
      try {
        if (activeTab === "Ads") {
          setAdsData((prev) => ({ ...prev, loading: true }));
          const response = await axios.get(
            `${apiBaseUrl}/api/ads/user?page=1&limit=20`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            }
          );
          setAdsData({
            count: response.data.payload.count,
            results: response.data.payload.results,
            loading: false,
            error: null,
          });
        } else if (activeTab === "Saved") {
          setSavedData((prev) => ({ ...prev, loading: true }));
          const response = await axios.get(
            `${apiBaseUrl}/api/saved/Ad/?page=1&limit=20`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            }
          );
          setSavedData({
            count: response.data.payload.count,
            results: response.data.payload.results,
            loading: false,
            error: null,
          });
        }
      } catch (error) {
        console.error(`Error fetching ${activeTab} data:`, error);
        if (activeTab === "Ads") {
          setAdsData((prev) => ({
            ...prev,
            loading: false,
            error: error.message,
          }));
        } else {
          setSavedData((prev) => ({
            ...prev,
            loading: false,
            error: error.message,
          }));
        }

        // Handle unauthorized/forbidden errors
        if (error.response?.status === 403 || error.response?.status === 401) {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("userType");
          navigate("/login");
        }
      }
    };

    fetchData();
  }, [activeTab, navigate, apiBaseUrl]);

  // Helper function to construct image URL for ads
  const getAdImageUrl = (imagePath) => {
    if (!imagePath) {
      return "/placeholder-car.jpg";
    }
    // Remove leading double slashes and construct full URL
    const cleanPath = imagePath.startsWith("//")
      ? imagePath.slice(1)
      : imagePath;
    return cleanPath.startsWith("http")
      ? cleanPath
      : `${apiBaseUrl}${cleanPath}`;
  };

  // Helper function to construct user profile image URL
  const getImageUrl = () => {
    if (!userData.photo || !userData.photo.img_path) {
       return logo;
    }
    // Return as-is if it's already a full URL
    if (userData.photo.img_path.startsWith("http")) {
      return userData.photo.img_path;
    }
    // Construct full URL from base path
    return `${apiBaseUrl}${userData.photo.img_path}`;
  };
  // Handle ad click navigation
  const handleAdClick = (ad) => {
    const slug = `${ad.label.toLowerCase().replace(/\s+/g, '-')}-${ad._id}`;
    navigate(`/cardetails/${slug}`); 
  };

  // Check if user is an Individual (vs Business/Dealer)
  const isIndividual = userData.refType === "Individual";


  // Render content based on active tab
  const renderTabContent = () => {
    if (activeTab === "Ads") {
      if (adsData.loading) {
        return (
          <button className="w-full flex justify-center items-center ">
            <span className="material-symbols-outlined animate-spin text-blackColor text-[32px]">
              circle
            </span>
          </button>
        );
      }
      if (adsData.error || adsData.results.length === 0) {
        console.log("Error or no ads detected:", { error: adsData.error, resultsLength: adsData.results.length }); // Debug log
        return (
          <div className="fixed bottom-0 left-0 right-0 bg-black text-white px-4 py-3 text-start shadow-md space-y-1 z-50">
            <p className="font-regularPlus text-[15px]">Error during Delete workshop:</p>
            <p className="font-lightPlus text-sm">Ad not found</p>
          </div>
        );
      }
      if (adsData.count === 0) {
        return (
          <div className="p-4 text-center font-lightPlus text-sm text-black">
            You haven't posted any ads yet
          </div>
        );
      }
      return (
        <div className="p-4">
          {/* <p className="text-sm text-gray-600 mb-4">
            You have {adsData.count} ads
          </p> */}
          <div className="grid grid-cols-3 divide-x divide-gray-300 ">
            {adsData.results.map((ad) => (
              <div key={ad._id} className=" overflow-hidden"
                onClick={() => handleAdClick(ad)}
              >
                <img
                  src={getAdImageUrl(ad.images)}
                  alt={ad.label}
                  className="w-full h-24 "
                  // onError={(e) => {
                  //   e.target.src = "/placeholder-car.jpg"; // Fallback on error
                  // }}
                />
              </div>
            ))}
          </div>
        </div>
      );
    } else {
      if (savedData.loading) {
        return (
          <button className="w-full flex justify-center items-center ">
            <span className="material-symbols-outlined animate-spin text-blackColor text-[32px]">
              circle
            </span>
          </button>
        );
      }
      if (savedData.error) {
        return (
          <div className="fixed bottom-0 left-0 right-0 bg-black text-white px-4 py-3 text-start shadow-md space-y-1 z-50">
            <p className="font-regularPlus text-[15px]">Error loading saved items:</p>
            <p className="font-lightPlus text-sm">{savedData.error}</p>
          </div>
        );
      }
      if (savedData.count === 0) {
        return (
          <div className="p-4 text-center font-lightPlus text-sm text-black">
            No saved items yet
          </div>
        );
      }
      return (
        <div className="">
          {/* <p className="text-sm text-gray-600 mb-4">
            You have {savedData.count} saved items
          </p> */}
          <div className="grid grid-cols-2 ">
            {savedData.results.map((item) => (
              <div key={item._id} className=" overflow-hidden">
                <img
                  src={getAdImageUrl(item.images)}
                  alt={item.label}
                  className="w-32 h-32 object-cover"
                  onError={(e) => {
                    e.target.src = "/placeholder-car.jpg"; // Fallback on error
                  }}
                />
                {/* <div className="p-2">
                  <h3 className="text-sm font-medium truncate">{item.label}</h3>
                  <p className="text-xs text-gray-600">{item.demand} PKR</p>
                </div> */}
              </div>
            ))}
          </div>
        </div>
      );
    }
  };

  return (
    <div>
      <Navbar />

      <div className="max-w-md mx-auto bg-whiteText h-screen p-4">
        {/* Top Navigation Bar */}


        {/* Profile Section */}
        <div className="flex items-center mb-6 mt-10">
          <div className="relative">
            {/* Profile picture with loading state */}
            {loading ? (
              <div className="w-20 h-20 bg-gray-200 rounded-full animate-pulse border border-gray-500"></div>
            ) : (
              <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center overflow-hidden border border-gray-500">
                {getImageUrl() ? (
                  <img
                    src={getImageUrl()}
                    alt={userData.username}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = "/placeholder.svg"; // Fallback on error
                    }}
                  />
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-purple-600"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z"
                    />
                  </svg>
                )}
              </div>
            )}
            {/* Edit profile icon */}
            <div className="absolute -bottom-1 -right-1 -mt-2 w-8 h-8 bg-blackColor rounded-full flex items-center justify-center">
              <CameraAltRoundedIcon className="h-3 w-3  text-white" />

            </div>
          </div>
          {/* User info */}
          <div className="ml-4">
            {loading ? (
              // Loading placeholders
              <>
                <div className="h-5 bg-gray-200 rounded w-24 mb-2 animate-pulse"></div>
                <div className="h-4 bg-gray-200 rounded w-40 mb-2 animate-pulse"></div>
                <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
              </>
            ) : (
              // Actual user data
              <>
                <h2 className="text-lg text-blackColor font-regularPlus">
                  {userData.username || "Guest User"}
                </h2>
                <p className="text-[13px] font-lightPlus text-gray-700">
                  {userData.email || "Please login to view your profile"}
                </p>
                {userData.refType !== "Individual" && (
                  <p className="text-xs font-lightPlus text-gray-500">{adsData.count} Ads</p>
                )}
              </>
            )}
          </div>
        </div>

        {/* Menu Buttons - Modified layout based on user type */}
        <div className="mb-6">
          {/* Individual User Layout */}
          {isIndividual ? (
            <div className="space-y-3">
              {/* Financing button - full width */}
              <button
                className="flex items-center justify-center w-full py-2 px-4 border border-blackColor rounded-full text-blackColor text-sm font-lightPlus"
                onClick={() => navigate("/myfinancing")}
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="mr-2" height="18px" viewBox="0 -960 960 960" width="18px" fill="#1f1f1f">
                  <path d="M216-96q-29.7 0-50.85-21.15Q144-138.3 144-168v-412q-21-8-34.5-26.5T96-648v-144q0-29.7 21.15-50.85Q138.3-864 168-864h624q29.7 0 50.85 21.15Q864-821.7 864-792v144q0 23-13.5 41.5T816-580v411.86Q816-138 794.85-117T744-96H216Zm-48-552h624v-144H168v144Zm216 240h192v-72H384v72Z" />
                </svg>

                Financing
              </button>

              {/* Settings and Bookings buttons in 2-column layout below */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  className="flex items-center justify-center py-2  px-4 border border-blackColor rounded-full text-blackColor font-lightPlus text-sm"
                  onClick={() => setIsPopupOpen(true)}
                >
                  <SettingsOutlinedIcon style={{ fontSize: "18px" }} className="mr-2 text-blackColor" />


                  Settings
                </button>

                <button
                  className="flex items-center justify-center py-2 px-4 border border-blackColor rounded-full text-blackColor font-lightPlus text-sm"
                  onClick={() => navigate("/prebooking")}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 -960 960 960"
                    fill="currentColor"
                    className="h-4 w-4 mr-2 text-blackColor"
                  >
                    <path d="M288-48q-29.7 0-50.85-21.15Q216-90.3 216-120v-720q0-33 19.5-52.5T288-912h384q29.7 0 50.85 21.15Q744-869.7 744-840v144q20 0 34 14t14 34v96q0 20-14 34t-34 14v384q0 29.7-21.15 50.85Q701.7-48 672-48H288Zm0-72h384v-720H288v720Zm0 0v-720 720Zm72-192h240q20.4 0 34.2-13.8Q648-339.6 648-360v-72q-20 0-34-13.8T600-480q0-20.4 13.8-34.2Q627.6-528 648-528v-72q0-20.4-13.8-34.2Q620.4-648 600-648H360q-20.4 0-34.2 13.8Q312-620.4 312-600v72q20 0 34 13.8t14 34.2q0 20.4-13.8 34.2Q332.4-432 312-432v72q0 20.4 13.8 34.2Q339.6-312 360-312Zm120-63q-9 0-15-6t-6-15q0-9 6-15t15-6q9 0 15 6t6 15q0 9-6 15t-15 6Zm0-84q-9 0-15-6t-6-15q0-9 6-15t15-6q9 0 15 6t6 15q0 9-6 15t-15 6Zm0-84q-9 0-15-6t-6-15q0-9 6-15t15-6q9 0 15 6t6 15q0 9-6 15t-15 6Z" />
                  </svg>
                  Bookings
                </button>
              </div>
            </div>
          ) : (
            // Non-Individual User Layout (Business/Dealer)
            <div className="grid grid-cols-2 gap-3">
              {/* Settings button */}
              <button
                className="flex items-center justify-center py-2 px-4 border border-blackColor rounded-full text-blackColor font-lightPlus text-sm"
                onClick={() => setIsPopupOpen(true)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 mr-2 text-blackColor"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z"
                    clipRule="evenodd"
                  />
                </svg>
                Settings
              </button>

              <button
                className="flex items-center justify-center py-2 px-4 border border-blackColor rounded-full text-blackColor font-lightPlus text-sm"
                onClick={() => navigate("/prebooking")}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 -960 960 960"
                  fill="currentColor"
                  className="h-4 w-4 mr-2 text-blackColor"
                >
                  <path d="M288-48q-29.7 0-50.85-21.15Q216-90.3 216-120v-720q0-33 19.5-52.5T288-912h384q29.7 0 50.85 21.15Q744-869.7 744-840v144q20 0 34 14t14 34v96q0 20-14 34t-34 14v384q0 29.7-21.15 50.85Q701.7-48 672-48H288Zm0-72h384v-720H288v720Zm0 0v-720 720Zm72-192h240q20.4 0 34.2-13.8Q648-339.6 648-360v-72q-20 0-34-13.8T600-480q0-20.4 13.8-34.2Q627.6-528 648-528v-72q0-20.4-13.8-34.2Q620.4-648 600-648H360q-20.4 0-34.2 13.8Q312-620.4 312-600v72q20 0 34 13.8t14 34.2q0 20.4-13.8 34.2Q332.4-432 312-432v72q0 20.4 13.8 34.2Q339.6-312 360-312Zm120-63q-9 0-15-6t-6-15q0-9 6-15t15-6q9 0 15 6t6 15q0 9-6 15t-15 6Zm0-84q-9 0-15-6t-6-15q0-9 6-15t15-6q9 0 15 6t6 15q0 9-6 15t-15 6Zm0-84q-9 0-15-6t-6-15q0-9 6-15t15-6q9 0 15 6t6 15q0 9-6 15t-15 6Z" />
                </svg>
                Bookings
              </button>

              {/* Workshop button - only for non-Individual users */}
              <button
                className="flex items-center justify-center py-2 px-4 border border-blackColor rounded-full text-blackColor font-lightPlus text-sm"
                onClick={() => navigate("/your-workshops")}
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="mr-2" height="18px" viewBox="0 -960 960 960" width="18px" fill="#1f1f1f"><path d="M168-144q-29.7 0-50.85-21.15Q96-186.3 96-216v-432q0-29.7 21.15-50.85Q138.3-720 168-720h168v-72.21Q336-822 357.18-843q21.17-21 50.91-21h144.17Q582-864 603-842.85q21 21.15 21 50.85v72h168q29.7 0 50.85 21.15Q864-677.7 864-648v432q0 29.7-21.15 50.85Q821.7-144 792-144H168Zm0-72h624v-432H168v432Zm240-504h144v-72H408v72ZM168-216v-432 432Z" /></svg>
                Workshop
              </button>



              {/* Financing button - regular width */}
              <button
                className="flex items-center justify-center py-2 px-4 border border-blackColor rounded-full text-blackColor font-lightPlus text-sm"
                onClick={() => navigate("/myfinancing")}
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="mr-2" height="18px" viewBox="0 -960 960 960" width="18px" fill="#1f1f1f">
                  <path d="M216-96q-29.7 0-50.85-21.15Q144-138.3 144-168v-412q-21-8-34.5-26.5T96-648v-144q0-29.7 21.15-50.85Q138.3-864 168-864h624q29.7 0 50.85 21.15Q864-821.7 864-792v144q0 23-13.5 41.5T816-580v411.86Q816-138 794.85-117T744-96H216Zm-48-552h624v-144H168v144Zm216 240h192v-72H384v72Z" />
                </svg>



                Financing
              </button>
            </div>
          )}
        </div>

        {/* Tabs Section */}
        <div className="w-full max-w-md mx-auto mt-6">
          <div className="flex justify-evenly items-center font-lightPlus border-b border-gray-200 shadow-md rounded-t-md">
            <button
              className={`w-8 py-2 text-sm  font-lightPlus ${activeTab === "Ads"
                ? "border-b-2 border-blackColor text-blackColor font-lightPlus"
                : "text-gray-500"
                }`}
              onClick={() => setActiveTab("Ads")}
            >
              Ads
            </button>
            <button
              className={`w-8 py-2 text-sm font-lightPlus ${activeTab === "Saved"
                ? "border-b-2 border-blackColor text-blackColor font-lightPlus"
                : "text-gray-500"
                }`}
              onClick={() => setActiveTab("Saved")}
            >
              Saved
            </button>
          </div>

          {/* Tab content */}
          <div className="border border-gray-200 border-t-0 rounded-b-md h-72 shadow-md bg-whiteText overflow-y-auto">
            {renderTabContent()}
          </div>
        </div>
      </div>
      {/* Bottom Navigation */}
      <BottomNav />
      {/* Settings Popup */}
      <SettingPopup isOpen={isPopupOpen} setIsOpen={setIsPopupOpen} />
    </div>
  );
}
