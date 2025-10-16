"use client";

import { useNavigate } from "react-router-dom";
import Lottie from "lottie-react";
import successAnimation from '../../../assets/lottie_files/success_lottie.json';

const SuccessScreen = () => {
  const navigate = useNavigate();

  const handleContinue = () => {
    navigate("/"); // Navigate to home page
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-xl font-medium text-[#688697] mb-4 -mt-10">
          Your Ad has been successfully sent for review process
        </h1>

        <div className="w-96 h-96 mb-8">
          <Lottie 
            animationData={successAnimation} 
            loop={false} 
            autoplay={true}
          />
        </div>
      </div>

      <div className="p-4">
        <button 
          onClick={handleContinue} 
          className="w-full bg-black text-white rounded-full py-3 font-medium"
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default SuccessScreen;