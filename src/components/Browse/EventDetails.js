import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { ArrowLeft, Loader2 } from "lucide-react";

import SearchBar from "../SearchBar";
import CarItems from "../Carlisting";
import CarCard from "../CarCard";

const EventDetails = () => {
  // Retrieve the API base URL from environment variables
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  // Hook to programmatically navigate between routes
  const navigate = useNavigate();

  // Extract the 'slug' parameter from the URL
  const { slug } = useParams();

  // State to store event details fetched from the API
  const [event, setEvent] = useState(null);

  // State to manage loading status during API calls
  const [loading, setLoading] = useState(true);

  // State to store any error messages from API calls
  const [error, setError] = useState(null);

  // State to track the current image index in the carousel
  const [currentIndex, setCurrentIndex] = useState(0);

  // State to track if the page has been scrolled (for sticky header styling)
  const [isScrolled, setIsScrolled] = useState(false);

  // State to control the visibility of the timetable popup
  const [showTimetable, setShowTimetable] = useState(false);

  // State to store the latest ads (car listings) fetched from the API
  const [latestAds, setLatestAds] = useState([]);

  // useEffect to fetch event details and ads when the component mounts or slug/apiBaseUrl changes
  useEffect(() => {
    // Function to fetch event details from the API
    const fetchEventDetails = async () => {
      try {
        // Make API request to get event details based on the slug
        const response = await fetch(`${apiBaseUrl}/api/event-ads-management/single/${slug}`);
        if (!response.ok) {
          throw new Error("Failed to fetch event details");
        }
        const data = await response.json();
        // Store the event data in state
        setEvent(data.payload);
      } catch (err) {
        // Store error message if the request fails
        setError(err.message);
      } finally {
        // Set loading to false once the request is complete
        setLoading(false);
      }
    };

    // Function to fetch ads related to the event
    const fetchAds = async () => {
      try {
        // Set limit for the number of ads to fetch
        const limit = 40;
        // Fetch ads with is_auction=true for the given event slug
        const adsResponse = await fetch(
          `${apiBaseUrl}/api/event-ads-management/ads/${slug}?is_auction=true&limit=${limit}`
        );
        if (!adsResponse.ok) {
          throw new Error("Failed to fetch ads");
        }
        const adsData = await adsResponse.json();
        // Store the fetched ads in state
        setLatestAds(adsData.payload.results || []);
      } catch (err) {
        // Log error if ad fetching fails
        console.error("Error fetching ads:", err);
      }
    };

    // Call both functions to fetch data
    fetchEventDetails();
    fetchAds();
  }, [slug, apiBaseUrl]); // Dependencies: re-run if slug or apiBaseUrl changes

  // useEffect to handle scroll events for sticky header styling
  useEffect(() => {
    // Function to update isScrolled state based on scroll position
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    // Add scroll event listener
    window.addEventListener("scroll", handleScroll);
    // Clean up the event listener on component unmount
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  // useEffect to manage body scroll when timetable popup is open
  useEffect(() => {
    if (showTimetable) {
      // Prevent background scrolling by setting overflow hidden on body
      document.body.style.overflow = "hidden";
    } else {
      // Restore scrolling when popup is closed
      document.body.style.overflow = "auto";
    }
    // Cleanup function to ensure scroll is restored if component unmounts
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [showTimetable]);

  // useCallback to memoize the nextSlide function for carousel navigation
  const nextSlide = useCallback(() => {
    // Ensure carousel_images exists before proceeding
    if (!event?.carousel_images?.[0]) return;
    // Update currentIndex to show the next image, looping back to 0 if at the end
    setCurrentIndex((prevIndex) => (prevIndex + 1) % event.carousel_images[0].length);
  }, [event?.carousel_images]);

  // useEffect to auto-advance the carousel every 2 seconds
  useEffect(() => {
    // Skip if no carousel images exist
    if (!event?.carousel_images?.[0]) return;
    // Set interval to call nextSlide every 2 seconds
    const interval = setInterval(() => {
      nextSlide();
    }, 2000);
    // Clean up interval on component unmount or when dependencies change
    return () => clearInterval(interval);
  }, [nextSlide, event?.carousel_images]);

  // Function to navigate to the previous carousel image
  const prevSlide = () => {
    // Skip if no carousel images exist
    if (!event?.carousel_images?.[0]) return;
    // Update currentIndex to show the previous image, looping to the last image if at the start
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? event.carousel_images[0].length - 1 : prevIndex - 1
    );
  };

  // Variables to track touch events for swipe navigation on mobile
  let touchStartX = 0;
  let touchEndX = 0;

  // Handle touch start event for swipe detection
  const handleTouchStart = (e) => {
    touchStartX = e.touches[0].clientX;
  };

  // Handle touch move event for swipe detection
  const handleTouchMove = (e) => {
    touchEndX = e.touches[0].clientX;
  };

  // Handle touch end event to determine swipe direction
  const handleTouchEnd = () => {
    // Swipe left: move to next slide
    if (touchStartX - touchEndX > 50) {
      nextSlide();
    }
    // Swipe right: move to previous slide
    else if (touchEndX - touchStartX > 50) {
      prevSlide();
    }
  };

  // Function to navigate back to the previous page
  const handleBack = () => {
    navigate(-1);
  };

  // Function to navigate to the full list of latest ads
  const handleSeeMoreClick = () => {
    navigate(`/listing/Latest_Ads`, { state: { cars: latestAds } });
  };

  // Function to open the event location in a new tab
  const handleLocationClick = () => {
    if (event.event_map_link) {
      window.open(event.event_map_link, "_blank", "noopener,noreferrer");
    }
  };

  // Function to share the event URL using the Web Share API
  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: `${event.name_of_event}`,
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
  };

  // Render loading state
  if (loading) {
    return (
      <div className="bg-white min-h-screen p-4 flex items-center justify-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-black" />
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="bg-white min-h-screen p-4 flex items-center justify-center">
        <p className="text-black text-base">{error}</p>
      </div>
    );
  }

  // Render when no event is found
  if (!event) {
    return (
      <div className="bg-white min-h-screen p-4 flex items-center justify-center">
        <p className="text-black text-base">Event not found</p>
      </div>
    );
  }

  // Main render of the component
  return (
    <div className="bg-white min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header with back button, event name, and action icons */}
        <div
          className={`flex items-center justify-between px-4 py-3 fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? "bg-gray-100" : "bg-white"}`}
        >
          <button onClick={handleBack} className="p-2">
            <ArrowLeft className="text-black w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold text-black truncate max-w-[50%] text-center">
            {event.name_of_event}
          </h1>
          <div className="flex items-center font-regular gap-6">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="24px"
              viewBox="0 -960 960 960"
              width="24px"
              fill="#1f1f1f"
              className="w-5 h-5 cursor-pointer text-black"
              onClick={handleLocationClick}
            >
              <path d="M480-480q33 0 56.5-23.5T560-560q0-33-23.5-56.5T480-640q-33 0-56.5 23.5T400-560q0 33 23.5 56.5T480-480Zm0 294q122-112 181-203.5T720-552q0-109-69.5-178.5T480-800q-101 0-170.5 69.5T240-552q0 71 59 162.5T480-186Zm0 106Q319-217 239.5-334.5T160-552q0-150 96.5-239T480-880q127 0 223.5 89T800-552q0 100-79.5 217.5T480-80Zm0-480Z" />
            </svg>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="24px"
              viewBox="0 -960 960 960"
              width="24px"
              fill="#1f1f1f"
              className="w-5 h-5 cursor-pointer"
              onClick={handleShare}
            >
              <path d="M680-80q-50 0-85-35t-35-85q0-6 3-28L282-392q-16 15-37 23.5t-45 8.5q-50 0-85-35t-35-85q0-50 35-85t85-35q24 0 45 8.5t37 23.5l281-164q-2-7-2.5-13.5T560-760q0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35q-24 0-45-8.5T598-672L317-508q2 7 2.5 13.5t.5 14.5q0 8-.5 14.5T317-452l281 164q16-15 37-23.5t45-8.5q50 0 85 35t35 85q0 50-35 85t-85 35Z" />
            </svg>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5 text-black cursor-pointer"
              viewBox="0 -960 960 960"
              fill="currentColor"
              onClick={() => setShowTimetable(true)}
            >
              <path d="M440-280h80v-240h-80v240Zm40-320q17 0 28.5-11.5T520-640q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640q0 17 11.5 28.5T480-600Zm0 520q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" />
            </svg>
          </div>
        </div>

        {/* Event Banner Section */}
        <div className="bg-white rounded-lg shadow-md border overflow-hidden mb-6 mt-10 sm:mb-8">
          <div className="relative">
            {/* Display event banner image */}
            <img
              src={`${apiBaseUrl}${event.event_banner_img_path}`}
              alt={event.name_of_event}
              className="w-full h-40 sm:h-48 object-cover"
              onError={(e) => {
                e.target.src = "https://via.placeholder.com/400x200?text=Event+Banner";
              }}
            />
          </div>
          <div className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                {/* Display host logo if available */}
                {event.host_logo_path && (
                  <img
                    src={`${apiBaseUrl}${event.host_logo_path}`}
                    alt={event.hosted_by}
                    className="h-10 sm:h-6 mr-2 sm:mr-3"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                )}
                <div>
                  <span className="text-[13px] sm:text-base text-black font-mediumPlus -ml-2">
                    {event.name_of_event}
                  </span>
                  {/* <p className="text-gray-500 text-[11px] font-lightPlus sm:text-sm">
                    {event.hosted_by}
                  </p> */}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="relative">
                  {/* Display event status with car icon */}
                  {/* <FaCar className="absolute -top-5 left-1/2 transform -translate-x-1/2 text-black" />
                  <div className="text-black text-small sm:text-sm px-2 sm:px-3 border border-black rounded-full bg-white">
                    {event.event_status}
                  </div> */}
                </div>
              </div>
            </div>
            <div className="">
              {/* Display event date range */}
              {/* <p className="text-black text-[11px] font-lightPlus sm:text-sm flex items-center gap-1">
                <Calendar size={14} className="text-black font-lightPlus" />
                {event.start_date} to {event.end_date}
              </p> */}
              {/* Display event time range */}
              {/* <p className="text-black text-[11px] font-lightPlus sm:text-sm flex items-center gap-1">
                <Clock size={14} className="text-black font-lightPlus" />
                {new Date(event.event_date_ranges[0].start_time).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                to{" "}
                {new Date(event.event_date_ranges[0].end_time).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p> */}
            </div>
            <div className="flex items-center justify-between ">
              <p className="text-blackColor text-[13px] font-semiBoldPlus">Brought to you by</p>

              <div className="flex items-center gap-1 sm:gap-2">
                <img
                  src={`${apiBaseUrl}${event.host_logo_path}`}
                  alt={event.hosted_by}
                  className="w-10 h-10 object-cover"
                />
                <span className="text-blackColor text-sm font-semiBoldPlus">{event.hosted_by}</span>
              </div>
            </div>


            <div className="flex justify-end">
              {/* Button to open event location in maps */}
              {/* <a
                href={event.event_map_link}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white text-black text-[11px] font-regular sm:text-sm rounded-full px-5 sm:px-4 py-2.5 sm:py-2 shadow-md border border-gray-300 flex items-center gap-1"
              >
                <span className="text-purple-600">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 sm:h-5 sm:w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                </span>
                Open In Maps
              </a> */}
            </div>
          </div>
        </div>

        {/* Render SearchBar and CarItems components */}
        <SearchBar />
        <CarItems brand="Featured" />

        {/* Image Carousel Section */}
        {event.carousel_images && event.carousel_images[0]?.length > 0 && (
          <div
            className="relative w-full h-64 overflow-hidden mb-6 rounded-lg"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div className="overflow-hidden relative">
              <div
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
              >
                {/* Map through carousel images and display them */}
                {event.carousel_images[0].map((image, index) => (
                  <img
                    key={index}
                    src={`${apiBaseUrl}${image}`}
                    alt={`Slide ${index}`}
                    className="w-full h-64 object-cover flex-shrink-0"
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/600x300?text=Event+Image";
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Render additional CarItems for live offers */}
        <CarItems brand="All_Live_Offers" />

        {/* Latest Ads Section */}
        {latestAds.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center justify-between w-full mt-3 mb-2">
              <h1 className="text-blackColor text-[17px] font-regularPlus">Latest Ads</h1>
              <span
                className="text-[#9e9e9e] text-sm font-lightPlus cursor-pointer hover:text-blackColor"
                onClick={handleSeeMoreClick}
              >
                see more
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 px-0">
              {/* Map through latest ads and render CarCard for each */}
              {latestAds.map((car, index) => (
                <CarCard key={index} {...car} isLatestAd={true} lot_no={car.lot_no} />
              ))}
            </div>
          </div>
        )}

        {/* Timetable Popup */}
        {showTimetable && (
          <div
            className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
            onClick={() => setShowTimetable(false)}
          >
            <div
              className="bg-[#F8F2FF] px-4 py-4 rounded-3xl w-[80%] max-w-[300px] shadow-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-2xl font-semiBoldPlus text-black mb-4 mt-1 text-start">
                Event Timings
              </h2>
              <div className="space-y-2">
                {event.event_date_ranges.map((item, idx) => (
                  <div key={idx} className="bg-white rounded-lg py-1 px-2 border shadow-md">
                    <div className="flex items-center space-x-2 text-xs text-black mb-1">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-blackColor" viewBox="0 -960 960 960" fill="currentColor">
                        <path d="M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Z" />
                      </svg>
                      <span className="text-small text-black font-lightPlus">{item.date}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-black">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-blackColor" viewBox="0 -960 960 960" fill="currentColor">
                        <path d="m612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-400Zm0 320q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z" />
                      </svg>
                      <span className="text-small text-black font-lightPlus">
                        {new Date(item.start_time).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        to{" "}
                        {new Date(item.end_time).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

// Export the component as default
export default EventDetails;