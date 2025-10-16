import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";

// Popup component for filtering vehicle search options
const Popup = ({ handleClosePopup }) => {
  const navigate = useNavigate();

  // State management for selected filter options
  const [selectedOptions, setSelectedOptions] = useState({
    condition: "",
    transmission: "",
    fuel: "",
  });

  // State for controlling dropdown and modal visibility
  const [openDropdown, setOpenDropdown] = useState(null);
  const [isFuelModalOpen, setIsFuelModalOpen] = useState(false);

  // Filter options mapped to API values
  const conditionOptions = [
    { value: "NEW", label: "New" },
    { value: "OLD", label: "Used" },
  ];

  const transmissionOptions = [
    { value: "AUTOMATIC", label: "Automatic" },
    { value: "MANUAL", label: "Manual" },
  ];

  const fuelOptions = [
    { value: "PETROL", label: "Petrol" },
    { value: "DIESEL", label: "Diesel" },
    { value: "ELECTRIC", label: "Electric" },
    { value: "HYBRID", label: "Hybrid" },
    { value: "CNG", label: "CNG" },
    { value: "PETROL_CNG", label: "Petrol + CNG" },
    { value: "PLUGIN_HYBRID", label: "Plugin Hybrid" },
    { value: "HEV", label: "HEV (Hybrid Electric Vehicle)" },
    { value: "PHEV", label: "PHEV (Plug-in Hybrid Electric Vehicle)" },
    { value: "HYDROGEN", label: "Hydrogen Fuel Cell" },
    { value: "E_FUEL", label: "E-Fuel" },
    { value: "PROTON", label: "Proton Engine" },
  ];

  // Handle option selection for dropdowns and fuel modal
  const handleSelectOption = (field, value) => {
    setSelectedOptions((prev) => ({ ...prev, [field]: value }));
    setOpenDropdown(null);
    if (field === "fuel") {
      setIsFuelModalOpen(false);
    }
  };

  // Toggle dropdown visibility
  const toggleDropdown = (dropdown) => {
    setOpenDropdown(openDropdown === dropdown ? null : dropdown);
    setIsFuelModalOpen(false);
  };

  // Check if at least one filter is selected for enabling submit button
  const isButtonEnabled = Object.values(selectedOptions).some((val) => val !== "");

  // Prevent background scrolling when popup or modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  // Handle click outside for closing popup, dropdowns, and fuel modal
  const handleClickOutside = useCallback(
    (e) => {
      if (e.target.classList.contains("overlay")) {
        handleClosePopup();
      }
      if (!e.target.closest(".dropdown-container") && openDropdown) {
        setOpenDropdown(null);
      }
      if (
        e.target.classList.contains("fuel-modal-overlay") ||
        e.target.classList.contains("overlay")
      ) {
        setIsFuelModalOpen(false);
      }
    },
    [handleClosePopup, openDropdown]
  );

  // Add and clean up click outside event listener
  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [handleClickOutside]);

  // Handle form submission and navigation
  const handleSubmit = () => {
    const queryParams = new URLSearchParams();
    if (selectedOptions.condition) {
      queryParams.append("condition", selectedOptions.condition);
    }
    if (selectedOptions.transmission) {
      queryParams.append("transmission", selectedOptions.transmission);
    }
    if (selectedOptions.fuel) {
      queryParams.append("fuel_type", selectedOptions.fuel);
    }
    navigate(`/searchadds?${queryParams.toString()}`);
    handleClosePopup();
  };

  // Custom dropdown component for condition and transmission
  const CustomDropdown = ({ field, value, options, placeholder }) => {
    const isOpen = openDropdown === field;
    const selectedValue = value || "";
    const displayText = selectedValue
      ? options.find((opt) => opt.value === selectedValue)?.label
      : placeholder;

    return (
      <div className="dropdown-container relative mb-4">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => toggleDropdown(field)}
          className="w-full px-1 py-3.5 border border-blackColor rounded-xl focus:outline-none bg-whiteText flex justify-between items-center"
        >
          <span className={`${!selectedValue ? "text-blackColor" : "text-blackColor"} font-lightPlus text-sm ml-1`}>
            {displayText}
          </span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            fill="currentColor"
            viewBox="0 0 16 16"
            className="transform rotate-180 mr-2 transition-transform duration-200 text-gray-500"
          >
            <path fillRule="evenodd" d="M1.5 10.5l6-6 6 6h-12z" />
          </svg>


        </button>
        {isOpen && (
          <div
            role="listbox"
            className="absolute left-0 right-0 mt-1 bg-whiteText border  shadow-lg z-10 max-h-48 overflow-y-auto"
          >
            {options.map((option) => (
              <div
                key={option.value}
                className={`p-2 hover:bg-gray-100 cursor-pointer ${selectedValue === option.value ? "bg-gray-50" : ""
                  }`}
                onClick={() => handleSelectOption(field, option.value)}
                role="option"
                aria-selected={selectedValue === option.value}
              >
                {option.label}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    // Main popup overlay
    <div
      className="fixed inset-0 bg-blackColor bg-opacity-50 flex justify-center items-center z-50 overlay"
      onClick={handleClickOutside}
    >
      <div
        className="bg-whiteText py-4 px-2 rounded-lg w-full max-w-md mx-4 sm:mx-0 sm:w-96 relative text-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-large font-mediumPlus mt-2 ml-2 text-blackColor mb-4">
          Select Categories
        </h3>

        {/* Car Condition Dropdown */}
        <CustomDropdown
          field="condition"
          value={selectedOptions.condition}
          options={conditionOptions}
          placeholder="Select Condition"
        />

        {/* Transmission Dropdown */}
        <CustomDropdown
          field="transmission"
          value={selectedOptions.transmission}
          options={transmissionOptions}
          placeholder="Select Transmission"
        />

        {/* Fuel Type Button */}
        <div className="relative mb-4">
          <button
            type="button"
            onClick={() => {
              setIsFuelModalOpen(true);
              setOpenDropdown(null);
            }}
            className="w-full py-3.5 px-1 border border-blackColor rounded-xl focus:outline-none bg-whiteText flex justify-between items-center"
          >
            <span
              className={`${!selectedOptions.fuel ? "text-blackColor "  : "text-blackColor"
                } text-sm font-lightPlus ml-1`}
            >
              {selectedOptions.fuel
                ? fuelOptions.find((opt) => opt.value === selectedOptions.fuel)?.label
                : "Select Fuel Type"}
            </span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              fill="currentColor"
              viewBox="0 0 16 16"
              className="text-gray-500 mr-2"
            >
              <path fillRule="evenodd" d="M1.5 5.5l6 6 6-6h-12z" />
            </svg>
          </button>
        </div>

        {/* Submit Button */}
        <div className="flex justify-center">
          <button
            className={`px-2 py-4 text-sm font-regular rounded-full w-full transition duration-300 ease-in-out ${isButtonEnabled
              ? "bg-blackColor text-whiteText hover:bg-gray-800"
              : "bg-blackColor text-whiteText "
              }`}
            disabled={!isButtonEnabled}
            onClick={handleSubmit}
          >
            Done
          </button>
        </div>

        {/* Fuel Type Modal */}
        {isFuelModalOpen && (
          <div className="fixed inset-0 bg-blackColor bg-opacity-50 z-60 flex justify-end flex-col fuel-modal-overlay">
            <div
              className="bg-whiteText p-4 w-full"
              style={{ height: "80vh" }}
            >
              <div className="flex items-center justify-between mb-4 sticky top-0 bg-whiteText z-10">
                <h2 className="text-lg text-blackColor">Choose Fuel Type</h2>
              </div>
              <div className="flex-1 overflow-y-auto">
                {fuelOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleSelectOption("fuel", option.value)}
                    className={`block w-full p-3 text-left ${selectedOptions.fuel === option.value
                      ? "font-medium text-blackColor"
                      : "text-blackColor"
                      } hover:bg-gray-100 rounded-md`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Popup;