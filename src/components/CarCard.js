"use client";

import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  getImageData,
  resizeAndCacheImage,
  getPlaceholderImage,
} from "../services/cacheService";
import useOnlineStatus from "../hooks/useOnlineStatus";

const CarCard = ({ isListing, isLatestAd, lot_no, ...car }) => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();
  const [imageSrc, setImageSrc] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadImage = async () => {
      try {
        setIsLoading(true);

        const placeholder = getPlaceholderImage();
        const cacheKey = `car_image_${car.id || car.slug_url || (car.label && car.label.replace(/\s+/g, "_"))}`;

        const cachedImageData = getImageData(`${cacheKey}_data`);
        if (cachedImageData) {
          setImageSrc(cachedImageData);
          setIsLoading(false);
          return;
        }

        if (isOnline && car?.images) {
          let imageUrl = "";
          if (Array.isArray(car.images) && car.images.length > 0) {
            imageUrl = `${apiBaseUrl}${car.images[0].img_path || car.images[0]}`;
          } else if (typeof car.images === "string") {
            imageUrl = `${apiBaseUrl}${car.images}`;
          }

          if (imageUrl) {
            const dataUrl = await resizeAndCacheImage(imageUrl, `${cacheKey}_data`);
            if (dataUrl) {
              setImageSrc(dataUrl);
            } else {
              setImageSrc(placeholder);
            }
          } else {
            setImageSrc(placeholder);
          }
        } else {
          setImageSrc(placeholder);
        }
      } catch (error) {
        console.error("Error loading image:", error);
        setImageSrc(getPlaceholderImage());
      } finally {
        setIsLoading(false);
      }
    };

    loadImage();
  }, [car, isOnline, apiBaseUrl]);

  const handleCardClick = () => {
    navigate(`/cardetails/${car.slug_url}`);
  };

  const calculateDaysAgo = (dateString) => {
    const createdDate = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - createdDate);
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  const daysAgo = car.create_at ? calculateDaysAgo(car.create_at) : 0;

  return (
    <div
      className={`flex bg-white rounded-lg gap-3 cursor-pointer shadow-sm ${isListing ? "border" : ""
        }`}
      onClick={handleCardClick}
    >

      {/* Image */}
      <div className={`${isListing ? "w-[43%]" : "w-[50%]"} rounded-l-lg overflow-hidden`}>
        {isLoading ? (
          <div className="w-full h-full flex items-center justify-center bg-gray-200">
            <span className="material-symbols-outlined animate-spin text-blackColor text-[24px]">
              circle
            </span>
          </div>

        ) : (
          <img
            src={imageSrc || getPlaceholderImage()}
            alt={car?.label || "Car"}
            className="w-full h-full object-cover aspect-video"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = getPlaceholderImage();
            }}
          />
        )}
      </div>

      {/* Details */}
      <div className={`${isListing ? "w-[57%] mt-2" : "w-[50%]"}  py-2 pr-2 flex flex-col  justify-between`}>
        <h2 className=" font-lightPlus text-iconColor text-[13px] truncate max-w-[11rem]">
          {car?.label}
        </h2>

        {/* Price and Save Icon */}
        <div className="flex items-center justify-between">
          <p className="text-[14px] font-semiBoldPlus text-blackColor mt-0.5">
            PKR {car?.demand?.toLocaleString()}
          </p>
          {isListing && (
            <span class="material-symbols-outlined -mt-10">
              bookmark
            </span>
          )}
        </div>

        {/* Location */}
        <div className="flex items-center">
          <span className="material-symbols-outlined text-[12px] mr-1 text-blackColor">
            location_on
          </span>
          <span className="truncate text-black text-[11px] font-lightPlus">{car?.location}</span>
        </div>
        <div className="text-[11px] font-lightPlus">
           {isLatestAd && lot_no && (
          <h3 className="text-[11px] font-lightPlus text-black mb-1"># {lot_no}</h3>
        )}
        </div>
       

        {/* Days Ago */}
        {isListing && (
          <div className="flex items-center">
            <span className="material-symbols-outlined text-[12px] mr-1 text-blackColor">
              calendar_today
            </span>
            <span className="text-[11px] font-lightPlus">{daysAgo} days ago</span>
          </div>
        )}


        {/* Badges */}
        {isListing ? (
          // One-line layout for listings
          <div className="flex flex-wrap gap-1 pt-2 mb-10">
            <span className="border border-[#7b7b7b] px-1.5 font-lightPlus  text-[#7b7b7b] rounded-2xl text-small">
              {car?.model_year}
            </span>
            <span className="border border-[#7b7b7b] font-lightPlus px-1.5  text-[#7b7b7b] rounded-2xl text-small">
              {car?.milege} Km
            </span>
            <span className="border border-[#7b7b7b] font-lightPlus px-1.5  text-[#7b7b7b] rounded-2xl text-small">
              {car?.fuel_type}
            </span>
          </div>
        ) : (
          // Default vertical layout
          <div className="pt-4">
            <div className="mb-1 space-x-1.5">
              <span className="border border-[#7b7b7b] font-lightPlus px-1.5 text-[#7b7b7b] rounded-2xl text-small">
                {car?.model_year}
              </span>
              <span className="border border-[#7b7b7b] font-lightPlus px-1.5  text-[#7b7b7b] rounded-2xl text-small">
                {car?.milege} Km
              </span>
            </div>
            <div className="flex justify-start ">
              <span className="border border-[#7b7b7b] font-lightPlus px-1.5 text-[#7b7b7b] rounded-2xl text-small">
                {car?.fuel_type}
              </span>
            </div>
          </div>
        )}


      </div>
    </div>
  );
};

export default CarCard;
