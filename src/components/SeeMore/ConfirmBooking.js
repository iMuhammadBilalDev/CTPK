"use client";

import { useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import axios from "axios";

const ConfirmBooking = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;
  const { carId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Get booking details from navigation state
  const carPriceId = location.state?.carPriceId || "";

  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleBackClick = () => navigate(-1);

  const handleInputChange = (e) => {
    setPhoneNumber(e.target.value);
    if (error) setError("");
  };

  const refreshToken = async () => {
    try {
      const refreshToken = localStorage.getItem("refresh_token");
      if (!refreshToken) {
        throw new Error("No refresh token available");
      }

      const response = await axios.post(`${apiBaseUrl}/api/auth/refresh`, {
        refresh_token: refreshToken,
      });

      if (response.data.status === "success") {
        localStorage.setItem(
          "access_token",
          response.data.payload.access_token
        );
        return response.data.payload.access_token;
      }
      throw new Error("Token refresh failed");
    } catch (error) {
      console.error("Token refresh error:", error);
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      navigate("/login", {
        state: {
          from: `/confirm-booking/${carId}`,
        },
      });
      throw error;
    }
  };

  const handleConfirmBooking = async () => {
    if (!phoneNumber) {
      setError("Please enter your phone number");
      return;
    }

    setLoading(true);
    setError("");

    try {
      let token = localStorage.getItem("access_token");
      if (!token) {
        token = await refreshToken();
      }

      if (!token.startsWith("Bearer ")) {
        token = `Bearer ${token}`;
      }

      // Prepare booking data - removed is_installments as it's not allowed
      const bookingData = {
        preBooking: carId,
        car_price_id: carPriceId,
        phone_number: phoneNumber,
      };

      console.log("Booking Data:", JSON.stringify(bookingData, null, 2));

      // Make API call
      const response = await axios.post(
        `${apiBaseUrl}/api/carBookings/`,
        bookingData,
        {
          headers: {
            Authorization: token,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("API Response:", JSON.stringify(response.data, null, 2));

      if (response.data.status === "success") {
        const bookingId = response.data.payload._id;
        const installmentStatus = response.data.payload.is_installments;
        navigate(`/pre-booking-success/${bookingId}`, {
          state: {
            bookingId: bookingId,
            isInstallments: installmentStatus,
          },
        });
      } else {
        setError(response.data.message || "Booking failed. Please try again.");
      }
    } catch (error) {
      console.error("Booking error:", error);

      if (error.response?.status === 401) {
        try {
          const newToken = await refreshToken();
          if (newToken) {
            // Retry with new token
            handleConfirmBooking();
            return;
          }
        } catch (refreshError) {
          setError("Authentication failed. Please login again.");
        }
      } else {
        setError(
          error.response?.data?.message || "Booking failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white h-screen flex flex-col justify-between font-poppins">
      <div className="p-4 max-w-md w-full mx-auto">
        <div className="flex items-center space-x-8 mb-6">
          <span
            className="material-symbols-outlined text-[24px] text-[#1d1b20] cursor-pointer"
            onClick={handleBackClick}
          >
            arrow_back
          </span>
          <h2 className="text-lg font-semiBoldPlus text-black">
            Enter Your Phone Number
          </h2>
        </div>

        <div className="relative">
          <input
            type="tel"
            id="phone"
            name="phone"
            value={phoneNumber}
            onChange={handleInputChange}
            className={`peer bg-transparent h-12 w-full pl-12 pr-10 rounded-lg placeholder-transparent text-black border focus:outline-none transition-all
      ${error
                ? "ring-1 ring-[#b3261e] border-[#b3261e] focus:ring-2 focus:ring-[#b3261e]"
                : "ring-black border-black focus:ring-1 focus:ring-black"
              }
    `}
            placeholder="Enter your phone number"
            required
          />

          <label
            htmlFor="phone"
            className={`absolute font-lightPlus left-14 -top-3 bg-white px-1 transition-all 
      peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm 
      peer-focus:-top-3 peer-focus:text-xs
      ${error
                ? "text-[#b3261e] font-lightPlus peer-focus:text-black"
                : "text-black font-lightPlus peer-focus:text-black"
              }
    `}
          >
            Enter Phone Number
          </label>

          {/* Phone icon - fixed position relative to input only */}
          <span className="absolute left-4 top-4 flex items-center justify-center pointer-events-none">
            <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="#666666"><path d="M763-145q-121-9-229.5-59.5T339-341q-86-86-136-194.5T144-765q-2-21 12.5-36.5T192-817h136q17 0 29.5 10.5T374-780l24 107q2 13-1.5 25T385-628l-97 98q20 38 46 73t58 66q30 30 64 55.5t72 45.5l99-96q8-8 20-11.5t25-1.5l107 23q17 5 27 17.5t10 29.5v136q0 21-16 35.5T763-145Z" /></svg>
          </span>

          {error && <p className="text-sm text-[#b3261e] mt-1 px-1">{error}</p>}
        </div>
      </div>

      <div className="p-4 max-w-md w-full mx-auto">
        <button
          className="w-full bg-black text-white py-4 text-sm  font-regular rounded-full flex justify-center items-center disabled:opacity-100"
          onClick={handleConfirmBooking}
          disabled={loading}
        >
          {loading ? (
            <span className="material-symbols-outlined animate-spin text-white text-[24px]">
              circle
            </span>
          ) : (
            "Continue"
          )}
        </button>
      </div>
    </div>
  );
};

export default ConfirmBooking;
