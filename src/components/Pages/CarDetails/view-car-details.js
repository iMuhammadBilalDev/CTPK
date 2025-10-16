"use client";

import { useState, useRef, useEffect } from "react";
import ShareIcon from '@mui/icons-material/Share';
import { Helmet } from "react-helmet-async"; // Import Helmet for SEO
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import DirectionsCarFilledIcon from '@mui/icons-material/DirectionsCarFilled';
import AutoGraphIcon from '@mui/icons-material/AutoGraph';
import { useNavigate, useParams } from "react-router";
import axios from "axios";
import io from "socket.io-client";
import OfferPopup from "./OfferPopup";
import DetailSheetGenerator from "./DetailSheetGenerator";

// API and socket connection base URLs

// const baseUrl = "https://vps.cartraderpk.com";
const socketUrl = "https://vps.cartraderpk.com";

// Main component for displaying detailed car information
const ViewCarDetails = ({ carData }) => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const { slug } = useParams();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const touchStartX = useRef(null);
  const touchEndX = useRef(null);
  const [showOfferPopup, setShowOfferPopup] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [userProfile, setUserProfile] = useState(null);

  //  Initializes from localStorage if available, otherwise from carData

  const [offers, setOffers] = useState(() => {
    const defaultOffers = {
      highest: carData?.current_offer_value?.highestBid || 0,
      lowest: carData?.current_offer_value?.lowestBid || 0,
      current: carData?.user_specific_offer?.user_offer_amount || 0,
    };

    try {
      const savedOffers = localStorage.getItem(`offers_${slug}`);
      if (savedOffers) {
        const parsedOffers = JSON.parse(savedOffers);
        return {
          highest: parsedOffers.highest || defaultOffers.highest,
          lowest: parsedOffers.lowest || defaultOffers.lowest,
          current: parsedOffers.current || defaultOffers.current,
        };
      }
    } catch (e) {
      console.error("Error parsing saved offers:", e);
    }

    return defaultOffers;
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  // Style object for displaying car color as a visual element
  const colorStyle = { backgroundColor: `#${carData?.color || "FFFFFF"}` };
  const navigate = useNavigate();
  const socketRef = useRef(null);
  // Extract images array from carData or use empty array if not available
  const images = Array.isArray(carData?.images) ? carData.images : [];

  // Save offers to localStorage whenever they change
  useEffect(() => {
    if (offers && slug) {
      try {
        localStorage.setItem(`offers_${slug}`, JSON.stringify(offers));
        console.log("Offers state updated and saved to localStorage:", offers);
      } catch (e) {
        console.error("Error saving offers to localStorage:", e);
      }
    }
  }, [offers, slug]);

  // Update offers from carData when it changes
  useEffect(() => {
    if (carData?.current_offer_value) {
      setOffers((prev) => {
        const newOffers = {
          highest: carData.current_offer_value.highestBid || prev.highest,
          lowest: carData.current_offer_value.lowestBid || prev.lowest,
          current:
            carData.user_specific_offer?.user_offer_amount || prev.current,
        };
        try {
          localStorage.setItem(`offers_${slug}`, JSON.stringify(newOffers));
        } catch (e) {
          console.error("Error saving offers to localStorage:", e);
        }
        return newOffers;
      });
    }
  }, [carData, slug]);

  // Add scroll event listener to detect when page is scrolled for header styling
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch user profile information on component mount
  useEffect(() => {
    const fetchUserProfile = async () => {
      const token = localStorage.getItem("access_token");
      if (!token) return;
      try {
        const response = await axios.get(`${apiBaseUrl}/api/auth/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.data.status === "success") {
          setUserProfile(response.data.payload);
          localStorage.setItem("user_id", response.data.payload._id);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      }
    };
    fetchUserProfile();
  }, [apiBaseUrl]);

  // Touch event handlers for image gallery swipe navigation
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const difference = touchStartX.current - touchEndX.current;
    if (difference > 50) {
      setCurrentImageIndex((prev) =>
        prev === images.length - 1 ? 0 : prev + 1
      );
    } else if (difference < -50) {
      setCurrentImageIndex((prev) =>
        prev === 0 ? images.length - 1 : prev - 1
      );
    }
  };

  /**
   * Socket.io connection for real-time auction updates
   *
   * Establishes WebSocket connection to receive live updates on:
   * - Current highest and lowest bids
   * - User's specific offer status
   *
   * Reconnects automatically if connection is lost
   * Polls for updates every 10 seconds
   */
  // Socket connection for real-time offer updates
  useEffect(() => {
    if (!carData || !slug) return;

    if (socketRef.current) {
      socketRef.current.disconnect();
    }

    const token = localStorage.getItem("access_token");
    const userId = localStorage.getItem("user_id");

    const socket = io(socketUrl, {
      transports: ["websocket"],
      query: {
        EIO: 4,
        token: token,
      },
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 5000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Socket connected successfully");
      const payload = {
        userId: userId || userProfile?._id || null,
        ads: [slug],
      };
      console.log("Requesting auction data with payload:", payload);
      socket.emit("reqForAdAuctionData", payload);
    });

    socket.on("offerDetails", (offerData) => {
      console.log("Received offerDetails:", offerData);
      if (offerData && offerData.current_offer_value) {
        setOffers((prev) => {
          const newOffers = {
            highest: offerData.current_offer_value.highestBid ?? prev.highest,
            lowest: offerData.current_offer_value.lowestBid ?? prev.lowest,
            current:
              offerData.user_specific_offer?.user_offer_amount ?? prev.current,
          };
          try {
            localStorage.setItem(`offers_${slug}`, JSON.stringify(newOffers));
            console.log("Updated offers saved to localStorage:", newOffers);
          } catch (e) {
            console.error("Error saving offers to localStorage:", e);
          }
          return newOffers;
        });
      }
    });

    socket.on("connect_error", (error) => {
      console.error("Socket.IO connection error:", error);
    });

    socket.on("reconnect", () => {
      console.log("Socket reconnected");
      socket.emit("reqForAdAuctionData", {
        userId: userId || userProfile?._id || null,
        ads: [slug],
      });
    });

    socket.on("disconnect", (reason) => {
      console.log("Socket.IO disconnected:", reason);
    });

    const intervalId = setInterval(() => {
      if (socket.connected) {
        const payload = {
          userId: userId || userProfile?._id || null,
          ads: [slug],
        };
        socket.emit("reqForAdAuctionData", payload);
      }
    }, 10000);

    return () => {
      console.log("Disconnecting socket");
      clearInterval(intervalId);
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [carData, slug, userProfile]);

  /**
   * Handles submission of a new offer/bid
   *
   * Process:
   * 1. Validates user authentication (redirects to login if needed)
   * 2. Refreshes authentication token
   * 3. Validates offer amount against allowed limits
   * 4. Updates UI optimistically
   * 5. Submits offer via Socket.io
   * 6. Handles success/error states
   */

  const handleSubmitOffer = async (offerAmount) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    const previousOffers = { ...offers };

    try {
      let currentToken = localStorage.getItem("access_token");
      if (!currentToken) {
        navigate("/login", { state: { returnUrl: `/car/${slug}` } });
        throw new Error("Please log in to submit an offer");
      }

      // Refresh token
      try {
        const refreshToken = localStorage.getItem("refresh_token");
        if (!refreshToken) {
          navigate("/login", { state: { returnUrl: `/car/${slug}` } });
          throw new Error("Please log in to continue");
        }

        const refreshResponse = await axios.post(
          `${apiBaseUrl}/api/auth/refresh`,
          { refresh_token: refreshToken },
          {
            headers: {
              Authorization: `Bearer ${currentToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (refreshResponse.data.status === "success") {
          currentToken = refreshResponse.data.payload.access_token;
          localStorage.setItem("access_token", currentToken);
          console.log("Token refreshed successfully");
        }
      } catch (refreshError) {
        console.error("Error refreshing token:", refreshError);
        if (refreshError.response?.status === 409) {
          setError("Invalid or missing refresh token. Please log in again.");
          navigate("/login", { state: { returnUrl: `/car/${slug}` } });
          return;
        }
      }

      // Fetch user profile
      try {
        const profileResponse = await axios.get(
          `${apiBaseUrl}/api/auth/profile`,
          {
            headers: {
              Authorization: `Bearer ${currentToken}`,
            },
          }
        );
        if (profileResponse.data.status === "success") {
          setUserProfile(profileResponse.data.payload);
          localStorage.setItem("user_id", profileResponse.data.payload._id);
        }
      } catch (profileError) {
        console.error("Error fetching profile:", profileError);
      }

      const demand = carData?.demand || 0;
      const currentHighest = offers.highest;
      const lowerLimit = demand * 0.75;
      const upperLimit =
        currentHighest === 0 ? demand * 1.35 : currentHighest * 1.35;

      if (offerAmount < lowerLimit || offerAmount > upperLimit) {
        throw new Error(
          "You cannot offer below 25% of the demand price or more than 35% above the current highest offer."
        );
      }

      // Optimistic UI update
      setOffers((prev) => {
        const newOffers = {
          ...prev,
          current: offerAmount,
          highest: Math.max(prev.highest, offerAmount),
          lowest:
            prev.lowest === 0
              ? offerAmount
              : Math.min(prev.lowest, offerAmount),
        };
        try {
          localStorage.setItem(`offers_${slug}`, JSON.stringify(newOffers));
        } catch (e) {
          console.error("Error saving offers to localStorage:", e);
        }
        return newOffers;
      });

      const adId = carData?._id || "";
      console.log("Submitting offer for ad ID:", adId);

      // Submit offer via socket
      if (!socketRef.current?.connected) {
        throw new Error("Socket connection not established. Please try again.");
      }

      const userId = userProfile?._id || localStorage.getItem("user_id");
      if (!userId) {
        throw new Error("User ID not found. Please log in again.");
      }

      // Emit the bid data through socket
      const bidData = {
        ad_id: carData._id,
        ad_slug_url: slug,
        user_id: userId,
        offer_amount: offerAmount,
      };

      console.log("Emitting createUserBid with data:", bidData);
      socketRef.current.emit("createUserBid", bidData);

      // Set success message
      setSuccess("Offer submitted successfully!");

      // Request updated auction data
      socketRef.current.emit("reqForAdAuctionData", {
        userId: userId,
        ads: [slug],
      });

      setTimeout(() => {
        setShowOfferPopup(false);
        setSuccess(null);
      }, 2000);
    } catch (error) {
      console.error("Error submitting offer:", error);
      setOffers(previousOffers);
      try {
        localStorage.setItem(`offers_${slug}`, JSON.stringify(previousOffers));
      } catch (e) {
        console.error("Error reverting offers in localStorage:", e);
      }
      if (error.response?.status === 404) {
        setError(
          "Offer submission endpoint not found. Please contact support."
        );
      } else {
        setError(
          error.message || "An error occurred while submitting the offer"
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to format currency values with locale-specific formatting
  const formatCurrency = (value) => {
    if (value === undefined || value === null) return "N/A";
    return Number(value).toLocaleString("en-PK");
  };

  // Helper function to construct full image URLs from relative paths
  const getImageUrl = (image) => {
    if (!image) return "";
    if (image.img_path) {
      const path = image.img_path.startsWith("//")
        ? image.img_path.substring(1)
        : image.img_path;
      return `${apiBaseUrl}${path}`;
    }
    return "";
  };

  // Extract features array from carData or use default features if not available
  const features = carData?.features || [
    "Air Conditioning",
    "Power Steering",
    "Power Windows",
    "Anti-lock Braking System (ABS)",
  ];

  console.log("success", success);

 
  return (
    <div className="flex flex-col min-h-screen bg-whiteText font-poppins">
      <Helmet>
        <title>{`${carData?.variant || carData?.label || "Car Details"} ${carData?.model_year || ""} - CarTrader PK`}</title>
        <meta
          name="description"
          content={carData?.description || "View detailed information about this car, including features, pricing, and more on CarTrader PK."}
        />
        <meta
          name="keywords"
          content={`${carData?.variant || carData?.label || "car"}, ${carData?.model_year || ""}, ${carData?.brand_auto || ""}, car for sale, CarTrader PK`}
        />
        <meta name="og:title" content={`${carData?.variant || carData?.label || "Car Details"} ${carData?.model_year || ""} - CarTrader PK`} />
        <meta
          name="og:description"
          content={carData?.description || "Explore this car's details, features, and pricing on CarTrader PK."}
        />
        <meta name="og:image" content={getImageUrl(images[0]) || "https://vps.cartraderpk.com/placeholder.svg"} />
        <meta name="og:url" content={window.location.href} />
      </Helmet>
      {isLoading && (
        <span className="material-symbols-outlined animate-spin text-blackColor text-[24px]">
          circle
        </span>
      )}
      {/* Fixed header that changes appearance on scroll */}
      <div
        className={`fixed top-0 left-0 right-0 z-50 p-4 flex items-center justify-between transition-all duration-300 ${isScrolled
          ? "bg-blackColor text-whiteText"
          : " text-whiteText"
          }`}
      >
        <div className="flex items-center gap-4">
          <span
            className="material-symbols-outlined text-[24px] text-[#FFFFFF] cursor-pointer"
            onClick={() => navigate(-1)}
          >
            arrow_back
          </span>

          <h1 className="text-large font-mediumPlus truncate max-w-[280px]">
            {carData?.variant || carData?.label}
          </h1>
        </div>
        <div className="flex items-center gap-6">
          <button>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="20px"
              viewBox="0 -960 960 960"
              width="20px"
              fill="#FFFFFF"
              className="w-7 h-7 text-red-500"
            >
              <path d="m480-144-50-45q-100-89-165-152.5t-102.5-113Q125-504 110.5-545T96-629q0-89 61-150t150-61q49 0 95 21t78 59q32-38 78-59t95-21q89 0 150 61t61 150q0 43-14 83t-51.5 89q-37.5 49-103 113.5T528-187l-48 43Z" />
            </svg>
          </button>

          <button
            onClick={() => {
              if (navigator.share) {
                navigator
                  .share({
                    title: `${carData?.variant || carData?.label} ${carData?.model_year}`,
                    url: window.location.href,
                  })
                  .catch((error) => console.error("Error sharing:", error));
              } else {
                // Fallback for browsers that don't support Web Share API
                alert(
                  "Sharing is not supported on this browser. Copy the link manually: " +
                  window.location.href
                );
              }
            }}
          >
            <ShareIcon className="w-6 h-6 mr-4" />
          </button>
        </div>
      </div>

      {/* Main content container */}
      <div className="flex-1 pt-0">
        {/* Image gallery with touch navigation */}
        <div
          className="w-full h-80 relative overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {images.length > 0 ? (
            <div className="relative h-full w-full">
              <img
                src={
                  getImageUrl(images[currentImageIndex]) || "/placeholder.svg"
                }
                alt={carData?.label}
                className="w-full h-full object-cover"
                onClick={() =>
                  navigate("/photo-viewer", {
                    state: { images, index: currentImageIndex },
                  })
                }
              />
              {images.length > 1 && (
                <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
                  {images.map((_, index) => (
                    <div
                      key={index}
                      className={`w-2 h-2 rounded-full transition-all ${index === currentImageIndex
                        ? "bg-whiteText"
                        : "bg-gray-400"
                        }`}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <DirectionsCarFilledIcon className="w-16 h-16 text-gray-400" />
            </div>
          )}
        </div>
        {/* Section displaying basic car information */}
        {/* Basic Info Section */}
        <div className="p-4 bg-whiteText">
          <h2 className="text-base font-regularPlus text-blackColor">
            {carData?.variant || carData?.label} {carData?.model_year}
          </h2>
          {carData?.is_auction && (
            <p className="text-xs font-lightPlus text-gray-500">AD ID: {carData?._id}</p>
          )}
          {/* Special grid layout for auction-specific information */}
          {/* Auction Information Grid */}
          {carData?.is_auction && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* Highest Offer */}
                <div className="border border-gray-200 rounded-lg p-3 relative shadow-md">
                  <div className="absolute left-2 top-1/2 -translate-y-1/2">
                    <svg
                      width="8"
                      height="4"
                      viewBox="0 0 10 6"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-2.5 h-2.5 text-green-500 rotate-180"
                    >
                      <path d="M5 6L0 0H10L5 6Z" fill="currentColor" />
                    </svg>
                  </div>
                  <p className="text-xs font-lightPlus text-blackColor text-right">
                    Highest Offer
                  </p>
                  <p className="text-xs font-lightPlus text-green-600 mt-2 text-right">
                    PKR {formatCurrency(offers.highest)}
                  </p>
                  <p className="text-sm font-mediumPlus text-blackColor mt-0 text-right">
                    {formatCurrency(offers.highest)}
                  </p>
                </div>

                {/* Lowest Offer */}
                <div className="border border-gray-200 rounded-lg p-3 shadow-md relative">
                  <div className="absolute left-2 top-1/2 -translate-y-1/2">
                    <svg
                      width="8"
                      height="4"
                      viewBox="0 0 10 6"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-2.5 h-2.5 text-red-500"
                    >
                      <path d="M5 6L0 0H10L5 6Z" fill="currentColor" />
                    </svg>
                  </div>
                  <p className="text-xs font-lightPlus text-blackColor text-right">
                    Lowest Offer
                  </p>
                  <p className="text-xs font-lightPlus text-red-600 mt-1 text-right">
                    PKR {formatCurrency(offers.lowest)}
                  </p>
                  <p className="text-sm font-mediumPlus text-blackColor mt-1 text-right">
                    {formatCurrency(offers.lowest)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="border border-gray-200 shadow-md rounded-lg p-3 bg-blackColor text-whiteText">
                  <p className="text-xs font-lightPlus text-whiteText flex mt-3 justify-center">
                    Demand
                  </p>
                  <p className="text-medium font-mediumPlus mt-2 flex justify-center text-whiteText">
                    PKR {formatCurrency(carData?.demand)}
                  </p>
                </div>
                <div className="relative border border-gray-200 shadow-md rounded-lg p-3">
                  <div className="absolute left-2 top-1/2 -translate-y-1/2">
                    <svg
                      width="8"
                      height="4"
                      viewBox="0 0 10 6"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-2.5 h-2.5 text-red-500"
                    >
                      <path d="M5 6L0 0H10L5 6Z" fill="currentColor" />
                    </svg>
                  </div>

                  <p className="text-xs font-lightPlus text-blackColor text-right">
                    Your Offer
                  </p>
                  <p className="text-xs font-lightPlus text-red-600 mt-1 text-right">
                    PKR {formatCurrency(offers.current)}
                  </p>
                  <p className="text-sm font-mediumPlus text-blackColor mt-1 text-right">
                    {formatCurrency(offers.current)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {!carData?.is_auction && (
            <p className="text-[16px] font-regularPlus text-blackColor">
              {carData?.currency_id || "PKR"} {formatCurrency(carData?.demand)}
            </p>
          )}

          {!carData?.is_auction && (
            <p className="text-blackColor flex text-[11px] font-lightPlus items-center ">
              <span className="material-symbols-outlined text-[14px] mr-1 text-blackColor">
                location_on
              </span>
              {carData?.city_name || carData?.location}
              {carData?.subArea && `, ${carData?.subArea}`}
            </p>
          )}

          {/* Row of key specifications with icons */}

          <div className="grid grid-cols-5 gap-2 mt-4">
            {/* Model Year */}
            <div className="flex flex-col items-center">
              <span className="material-symbols-outlined text-[20px] mb-1 text-blackColor">
                calendar_today
              </span>
              <span className="text-small font-lightPlus text-blackColor">
                {carData?.model_year}
              </span>
            </div>

            {/* Mileage */}
            <div className="flex flex-col items-center">
              <span className="material-symbols-outlined text-[20px] mb-1 text-blackColor">
                speed
              </span>
              <span className="text-small font-lightPlus text-black">
                {carData?.milege} km
              </span>
            </div>

            {/* Engine Size */}
            <div className="flex flex-col items-center">
              <DirectionsCarFilledIcon className="w-5 h-5 mb-1 text-blackColor" />
              <span className="text-small font-lightPlus text-blackColor">
                {carData?.engine_size || "---"} cc
              </span>
            </div>

            {/* Transmission */}
            <div className="flex flex-col items-center">
              <AutoGraphIcon className="w-5 h-5 mb-1 text-blackColor" />
              <span className="text-small font-lightPlus text-blackColor">
                {carData?.transmission || "---"}
              </span>
            </div>

            {/* Fuel Type */}
            <div className="flex flex-col items-center">
              <span className="material-symbols-outlined text-[20px] mb-1 text-blackColor">
                local_gas_station
              </span>
              <span className="text-small font-lightPlus text-blackColor">
                {carData?.fuel_type || "---"}
              </span>
            </div>
          </div>
        </div>
        {/* Additional Details */}
        <div className="p-4 bg-whiteText space-y-6">
          {/* Color and Registration */}
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-mediumPlus text-md text-blackColor">Color</span>
              <div
                className="w-6 h-6 rounded-full border border-black outline outline-1 outline-gray-300"
                style={colorStyle}
              ></div>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-medium font-lightPlus text-blackColor">Registered In</span>
              <span className="text-blackColor text-sm font-lightPlus">
                {carData?.registration_city || "---"}
              </span>
            </div>
            {carData?.assembly && (
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-medium font-lightPlus text-blackColor">Assembly</span>
                <span className="text-blackColor font-lightPlus text-sm">{carData?.assembly}</span>
              </div>
            )}
            {carData?.import_year && (
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-medium text-blackColor font-lightPlus">Import Year</span>
                <span className="text-blackColor font-lightPlus text-sm">{carData?.import_year}</span>
              </div>
            )}
          </div>

          <div className="">
            <div className="flex gap-4 justify-center items-center">
              <DetailSheetGenerator carData={carData} />
              <button
                className="bg-blackColor text-whiteText rounded-lg p-4 w-48 h-32"
                onClick={() =>
                  navigate(
                    `/choose-financing-plan/${carData.demand}/FinInternal?slugUrl=${slug}`
                  )
                }
              >
                <div className="flex flex-col items-center">
                  <p className="font-medium text-base mb-1 -mt-4">Get Financing</p>
                  <p className="text-small font-lightPlus text-center">
                    Get installment plans on this car from notable banks using
                    calculator
                  </p>
                </div>
              </button>
            </div>
          </div>
          {/* More Details */}
          <div className="space-y-4">
            <h2 className="text-md font-regularPlus text-blackColor">
              More Details
            </h2>
            <div className="space-y-2">
              {[
                {
                  label: "Transmission",
                  value: carData?.transmission || "---",
                },
                { label: "Fuel Type", value: carData?.fuel_type || "---" },
                {
                  label: "Registration Year",
                  value: carData?.model_year || "---",
                },
                { label: "Assembly", value: carData?.assembly || "---" },
              ].map((detail, index) => (
                <div
                  key={index}
                  className="flex justify-between py-2 border-b border-gray-200"
                >
                  <span className="text-sm font-lightPlus text-black">{detail.label}</span>
                  <span className="text-black font-lightPlus text-sm">{detail.value}</span>
                </div>
              ))}
            </div>
          </div>
          {/* Car description section */}
          {/* Description */}
          {carData?.description && (
            <div>
              <h2 className=" font-regularPlus text-blackColor mb-2">
                Description by Owner
              </h2>
              <p className="text-medium font-lightPlus text-blackColor">
                {carData?.description}
              </p>
            </div>
          )}
          {/* Car features displayed as tags */}
          {/* Features */}
          <div>
            <h2 className="text-md font-regularPlus text-blackColor mb-4">
              Features
            </h2>
            <div className="flex flex-wrap gap-2">
              {features.map((feature, index) => (
                <span
                  key={index}
                  className=" px-2 text-xs rounded-full font-lightPlus border border-blackColor text-blackColor"
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>

          {/* For Auction Listings - Only Show Give Offer Button */}
          {carData?.is_auction ? (
            <div className="pb-8">
              <button
                className="w-full bg-blackColor text-whiteText text-[15px] rounded-full py-3  font-lightPlus flex items-center justify-center gap-2"
                onClick={() => setShowOfferPopup(true)}
                disabled={isLoading}
              >
                <TrendingUpIcon className="w-5 h-5" />
                Give Offer
              </button>
            </div>
          ) : (
            <>
              {/* Seller Info for Non-Auction Listings */}
              <div className="bg-whiteText shadow-md rounded-lg p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {carData?.user_id?.photo?.img_path ? (
                    <img
                      src={`https://vps.cartraderpk.com${carData.user_id.photo.img_path}`}
                      alt="Seller"
                      className="w-16 h-16  font-lightPlus rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                      <DirectionsCarFilledIcon className="w-8 h-8 text-black  font-lightPlus" />
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <h1 className="text-base font-mediumPlus text-blackColor">
                    {carData?.user_id?.username || "Car Trader PK"}
                  </h1>
                  <p className="text-xs font-lightPlus text-blackColor">
                    CarTrader since{" "}
                    {carData?.user_id?.createdAt
                      ? new Date(carData.user_id.createdAt).toLocaleString()
                      : new Date().toLocaleString()}
                  </p>
                  <div className="flex justify-end gap-4 mt-4">
                    {/* Call Button */}
                    <a href="tel:+923218870220" className="p-2">
                      <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="#666666"><path d="M763-145q-121-9-229.5-59.5T339-341q-86-86-136-194.5T144-765q-2-21 12.5-36.5T192-817h136q17 0 29.5 10.5T374-780l24 107q2 13-1.5 25T385-628l-97 98q20 38 46 73t58 66q30 30 64 55.5t72 45.5l99-96q8-8 20-11.5t25-1.5l107 23q17 5 27 17.5t10 29.5v136q0 21-16 35.5T763-145Z" /></svg>
                    </a>

                    {/* Message Button */}
                    <a href="sms:+923218870220" className="p-2">
                      <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="#666666"><path d="M96-96v-696q0-29.7 21.15-50.85Q138.3-864 168-864h624q29.7 0 50.85 21.15Q864-821.7 864-792v480q0 29.7-21.15 50.85Q821.7-240 792-240H240L96-96Zm144-288h336v-72H240v72Zm0-132h480v-72H240v72Zm0-132h480v-72H240v72Z" /></svg>
                    </a>


                    {/* WhatsApp Button */}
                    <a
                      href="https://wa.me/923218870220"
                      target="_blank"
                      rel="noopener noreferrer"
                      className=" p-2 -mt-1"
                    >
                      <img
                        src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
                        alt="WhatsApp"
                        className="w-7 h-7"
                      />
                    </a>
                  </div>


                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pb-8">
                <a
                  href="tel:+923218870220"
                  className="border border-blackColor rounded-full py-2 px-4 flex items-center justify-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="#666666"><path d="M763-145q-121-9-229.5-59.5T339-341q-86-86-136-194.5T144-765q-2-21 12.5-36.5T192-817h136q17 0 29.5 10.5T374-780l24 107q2 13-1.5 25T385-628l-97 98q20 38 46 73t58 66q30 30 64 55.5t72 45.5l99-96q8-8 20-11.5t25-1.5l107 23q17 5 27 17.5t10 29.5v136q0 21-16 35.5T763-145Z" /></svg>
                  <span className="text-blackColor text-sm font-lightPlus">Contact</span>
                </a>


                <a
                  href="https://wa.me/+923218870220"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-blackColor rounded-full py-2 flex items-center justify-center gap-2"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    width="20px"
                    height="20px"
                    clipRule="evenodd"
                  >
                    <path
                      fill="#fff"
                      d="M4.868,43.303l2.694-9.835C5.9,30.59,5.026,27.324,5.027,23.979C5.032,13.514,13.548,5,24.014,5c5.079,0.002,9.845,1.979,13.43,5.566c3.584,3.588,5.558,8.356,5.556,13.428c-0.004,10.465-8.522,18.98-18.986,18.98c-0.001,0,0,0,0,0h-0.008c-3.177-0.001-6.3-0.798-9.073-2.311L4.868,43.303z"
                    />
                    <path
                      fill="#fff"
                      d="M4.868,43.803c-0.132,0-0.26-0.052-0.355-0.148c-0.125-0.127-0.174-0.312-0.127-0.483l2.639-9.636c-1.636-2.906-2.499-6.206-2.497-9.556C4.532,13.238,13.273,4.5,24.014,4.5c5.21,0.002,10.105,2.031,13.784,5.713c3.679,3.683,5.704,8.577,5.702,13.781c-0.004,10.741-8.746,19.48-19.486,19.48c-3.189-0.001-6.344-0.788-9.144-2.277l-9.875,2.589C4.953,43.798,4.911,43.803,4.868,43.803z"
                    />
                    <path
                      fill="#cfd8dc"
                      d="M24.014,5c5.079,0.002,9.845,1.979,13.43,5.566c3.584,3.588,5.558,8.356,5.556,13.428c-0.004,10.465-8.522,18.98-18.986,18.98h-0.008c-3.177-0.001-6.3-0.798-9.073-2.311L4.868,43.303l2.694-9.835C5.9,30.59,5.026,27.324,5.027,23.979C5.032,13.514,13.548,5,24.014,5 M24.014,42.974C24.014,42.974,24.014,42.974,24.014,42.974C24.014,42.974,24.014,42.974,24.014,42.974 M24.014,42.974C24.014,42.974,24.014,42.974,24.014,42.974C24.014,42.974,24.014,42.974,24.014,42.974 M24.014,4C24.014,4,24.014,4,24.014,4C12.998,4,4.032,12.962,4.027,23.979c-0.001,3.367,0.849,6.685,2.461,9.622l-2.585,9.439c-0.094,0.345,0.002,0.713,0.254,0.967c0.19,0.192,0.447,0.297,0.711,0.297c0.085,0,0.17-0.011,0.254-0.033l9.687-2.54c2.828,1.468,5.998,2.243,9.197,2.244c11.024,0,19.99-8.963,19.995-19.98c0.002-5.339-2.075-10.359-5.848-14.135C34.378,6.083,29.357,4.002,24.014,4L24.014,4z"
                    />
                    <path
                      fill="#40c351"
                      d="M35.176,12.832c-2.98-2.982-6.941-4.625-11.157-4.626c-8.704,0-15.783,7.076-15.787,15.774c-0.001,2.981,0.833,5.883,2.413,8.396l0.376,0.597l-1.595,5.821l5.973-1.566l0.577,0.342c2.422,1.438,5.2,2.198,8.032,2.199h0.006c8.698,0,15.777-7.077,15.78-15.776C39.795,19.778,38.156,15.814,35.176,12.832z"
                    />
                    <path
                      fill="#fff"
                      fillRule="evenodd"
                      d="M19.268,16.045c-0.355-0.79-0.729-0.806-1.068-0.82c-0.277-0.012-0.593-0.011-0.909-0.011c-0.316,0-0.83,0.119-1.265,0.594c-0.435,0.475-1.661,1.622-1.661,3.956c0,2.334,1.7,4.59,1.937,4.906c0.237,0.316,3.282,5.259,8.104,7.161c4.007,1.58,4.823,1.266,5.693,1.187c0.87-0.079,2.807-1.147,3.202-2.255c0.395-1.108,0.395-2.057,0.277-2.255c-0.119-0.198-0.435-0.316-0.909-0.554s-2.807-1.385-3.242-1.543c-0.435-0.158-0.751-0.237-1.068,0.238c-0.316,0.474-1.225,1.543-1.502,1.859c-0.277,0.317-0.554,0.357-1.028,0.119c-0.474-0.238-2.002-0.738-3.815-2.354c-1.41-1.257-2.362-2.81-2.639-3.285c-0.277-0.474-0.03-0.731,0.208-0.968c0.213-0.213,0.474-0.554,0.712-0.831c0.237-0.277,0.316-0.475,0.474-0.791c0.158-0.317,0.079-0.594-0.04-0.831C20.612,19.329,19.69,16.983,19.268,16.045z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="text-blackColor text-sm font-lightPlus">WhatsApp</span>
                </a>
              </div>
            </>
          )}
        </div>
        {/* Popup for submitting offers in auction mode */}
        {/* Offer Popup */}
        {showOfferPopup && (
          <OfferPopup
            currentOffer={offers.current}
            demandPrice={carData?.demand || 0}
            onClose={() => !isLoading && setShowOfferPopup(false)}
            onSubmit={handleSubmitOffer}
            isLoading={isLoading}
            error={error}
          />
        )}
      </div>
    </div>
  );
};

export default ViewCarDetails;
