import React, { useEffect, useState } from "react";
import RangeSlider from "react-range-slider-input";
import "react-range-slider-input/dist/style.css";
import { useNavigate } from "react-router-dom";

/**
 * BudgetPopup component for selecting price range filters
 * @param {boolean} isOpen - Controls popup visibility
 * @param {function} onClose - Callback when popup closes
 */
const BudgetPopup = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [budget, setBudget] = useState([0, 10000000]); // Default range: 0 to 10 million PKR

   useEffect(() => {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "unset";
      };
    }, []);
  // Handle range slider changes
  const handleRangeChange = (value) => {
    setBudget(value);
  };

  // Apply the selected budget range
  const handleDoneClick = () => {
    // Navigate to search page with budget parameters
    navigate(`/searchadds?demand[gte]=${budget[0]}&demand[lte]=${budget[1]}`);
    onClose(); // Close the popup
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#707070] bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-whiteText rounded-lg p-4 w-[410px] shadow-lg">
        <h2 className="text-large font-regularPlus text-blackColor mb-6">Select Budget</h2>

        {/* Display current budget range */}
        <div className="flex justify-around mb-10 text-xs font-lightPlus  text-blackColor">
          <span> {budget[0].toLocaleString()}</span>
          <span>to</span>
          <span> {budget[1].toLocaleString()}</span>
        </div>

        {/* Range slider component */}
        <RangeSlider
          min={0}
          max={10000000}
          step={100000} // 100,000 PKR increments
          value={budget}
          onInput={handleRangeChange}
          className="w-full mb-4"
        />

        {/* Apply button */}
        <div className="mt-6 w-full">
          <button
            onClick={handleDoneClick}
            className="bg-blackColor text-whiteText py-4 px-2 w-full rounded-full text-[14px] font-regular transition duration-200"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default BudgetPopup;