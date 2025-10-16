import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import ShareIcon from '@mui/icons-material/Share';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import SpeedOutlinedIcon from '@mui/icons-material/SpeedOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import LocalGasStationOutlinedIcon from '@mui/icons-material/LocalGasStationOutlined';
const CarBooking = () => {
  const { carId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10); // Adjust threshold as needed
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const [bookingDetails, setBookingDetails] = useState(state?.bookingDetails || null);
  const [error, setError] = useState(state?.error || "");
  const [loading, setLoading] = useState(!state?.bookingDetails && !state?.error);
  const carPriceId = state?.carPriceId || "";
  const isInstallments = state?.isInstallments || false;

  useEffect(() => {
    if (!bookingDetails && !error) {
      setError("Booking details not available");
      setLoading(false);
    }
  }, [bookingDetails, error]);

  const handleBackClick = () => navigate(-1);
  const handleContinueClick = () => {
    navigate(`/prebooking-phone-number/${carId}`, {
      state: { bookingDetails, carPriceId, isInstallments },
    });
  };

  const getImagePath = () => {
    if (bookingDetails?.images && bookingDetails.images.length > 0) {
      const cleanedPath = bookingDetails.images[0].img_path.replace(/^\/+/, "");
      return `${process.env.REACT_APP_API_URL}/${cleanedPath}`;
    }
    return "/placeholder.svg?height=200&width=400";
  };
  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: "Confirm Your Booking",
          url: window.location.href,
        })
        .catch((error) => console.error("Error sharing:", error));
    } else {
      alert(
        "Sharing is not supported on this browser. Copy the link manually: " +
        window.location.href
      );
    }
  };


  console.log("setBookingDetails", setBookingDetails);

  return (
    <div className="bg-white min-h-screen font-sans">
      {/* Header */}
      <div
        className={`sticky top-0 z-10 w-full max-w-md mx-auto transition-all duration-300 ease-in-out ${scrolled ? "bg-gray-100 shadow-md" : "bg-transparent"
          }`}
      >
        <div className="relative flex items-center justify-between p-4">
          {/* Left side: Arrow + Title with spacing */}
          <div className="flex items-center space-x-8">
            <span
              className="material-symbols-outlined text-[24px] text-[#1d1b20] cursor-pointer"
              onClick={handleBackClick}
            >
              arrow_back
            </span>

            <h2 className="text-lg font-mediumPlus text-black">
              Confirm Your Booking
            </h2>
          </div>

          {/* Right side: Share Icon */}
          <button
            onClick={handleShare}
            className="text-black cursor-pointer"
            aria-label="Share this page"
          >
            <ShareIcon className="w-5 h-5" />
          </button>
        </div>
      </div>



      <div className="px-4 max-w-md mx-auto">
        {/* Car Details Section */}
        <div className="mb-6">
          <h3 className="text-large font-mediumPlus text-black mb-1">Car Details</h3>

          {/* Car Image */}
          <div className="relative mb-4 justify-center flex items-center">
            <img
              src={getImagePath()}
              alt={bookingDetails?.car_label || "Car Image"}
              className="w-72 h-44 object-cover  bg-gray-100"
              onError={(e) => {
                console.error(`Failed to load image: ${getImagePath()}`);
                e.target.src = "/path/to/fallback-image.jpg";
              }}
            />
            <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
          </div>

          {/* Car Name */}
          <h4 className="text-[18px] font-mediumPlus text-black mb-3">
            {bookingDetails?.car_label}
          </h4>

          {/* Price */}
          <div className="mb-2">
            <p className="text-sm text-black font-lightPlus ">Price</p>
            <p className="text-lg font-semiBoldPlus text-black">
              PKR {bookingDetails?.car_price?.toLocaleString("en-PK") || "N/A"}
            </p>
          </div>

          {/* Advance Amount */}
          <div className="mb-2">
            <p className="text-sm text-black font-lightPlus">Advance Amount</p>
            <p className="text-lg font-semiBoldPlus  text-black">
              PKR {bookingDetails?.advance_amount?.toLocaleString("en-PK") || "N/A"}
            </p>
          </div>

          {/* Expected Delivery Date */}
          <div className="mb-2">
            <p className="text-base font-lightPlus text-black ">
              Expected Delivery Date
            </p>
            <p className="text-lg font-semiBoldPlus  text-black">
              {bookingDetails?.expected_delivery_date
                ? new Date(bookingDetails.expected_delivery_date).toLocaleDateString()
                : "N/A"}
            </p>
          </div>

          {/* Points */}
          <div className="mb-2">
            <p className="text-sm text-black">Points</p>
            <div className="inline-block">
              <span className="text-black  text-[11px] px-1.5 rounded-full border border-black">
                {bookingDetails?.delivery_point?.join(", ") || "N/A"}
              </span>
            </div>
          </div>

          {/* Specifications */}
          <div>
            <h3 className="text-[19px] font-mediumPlus text-black mb-4">Specifications</h3>

            <div className="space-y-2 border  border-t py-2 px-4 rounded-md">
              {/* Fuel Type */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <LocalGasStationOutlinedIcon className="w-5 h-5 text-black" />
                  <span className="text-sm text-black font-lightPlus">Fuel Type :</span>
                </div>
                <span className="text-sm font-semiBoldPlus text-black">
                  {bookingDetails?.fuel_type || "N/A"}
                </span>
              </div>

              {/* Transmission */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <SettingsOutlinedIcon className="w-5 h-5 text-black" />
                  <span className="text-sm font-lightPlus text-black">Transmission:</span>
                </div>
                <span className="text-sm font-semiBoldPlus text-black">
                  {bookingDetails?.transmission || "N/A"}
                </span>
              </div>

              {/* Engine Size */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <SpeedOutlinedIcon className="w-5 h-5 text-black" />
                  <span className="text-sm font-lightPlus text-black">Engine Size:</span>
                </div>
                <span className="text-sm  font-semiBoldPlus text-black">
                  {bookingDetails?.engine_size || "N/A"}
                </span>
              </div>

              {/* Car Model */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <DirectionsCarOutlinedIcon className="w-5 h-5 text-black" />
                  <span className="text-sm font-lightPlus text-black">Car Model:</span>
                </div>
                <span className="text-sm font-semiBoldPlus text-black">
                  {bookingDetails?.car_model || "N/A"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Continue Button */}
        <div className="pb-2 -mt-6">
          <button
            className="w-full bg-black text-white py-4 rounded-full text-sm font-regular flex items-center justify-center"
            onClick={handleContinueClick}
          >
            {loading ? (
              <span className="material-symbols-outlined animate-spin text-blackColor text-[24px]">
                circle
              </span>) : (
              "Continue"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CarBooking;