"use client";

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../FeaturedCar/CreateApi";
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import SpeedOutlinedIcon from '@mui/icons-material/SpeedOutlined';

const CarBookingInstallment = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const { carId, carPriceId, planId } = useParams();
  const [carData, setCarData] = useState(null);
  const [planData, setPlanData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        if (!carId) throw new Error("Missing car ID");

        const carResponse = await api.get(`${apiBaseUrl}/api/prebookings/finance/${carId}`);
        if (carResponse.data.status !== "success") {
          throw new Error(carResponse.data.message || "Failed to fetch car data");
        }

        setCarData(carResponse.data.payload);

        if (planId) {
          const selectedPlan = carResponse.data.payload.plans?.find((plan) => plan._id === planId);
          if (selectedPlan) setPlanData(selectedPlan);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [carId, planId, apiBaseUrl]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleBackClick = () => navigate(-1);

  const handleContinue = () => {
    navigate(`/choose-prebooking-user-entity-type/${carId}/${carPriceId}/${planId || ""}`, {
      state: { carId, planId, carPriceId },
    });
  };

  console.log("scrolled",scrolled);
  
  if (loading) {
    return (
      <div className="flex items-center justify-center text-center min-h-screen">
        <span className="material-symbols-outlined animate-spin text-blackColor text-[36px]">
          circle
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto bg-whiteText min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-red-500 mb-4">Error: {error}</p>
          <button onClick={handleBackClick} className="px-4 py-2 bg-blackColor text-whiteText rounded-lg">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!carData) {
    return (
      <div className="max-w-md mx-auto bg-whiteText min-h-screen flex items-center justify-center">
        <p>No car data available</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-whiteText min-h-screen flex flex-col relative">
      {/* Header */}
      <div className="fixed top-0 z-10 w-full flex items-center p-5 space-x-8 bg-white ">
        <span
          className="material-symbols-outlined text-[24px] text-blackColor cursor-pointer"
          onClick={handleBackClick}
        >
          arrow_back
        </span>
        <h2 className="text-large font-semiBoldPlus text-blackColor">Confirm Your Booking</h2>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pt-[70px] pb-[20px]">
        {/* Title */}
        <p className="text-black font-semiBoldPlus text-large px-4 mb-3">Car Details</p>

        {/* Car Image */}
        <div className="flex justify-center">
          {carData.images?.[0]?.img_path ? (
            <img
              src={`https://vps.cartraderpk.com${carData.images[0].img_path}`}
              alt={carData.car_label}
              className="w-full h-44 object-contain"
              onError={(e) => {
                e.target.src = "/placeholder.svg";
              }}
            />
          ) : (
            <div className="w-full h-40 flex items-center justify-center">
              <span>Image not available</span>
            </div>
          )}
        </div>

        {/* Dot under image */}
        <div className="mt-2 flex justify-center mb-1">
          <span className="w-2 h-2 bg-blackColor rounded-full inline-block" />
        </div>

        {/* Car Details */}
        <div className="px-4 ">
          <h3 className="text-[18px] font-semiBoldPlus text-blackColor">
            {carData.car_label || "Unnamed Vehicle"}
          </h3>
          <p className="text-black font-lightPlus text-sm mt-2">Price</p>
          <p className="text-[19px] font-semiBoldPlus text-blackColor">
            PKR {carData.car_price?.toLocaleString() || "N/A"}
          </p>
        </div>

        {/* Specifications */}
        <div className="px-2 mt-2">
          <h4 className="font-semiBoldPlus text-[19px] mb-2 text-blackColor">Specifications</h4>
          <div className="bg-white rounded-md shadow-md border py-2 px-3 space-y-2 text-sm">
            <div className="flex items-center justify-between text-blackColor">
              <div className="flex items-center">
                <span className="material-symbols-outlined mr-2 text-[22px]">local_gas_station</span>
                <span className="font-lightPlus">Fuel Type :</span>
              </div>
              <span className="font-semiBoldPlus text-sm">
                {carData.fuel_type?.charAt(0)?.toUpperCase() + carData.fuel_type?.slice(1)?.toLowerCase() || "N/A"}
              </span>
            </div>

            <div className="flex items-center justify-between text-blackColor">
              <div className="flex items-center">
                <span className="material-symbols-outlined mr-2 text-[22px]">settings</span>
                <span className="font-lightPlus">Transmission :</span>
              </div>
              <span className="font-semiBoldPlus text-sm">
                {carData.transmission?.charAt(0)?.toUpperCase() + carData.transmission?.slice(1)?.toLowerCase() || "N/A"}
              </span>
            </div>

            <div className="flex items-center justify-between text-blackColor">
              <div className="flex items-center">
                <SpeedOutlinedIcon className="mr-2 text-blackColor" />
                <span className="font-lightPlus">Engine Size :</span>
              </div>
              <span className="font-semiBoldPlus text-sm">{carData.engine_size || "N/A"}</span>
            </div>

            <div className="flex items-center justify-between text-blackColor">
              <div className="flex items-center">
                <DirectionsCarOutlinedIcon className="mr-2 text-blackColor" />
                <span className="font-lightPlus">Car Model :</span>
              </div>
              <span className="font-semiBoldPlus text-sm">{carData.car_model || "N/A"}</span>
            </div>
          </div>
        </div>

        {/* Plan Details */}
        {planId && planData && (
          <div className="py-4 px-2 ">
            <h4 className="font-semiBoldPlus text-[19px] text-blackColor mb-1 -mt-1">Plan Details</h4>
            <div className="border rounded-lg p-4 shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <p className="font-regularPlus text-[16px] text-blackColor">
                  {planData.down_payment_in_percentage}% Downpayment
                </p>
                <div className="border border-blackColor font-lightPlus rounded-full px-1.5 text-small flex items-center gap-1">
                  <span className="material-symbols-outlined text-[10px]">calendar_today</span>
                  {planData.tnure} months
                </div>
              </div>

              <p className="text-sm font-lightPlus text-black mt-2 ">Plan Description</p>
              <p className="text-gray-700 text-sm font-lightPlus ">
                {planData.description ||
                  `Get your favorite ${carData.car_label || "car"} with ${planData.down_payment_in_percentage}% down payment and ${planData.tnure} month installments.`}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Continue Button */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto px-2 bg-whiteText border-gray-200 shadow-md">
        <button
          className="w-full bg-blackColor text-whiteText py-4 font-lightPlus rounded-full text-sm"
          onClick={handleContinue}
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default CarBookingInstallment;
