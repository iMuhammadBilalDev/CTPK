import React, { useState, useEffect, useRef, useMemo } from "react";
import cityData from "../../../assets/jsons/cities.json"; // Import city data from a JSON file

const RegisteredIn = ({
  registeredYear,
  setRegisteredYear,
  registrationCity,
  setRegistrationCity,
}) => {
  const [isYearPopupVisible, setIsYearPopupVisible] = useState(false);
  const [isCityPopupVisible, setIsCityPopupVisible] = useState(false);

  const yearPopupRef = useRef(null);
  const cityPopupRef = useRef(null);

  useEffect(() => {
    if (isYearPopupVisible || isCityPopupVisible) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isYearPopupVisible, isCityPopupVisible]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        yearPopupRef.current &&
        !yearPopupRef.current.contains(event.target)
      ) {
        setIsYearPopupVisible(false);
      }
      if (
        cityPopupRef.current &&
        !cityPopupRef.current.contains(event.target)
      ) {
        setIsCityPopupVisible(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Generate years array in descending order
  const currentYear = new Date().getFullYear();
  const years = useMemo(
    () => Array.from({ length: currentYear - 1959 }, (_, i) => currentYear - i),
    [currentYear]
  );

  // Sort cities by rank
  const sortedCities = useMemo(
    () => [...cityData].sort((a, b) => a.rank - b.rank),
    []
  );

  const handleSelectYear = (year) => {
    setRegisteredYear(year);
    setIsYearPopupVisible(false);
  };

  const handleSelectCity = (city) => {
    setRegistrationCity(city);
    setIsCityPopupVisible(false);
  };

  return (
    <div className="mt-2 pt-2">
      {/* Registered Year Input */}
      <div className="mt-2">
        <label className="block text-[15px] font-regularPlus text-blackColor">
          Registered Year
        </label>
        <div className="relative w-full mt-2">
          <input
            type="text"
            placeholder="Year"
            value={registeredYear}
            onClick={() => setIsYearPopupVisible(true)}
            readOnly
            className="w-full py-3.5 px-4 border border-placeholderColor rounded-xl font-lightPlus text-sm text-fontColor placeholder-placeholderColor pr-12 cursor-pointer"
          />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            fill="currentColor"
            viewBox="0 0 16 16"
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-black pointer-events-none"
          >
            <path fillRule="evenodd" d="M1.5 5.5l6 6 6-6h-12z" />
          </svg>
        </div>
      </div>

      {/* Registration City Input */}
      <div className="mt-2">
        <label className="block text-[15px] font-regularPlus text-blackColor">
          Registration City
        </label>
        <div className="relative w-full mt-2">
          <input
            type="text"
            placeholder="Lahore"
            value={registrationCity}
            onClick={() => setIsCityPopupVisible(true)}
            readOnly
            className="w-full p-3 border border-placeholderColor rounded-xl text-sm font-lightPlus text-fontColor placeholder-placeholderColor pr-12 cursor-pointer"
          />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            fill="currentColor"
            viewBox="0 0 16 16"
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-black pointer-events-none"
          >
            <path fillRule="evenodd" d="M1.5 5.5l6 6 6-6h-12z" />
          </svg>
        </div>
      </div>

      {/* Year Popup Modal */}
      {isYearPopupVisible && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end z-50">
          <div
            ref={yearPopupRef}
            className="bg-white w-full h-[90%]  overflow-hidden"
          >
            <div className="p-6">
              <h3 className="font-regularPlus text-[15px]  text-blackColor mb-4">
                Year
              </h3>
              <div className="max-h-[100vh] overflow-y-auto">
                {years.map((year) => (
                  <div
                    key={year}
                    onClick={() => handleSelectYear(year)}
                    className="p-4 font-regular cursor-pointer text-fontColor"
                  >
                    {year}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* City Popup Modal */}
      {isCityPopupVisible && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end z-50">
          <div
            ref={cityPopupRef}
            className="bg-white w-full h-[90%] overflow-hidden"
          >
            <div className="p-6">
              {/* <h3 className="font-medium text-medium text-blackColor mb-4">
                City
              </h3> */}
              <div className="max-h-[100vh] overflow-y-auto">
                {sortedCities.map((city) => (
                  <div
                    key={city.id}
                    onClick={() => handleSelectCity(city.name)}
                    className="p-4 font-regular cursor-pointer text-fontColor"
                  >
                    {city.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegisteredIn;
