// PhotoViewer.jsx
"use client"

import { useState, useEffect, useRef } from "react";
import {  useLocation } from "react-router";

const PhotoViewer = () => {
      const apiBaseUrl = process.env.REACT_APP_API_URL;

  const location = useLocation();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [images, setImages] = useState([]);
  const touchStartX = useRef(null);
  const touchEndX = useRef(null);

  // Get initial index and images from location state
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const initialIndex = parseInt(searchParams.get("index"), 10) || 0;
    setCurrentImageIndex(initialIndex);

    // Get images from location state passed by ViewCarDetails
    if (location.state?.images) {
      setImages(location.state.images);
    }
  }, [location.search, location.state]);

  const getImageUrl = (image) => {
    if (!image) return "/placeholder.svg";
    if (image.img_path) {
      return `${apiBaseUrl}${image.img_path.startsWith("//") ? image.img_path.substring(1) : image.img_path}`;
    }
    return "/placeholder.svg";
  };

  // Touch event handlers for swipe navigation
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
      setCurrentImageIndex((prev) => (prev + 1) % images.length); // Swipe right to next
    } else if (difference < -50) {
      setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length); // Swipe left to previous
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  if (images.length === 0) return <div className="flex h-screen items-center justify-center bg-black text-white">No images available.</div>;

  return (
    <div className="flex flex-col h-screen bg-black text-white">
      {/* <div className="p-4 flex items-center">
        <button onClick={() => navigate(-1)} className="mr-4">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-medium">Photo Viewer</h1>
      </div> */}
      <div
        className="flex-1 relative flex items-center justify-center"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <img
          src={getImageUrl(images[currentImageIndex])}
          alt="Car"
          className="max-h-full max-w-full object-contain"
          onError={(e) => (e.target.src = "/placeholder.svg")}
        />
      </div>
      <div className="p-4 flex justify-center gap-2">
        {images.map((_, index) => (
          <div
            key={index}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentImageIndex ? "bg-white" : "bg-gray-400"
            }`}
            onClick={() => setCurrentImageIndex(index)}
          />
        ))}
      </div>
    </div>
  );
};

export default PhotoViewer;