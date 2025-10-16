"use client";

import { useEffect, useState } from "react";
import CarCard from "./CarCard";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { Navigation, Pagination } from "swiper/modules";
import { useNavigate } from "react-router";
import { FiWifiOff } from "react-icons/fi";
import {
  cacheData,
  getCachedData,
  cacheImages,
} from "../services/cacheService";
import useOnlineStatus from "../hooks/useOnlineStatus";

const CarItems = ({ brand, title }) => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCars = async () => {
      try {
        setLoading(true);

        // Try to get cached data first
        const cachedCars = getCachedData(`cars_${brand}`);
        if (cachedCars) {
          setCars(cachedCars);
          setLoading(false);

          // Get the timestamp when this data was cached
          const cacheInfo = localStorage.getItem(`car_trader_cars_${brand}`);
          if (cacheInfo) {
            const { timestamp } = JSON.parse(cacheInfo);
            setLastUpdated(timestamp);
          }
        }

        // Only fetch fresh data if online
        if (isOnline) {
          let url = `${apiBaseUrl}/api/ads?page=1&limit=8/&`;

          switch (brand) {
            case "Featured":
              url += "is_featured=true";
              break;
            case "Listings":
              url += "is_listing=true";
              break;
            case "All_Live_Offers":
              url += "is_auction=true";
              break;
            case "All_Timed_Offers":
              url += "is_timed_auction=true";
              break;
            default:
              url += `brand_auto=${brand}`;
          }

          const response = await fetch(url);
          if (!response.ok) throw new Error("Network response was not ok");

          const data = await response.json();
          const results = data.payload.results || [];

          // Cache the car data
          setCars(results);
          cacheData(`cars_${brand}`, results);
          setLastUpdated(Date.now());

          // Cache the images for offline use
          cacheImages(results);
        }
      } catch (error) {
        console.error("Error fetching cars:", error);
        // If no cached data available, set empty array
        if (!getCachedData(`cars_${brand}`)) {
          setCars([]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchCars();
  }, [brand, apiBaseUrl, isOnline]);

  const handleSeeMoreClick = (e) => {
    e.stopPropagation();
    navigate(`/listing/${brand}`, { state: { cars } });
  };

  if (loading) {
    return (
      <div className="fixed inset-0 flex justify-center items-center">
        <span className="material-symbols-outlined animate-spin text-blackColor text-[24px]">
          circle
        </span>
      </div>
    );
  }

  if (!cars || cars.length === 0) {
    return (
      <div className="py-2 text-center text-gray-500">
        {isOnline ? "" : "No cached data available"}
      </div>
    );
  }

  console.log("lastUpdated", lastUpdated);
  console.log("Pagination", Pagination);


  return (
    <>
      <div className="flex items-center justify-between w-full mt-2 -mb-2">
        <div className="flex items-center gap-2">
          <h1 className="text-blackColor text-[17px] font-regularPlus ">
            {title || brand.replace(/_/g, " ")}
          </h1>
          {!isOnline && (
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <FiWifiOff size={14} /> Offline
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {/* {lastUpdated && (
            <span className="text-xs text-gray-500">Updated: {new Date(lastUpdated).toLocaleTimeString()}</span>
          )}
          <button
            onClick={handleRefresh}
            disabled={loading || !isOnline}
            className="text-xs text-blue-500 hover:text-blue-700 disabled:text-gray-400"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button> */}
          <span
            className="text-[#9e9e9e] text-sm font-lightPlus cursor-pointer hover:text-blackColor"
            onClick={handleSeeMoreClick}
          >
            see more
          </span>
        </div>
      </div>

      <div className="mt-5">
        <Swiper
          spaceBetween={10}
          slidesPerView={1.2}
          breakpoints={{
            640: { slidesPerView: 2 },
            768: { slidesPerView: 3 },
            1024: { slidesPerView: 4 },
          }}
          navigation
          // Remove pagination to hide bullets
          modules={[Navigation]}
        >
          {cars.map((car, index) => (
            <SwiperSlide
              key={index}
              className="sm:h-[350px] sm:flex sm:flex-row sm:justify-center sm:items-center"
            >
              <CarCard {...car} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </>
  );
};

export default CarItems;