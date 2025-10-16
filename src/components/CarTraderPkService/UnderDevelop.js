import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Lottie from 'react-lottie';
import localLottieData from '../../assets/lottie_files/under_development_lottie.json';

const UnderDevelopment = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const navigate = useNavigate();
  const [animationData, setAnimationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleback = () => {
    navigate(-1)
  }

  // Configuration
  // const baseUrl = 'https://cartraderpk.com';
  const animationPath = '/assets/assets/lottie_files/under_development_lottie.json';

  useEffect(() => {
    const fetchAnimation = async () => {
      try {
        setLoading(true);
        setError(null);

        // Attempt 1: Try API request first
        try {
          const timestamp = new Date().getTime();
          const response = await axios.get(`${apiBaseUrl}${animationPath}?t=${timestamp}`, {
            headers: {
              'Accept': 'application/json, text/plain, */*',
              'Accept-Language': 'en-US,en;q=0.9',
              'Priority': 'u=1, i',
              'Referer': window.location.href,
              'Sec-Ch-Ua': '"Chromium";v="136", "Google Chrome";v="136", "Not.A/Brand";v="99"',
              'Sec-Ch-Ua-Mobile': '?1',
              'Sec-Ch-Ua-Platform': '"Android"',
              'User-Agent': 'Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Mobile Safari/537.36'
            },
            validateStatus: (status) => status >= 200 && status < 300
          });

          if (response.data) {
            setAnimationData(response.data);
            return; // Success - exit early
          }
        } catch (apiError) {
          console.log('API request failed, trying local fallback');
        }

        // Attempt 2: Use local Lottie file
        try {
          setAnimationData(localLottieData);
          return; // Success - exit early
        } catch (localError) {
          console.error('Local Lottie load failed:', localError);
        }

        // Final fallback
        throw new Error('Could not load animation from any source');

      } catch (err) {
        console.error('Animation load error:', err);
        setError('Animation could not be loaded');
      } finally {
        setLoading(false);
      }
    };

    fetchAnimation();
  }, [apiBaseUrl, animationPath]);

  const defaultOptions = {
    loop: true,
    autoplay: true,
    animationData: animationData,
    rendererSettings: {
      preserveAspectRatio: 'xMidYMid slice'
    }
  };

  return (
    <div className="flex flex-col h-screen bg-whiteText">
      {/* Header */}
      <div className="flex items-center space-x-6 p-4">
        <div className="pr-4">
          <span
            className="material-symbols-outlined text-blackColor text-[24px] cursor-pointer"
            onClick={handleback}
          >
            arrow_back
          </span>
        </div>
        <span className="text-[16px] font-semiBoldPlus text-blackColor font-poppins">
          Under Development
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-4">
        <h1 className="text-[28px] font-semiBoldPlus text-[#607d8b] mb-4 text-start">
          Hang Tight! We're under development
        </h1>

        {loading ? (
          <div className=" flex items-center justify-center ">
            <span className="material-symbols-outlined animate-spin text-blackColor text-[32px]">
              circle
            </span>
          </div>

        ) : error ? (
          <div className="text-center">
            <div className="w-64 h-64 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-4xl">🚧</span>
            </div>
            <p className="text-red-500 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="w-full max-w-md">
            {animationData && (
              <Lottie
                options={defaultOptions}
                height={400}
                width={400}
              />
            )}
          </div>
        )}

        <p className="text-xl text-blackColor font-regular mt-6 text-center">
          Be prepared for something really awesome!
        </p>
      </div>
    </div>
  );
};

export default UnderDevelopment;