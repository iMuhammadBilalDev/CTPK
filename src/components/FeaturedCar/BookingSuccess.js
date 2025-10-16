"use client";

import { useNavigate, useParams, useLocation } from "react-router-dom";
import Lottie from "lottie-react";
import successAnimation from "../../assets/lottie_files/success_lottie.json";
import axios from "axios";

const BookingSuccess = () => {
    const apiBaseUrl = process.env.REACT_APP_API_URL;

  const navigate = useNavigate();
  const { bookingId } = useParams();
  const location = useLocation();

const verifyToken = async () => {
    try {
      const access_token = localStorage.getItem("access_token");
      const refresh_token = localStorage.getItem("refresh_token");

      if (!access_token && !refresh_token) {
        throw new Error("No tokens found");
      }

      if (!access_token && refresh_token) {
        const response = await axios.post(`${apiBaseUrl}/api/auth/refresh`, {
          refresh_token: refresh_token,
        });

        if (response.data.status === "success") {
          localStorage.setItem("access_token", response.data.payload.access_token);
          return true;
        }
        throw new Error("Token refresh failed");
      }
      return true; // Access token exists
    } catch (error) {
      console.error("Token verification error:", error.message);
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      return false;
    }
  };
 const handleContinue = async () => {
    const isAuthenticated = await verifyToken();
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location.pathname, ...location.state } });
      return;
    }

    const { financeCaseType, caseId, carId, carPriceId, planId, externalCarVariant } =
      location.state || {};

    if (financeCaseType === "FinInternal" || financeCaseType === "FinExternal") {
      // Navigate to prebooking-detail-screen with financeCaseType and relevant state
      navigate(`/internal-case-detail/${caseId || bookingId}`, {
        state: {
          financeCaseType,
          caseId: caseId || bookingId,
          carId,
          carPriceId,
          planId,
          externalCarVariant: financeCaseType === "FinExternal" ? externalCarVariant : undefined,
          principalAmount: location.state?.principalAmount,
          downPayment: location.state?.downPayment,
          tenure: location.state?.tenure,
        },
      });
    } if (financeCaseType === "FinInternal" || financeCaseType === "FinExternal") {
      // Navigate to prebooking-detail-screen with financeCaseType and relevant state
      navigate(`/internal-case-detail/${caseId || bookingId}`, {
        state: {
          financeCaseType,
          caseId: caseId || bookingId,
          carId,
          carPriceId,
          planId,
          externalCarVariant: financeCaseType === "FinExternal" ? externalCarVariant : undefined,
          principalAmount: location.state?.principalAmount,
          downPayment: location.state?.downPayment,
          tenure: location.state?.tenure,
        },
      })
    } else {
      // Navigate to regular booking details
      navigate(`/prebooking-detail-installment-screen/${bookingId}`)
    }
  }

  return (
    <div className="min-h-screen bg-whiteText px-4 py-6 flex flex-col items-center justify-center">
      <div className="flex flex-col mt-16 items-center gap-8">
        <h1 className="text-[22px] font-mediumPlus text-[#627e8c] flex justify-center items-center text-center max-w-md">
          Your {location.state?.financeCaseType ? "Finance Case" : "Booking"} has been successfully sent for review
          process
        </h1>

        <div className="w-[450px] h-[450px] -mt-4 ">
          <Lottie animationData={successAnimation} loop={false} autoplay={true} />
        </div>
      </div>

      <div className="w-full">
        <button
          onClick={handleContinue}
          className="w-full bg-blackColor text-whiteText py-4 text-sm font-lightPlus rounded-full transition-colors"
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default BookingSuccess;