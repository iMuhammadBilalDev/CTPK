import { useState, useEffect } from "react";

const Description = ({
  description,
  setDescription,
  condition,
  setCondition,
  transmission,
  setTransmission,
  fuelType,
  setFuelType,
}) => {
  const [isConditionOpen, setIsConditionOpen] = useState(false);
  const [isTransmissionOpen, setIsTransmissionOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fuelTypes = [
    { display: "Petrol", value: "PETROL" },
    { display: "CNG", value: "CNG" },
    { display: "Diesel", value: "DIESEL" },
    { display: "Petrol + CNG", value: "PETROL_PLUS_CNG" },
    { display: "Hybrid", value: "HYBRID" },
    { display: "Plugin Hybrid", value: "PLUGIN_HYBRID" },
    { display: "HEV (Hybrid Electric Vehicle)", value: "HEV" },
    { display: "PHEV (Plug-in Hybrid Electric Vehicle)", value: "PHEV" },
    { display: "Electric Vehicle (EV)", value: "EV" },
    { display: "Hydrogen Fuel Cell", value: "HYDROGEN_FUEL_CELL" },
    { display: "E-Fuel", value: "E_FUEL" },
    { display: "Proton Engine", value: "PROTON_ENGINE" },
  ];

  const conditions = [
    { display: "New", value: "NEW" },
    { display: "Used", value: "OLD" }, // Changed from "USED" to "OLD"
  ];

  const transmissions = [
    { display: "Automatic", value: "AUTOMATIC" },
    { display: "Manual", value: "MANUAL" },
  ];

  const handleConditionSelect = (value) => {
    setCondition(value);
    setIsConditionOpen(false);
  };

  const handleTransmissionSelect = (value) => {
    setTransmission(value);
    setIsTransmissionOpen(false);
  };

  const handleFuelTypeClick = (value) => {
    setFuelType(value);
    setIsModalOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isConditionOpen &&
        !event.target.closest('[data-dropdown="condition"]')
      ) {
        setIsConditionOpen(false);
      }
      if (
        isTransmissionOpen &&
        !event.target.closest('[data-dropdown="transmission"]')
      ) {
        setIsTransmissionOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isConditionOpen, isTransmissionOpen]);

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [isModalOpen]);

  const handleClickOutside = (event) => {
    if (event.target.classList.contains("fixed")) {
      setIsModalOpen(false);
    }
  };

  const getConditionDisplay = (value) => {
    const conditionObj = conditions.find((c) => c.value === value);
    return conditionObj ? conditionObj.display : value;
  };

  const getTransmissionDisplay = (value) => {
    const transmissionObj = transmissions.find((t) => t.value === value);
    return transmissionObj ? transmissionObj.display : value;
  };

  const getFuelTypeDisplay = (value) => {
    const fuelTypeObj = fuelTypes.find((f) => f.value === value);
    return fuelTypeObj ? fuelTypeObj.display : value;
  };

  return (
    <div className=" max-w-lg mx-auto">
      <div className="mt-2">
        <h1 className="block text-[15px] font-regularPlus text-blackColor">
          Enter Description
        </h1>
        <div className="relative mt-2">
          <textarea
            id="description"
            placeholder="Description"
            className="peer bg-transparent h-44 w-full p-4 rounded-xl text-blackColor placeholder-transparent ring-1 ring-blackColor focus:ring-2 focus:ring-blackColor focus:outline-none transition-all resize-none"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <label
            htmlFor="description"
            className={`absolute left-1 font-lightPlus px-1 bg-whiteText text-[17px] text-blackColor transition-all 
              ${description ? "-top-3" : "top-2"} 
              peer-placeholder-shown:top-2 font-lightPlus peer-placeholder-shown:text-placeholderColor 
              peer-focus:-top-3 peer-focus:text-blackColor peer-focus:text-xs`}
          >
            Description
          </label>
        </div>
      </div>

      <div className="mt-2">
        <label className="block text-[15px] font-regularPlus text-blackColor">
          Enter Condition
        </label>
        <div className="relative mt-2" data-dropdown="condition">
          <button
            type="button"
            onClick={() => setIsConditionOpen(!isConditionOpen)}
            className="w-full py-3.5 px-4 border border-blackColor rounded-xl text-medium font-lightPlus text-blackColor bg-white flex justify-between items-center"
          >
            <span>{getConditionDisplay(condition)}</span>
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
          </button>

          {isConditionOpen && (
            <div className="absolute left-0 right-0 mt-1 bg-white border border-blackColor rounded-xl shadow-lg z-10 max-h-60 overflow-auto">
              <ul>
                {conditions.map((option) => (
                  <li
                    key={option.value}
                    className={`p-2 hover:bg-gray-100 cursor-pointer ${
                      condition === option.value ? "bg-gray-50" : ""
                    }`}
                    onClick={() => handleConditionSelect(option.value)}
                  >
                    {option.display}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4">
        <label className="block text-[15px] font-regularPlus text-blackColor">
          Enter Transmission
        </label>
        <div className="relative mt-2" data-dropdown="transmission">
          <button
            type="button"
            onClick={() => setIsTransmissionOpen(!isTransmissionOpen)}
            className="w-full py-3 px-4 font-lightPlus border border-blackColor rounded-xl text-medium text-blackColor bg-white flex justify-between items-center"
          >
            <span>{getTransmissionDisplay(transmission)}</span>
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
          </button>

          {isTransmissionOpen && (
            <div className="absolute left-0 right-0 mt-1 bg-white border border-blackColor rounded shadow-lg z-10 max-h-60 overflow-auto">
              <ul>
                {transmissions.map((option) => (
                  <li
                    key={option.value}
                    className={`p-2 hover:bg-gray-100 cursor-pointer ${
                      transmission === option.value ? "bg-gray-50" : ""
                    }`}
                    onClick={() => handleTransmissionSelect(option.value)}
                  >
                    {option.display}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4">
        <label className="block text-[15px] font-regularPlus text-blackColor">
          Fuel Type
        </label>
        <div className="relative mt-2">
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full py-3 px-4 border border-blackColor rounded-xl text-[15px] font-lightPlus text-blackColor flex justify-between items-center"
          >
            {getFuelTypeDisplay(fuelType)}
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
          </button>
        </div>
      </div>

     {isModalOpen && (
  <div
    className="fixed inset-0 bg-blackColor bg-opacity-50 flex justify-center items-end z-50"
    onClick={handleClickOutside}
  >
    <div className="bg-whiteText p-4 mb-6 w-full " style={{ height: '90vh', bottom: 0 }}>
      {/* <h2 className="text-[15px] font-regularPlus text-blackColor">
        Select Fuel Type
      </h2> */}
      <div className="mt-2 mb-2 max-h-100vh overflow-y-auto">
        {fuelTypes.map((type) => (
          <button
            key={type.value}
            onClick={() => handleFuelTypeClick(type.value)}
            className="block w-full p-4 -mb-1 z-10 text-left text-[15px] font-regular text-blackColor "
          >
            {type.display}
          </button>
        ))}
      </div>
    </div>
  </div>
)}
    </div>
  );
};

export default Description;
