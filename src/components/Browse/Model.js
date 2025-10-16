import React, { useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";

const ModelPopup = ({ onClose }) => {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();
  const modelYears = Array.from({ length: currentYear - 1996 + 1 }, (_, i) => 1996 + i).reverse();

  const handleYearSelect = (year) => {
    navigate(`/searchadds?model_year=${year}`);
    onClose();
  };

  const handleClickOutside = useCallback(
    (e) => {
      if (e.target.classList.contains("overlay")) {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("click", handleClickOutside);
      document.body.style.overflow = "auto";
    };
  }, [handleClickOutside]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-10 " onClick={handleClickOutside}>
      <div className="bg-whiteText p-6  w-full max-w-md mx-0 mb-4 mt-4" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-[16px] font-regular text-blackColor mb-4">Choose Model Year</h3>
        <div className="max-h-[73vh] overflow-y-auto">
          {modelYears.map((year) => (
            <div
              key={year}
              className="p-2 text-lg font-regular text-black cursor-pointer hover:bg-gray-200"
              onClick={() => handleYearSelect(year)}
            >
              {year}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ModelPopup;