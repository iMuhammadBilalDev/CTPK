"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { FaWrench } from "react-icons/fa";
import modelCarsData from "../../../assets/jsons/car_models.json";
import variantsData from "../../../assets/jsons/car_versions.json";

// Sort modelCars and variants by id, excluding invalid entries
const modelCars = modelCarsData
  .filter((car) => car.id !== -1 && car.is_active === 1 && car.published === 1)
  .sort((a, b) => a.id - b.id);

const variants = variantsData
  .filter(
    (variant) =>
      variant.id !== -1 && variant.is_active === 1 && variant.is_published === 1
  )
  .sort((a, b) => a.id - b.id);

const Model = ({ model, setModel }) => {
  const [year, setYear] = useState("Year");
  const [variant, setVariant] = useState("");
  const [years, setYears] = useState([]);
  const [activePopup, setActivePopup] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAssemblyOptions, setShowAssemblyOptions] = useState(false);

  // Form state for custom details
  const [manufacturer, setManufacturer] = useState("");
  const [carName, setCarName] = useState("");
  const [carVariant, setCarVariant] = useState("");
  const [engineSize, setEngineSize] = useState("");
  const [assembly, setAssembly] = useState("");

  const assemblyRef = useRef(null);

  useEffect(() => {
    const currentYear = new Date().getFullYear();
    const yearOptions = Array.from(
      { length: currentYear - 1960 + 1 },
      (_, i) => currentYear - i
    );
    setYears(yearOptions);
  }, []);

  useEffect(() => {
    document.body.style.overflow = activePopup ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [activePopup]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (assemblyRef.current && !assemblyRef.current.contains(event.target)) {
        setShowAssemblyOptions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpenPopup = (popupType) => setActivePopup(popupType);
  const handleClosePopup = () => {
    setActivePopup(null);
    setSearchTerm("");
  };

  // Memoize filtered variants for performance
  const filteredVariants = useMemo(() => {
    if (!model) return [];
    return variants.filter((v) => {
      if (v.car_model_id !== model.id) return false;
      if (!searchTerm) return true;
      return v.label.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [model, searchTerm]);

  // Handle manual submission
  const handleManualSubmit = () => {
    if (manufacturer && carName) {
      setModel({
        id: -2, // Custom model ID
        name: `${manufacturer} ${carName}`,
        variant: carVariant || "",
        engineSize: engineSize || "",
        assembly: assembly || "",
      });
      setVariant(carVariant || "");
    }
    handleClosePopup();
  };

  // Render popup content
  const renderPopupContent = () => {
    const popupContainerClass =
      "bg-white  shadow-lg p-6 w-full  fixed bottom-0 left-1/2 transform -translate-x-1/2 max-h-[90vh] overflow-y-auto flex flex-col transition-transform duration-300";

    switch (activePopup) {
      case "year":
        return (
          <div className={popupContainerClass}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[15px] font-regularPlus text-black"> Year</h3>
              <button
                onClick={handleClosePopup}
                className="text-black"
              ></button>
            </div>
            <ul className="flex-1 overflow-y-auto">
              {years.map((yr) => (
                <li
                  key={yr}
                  className={`p-4 cursor-pointer font-lightPlus ${year === yr ? "" : ""}`}
                  onClick={() => {
                    setYear(yr);
                    handleClosePopup();
                  }}
                  tabIndex={0}
                  onKeyDown={(e) =>
                    e.key === "Enter" && setYear(yr) && handleClosePopup()
                  }
                >
                  {yr}
                </li>
              ))}
            </ul>
          </div>
        );

      case "model":
        return (
          <div className={popupContainerClass}>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-sm font-regularPlus mb-2  text-black">Select Model</h3>
              <button
                onClick={handleClosePopup}
                className="text-black"
              ></button>
            </div>
            <div className="relative w-full mb-4">
              <input
                type="text"
                id="modelSearch"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="peer bg-transparent h-12 w-full pl-4 font-lightPlus text-sm pr-4 rounded-lg border border-black text-black placeholder-transparent focus:outline-none focus:ring-1 focus:ring-black"
                placeholder="Search Model"
              />
              <label
                htmlFor="modelSearch"
                className="absolute left-4 text-sm font-lightPlus -top-3 text-sm px-1 text-black bg-white peer-placeholder-shown:text-base peer-placeholder-shown:top-3 peer-focus:-top-3 peer-focus:text-sm transition-all"
              >
                Model
              </label>
            </div>
            <ul className="flex-1 overflow-y-auto">
              {modelCars
                .filter((car) =>
                  car.label.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((car) => (
                  <li
                    key={car.id}
                    className={`p-4 font-lightPlus cursor-pointer ${model?.id === car.id ? "" : ""
                      }`}
                    onClick={() => {
                      setModel(car);
                      setVariant("");
                      handleClosePopup();
                    }}
                    tabIndex={0}
                    onKeyDown={(e) =>
                      e.key === "Enter" &&
                      setModel(car) &&
                      setVariant("") &&
                      handleClosePopup()
                    }
                  >
                    <span
                      className={car.id === 1 ? "text-[#b3261e]" : "text-black"}
                    >
                      {car.label}
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        );

      case "manual":
        return (
          <div className="bg-white rounded-3xl shadow-lg px-4 py-4 w-full  max-w-sm fixed mt-16 left-1/2 transform -translate-x-1/2 max-h-[90vh] overflow-y-auto transition-transform duration-300">
            <div className="flex justify-center items-center mb-4">
              <h3 className="text-lg font-mediumPlus text-black">Add Custom Details</h3>
              <button onClick={handleClosePopup} className="text-black"></button>
            </div>
            <div className="mt-3">
              <h1 className="font-regularPlus text-sm text-black">Manufacturer Name (e.g Toyota)</h1>
              <div className="relative w-full mt-2">
                <input
                  type="text"
                  id="manufacturer"
                  value={manufacturer}
                  onChange={(e) => setManufacturer(e.target.value)}
                  className="peer bg-transparent text-sm font-lightPlus h-12 w-full pl-4 pr-4 rounded-lg border border-black text-black placeholder-transparent focus:outline-none focus:ring-1 focus:ring-black"
                  placeholder="Manufacturer Name"
                />
                <label
                  htmlFor="manufacturer"
                  className="absolute left-4 -top-3 text-sm font-lightPlus px-1 text-black bg-white peer-placeholder-shown:text-base peer-placeholder-shown:top-3 peer-focus:-top-3 peer-focus:text-xs transition-all"
                >
                  Manufacturer Name
                </label>
              </div>
            </div>
            <div className="mt-2">
              <h1 className="font-regularPlus text-[15px] text-black">Car Name (e.g Corolla)</h1>
              <div className="relative w-full mt-2">
                <input
                  type="text"
                  id="carName"
                  value={carName}
                  onChange={(e) => setCarName(e.target.value)}
                  className="peer bg-transparent text-sm font-lightPlus h-12 w-full pl-4 pr-4 rounded-lg border border-black text-black placeholder-transparent focus:outline-none focus:ring-1 focus:ring-black"
                  placeholder="Car Name"
                />
                <label
                  htmlFor="carName"
                  className="absolute left-4 -top-3 text-sm font-lightPlus px-1 text-black bg-white peer-placeholder-shown:text-base peer-placeholder-shown:top-3 peer-focus:-top-3 peer-focus:text-xs transition-all"
                >
                  Car Name
                </label>
              </div>
            </div>
            <div className="mt-2">
              <h1 className="font-regularPlus text-[15px] text-black">Car Variant (e.g Altis)</h1>
              <div className="relative w-full mt-2">
                <input
                  type="text"
                  id="carVariant"
                  value={carVariant}
                  onChange={(e) => setCarVariant(e.target.value)}
                  className="peer bg-transparent  h-12 w-full pl-4 pr-4 rounded-lg border border-black text-black placeholder-transparent focus:outline-none focus:ring-1 focus:ring-black"
                  placeholder="Car Variant"
                />
                <label
                  htmlFor="carVariant"
                  className="absolute left-4 -top-3 text-sm font-lightPlus px-1 text-black bg-white peer-placeholder-shown:text-base peer-placeholder-shown:top-3 peer-focus:-top-3 peer-focus:text-xs transition-all"
                >
                  Car Variant
                </label>
              </div>
            </div>
            <div className="mt-2">
              <h1 className="font-regularPlus text-[15px] text-black">Engine Size (e.g 1300)</h1>
              <div className="relative w-full mt-2">
                <input
                  type="text"
                  id="engineSize"
                  value={engineSize}
                  onChange={(e) => setEngineSize(e.target.value)}
                  className="peer bg-transparent h-12 w-full pl-4 pr-4 rounded-lg border border-black text-black placeholder-transparent focus:outline-none focus:ring-1 focus:ring-black"
                  placeholder="Engine Size"
                />
                <label
                  htmlFor="engineSize"
                  className="absolute left-4 -top-3 text-sm font-lightPlus px-1 text-black bg-white peer-placeholder-shown:text-base peer-placeholder-shown:top-3 peer-focus:-top-3 peer-focus:text-xs transition-all"
                >
                  Engine Size
                </label>
              </div>
            </div>
            <div className="mt-2">
              <h1 className="font-regularPlus text-[15px] text-black">Assembly</h1>
              <div className="relative w-full mt-1" ref={assemblyRef}>
                <div
                  className="peer bg-transparent h-12 w-full pl-4 text-sm font-lightPlus pr-4 rounded-lg border border-black text-black cursor-pointer flex items-center"
                  onClick={() => setShowAssemblyOptions(!showAssemblyOptions)}
                  tabIndex={0}
                  onKeyDown={(e) =>
                    e.key === "Enter" && setShowAssemblyOptions(!showAssemblyOptions)
                  }
                >
                  {assembly || "Select Assembly Type"}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                    className="ml-auto text-gray-500"
                  >
                    <path fillRule="evenodd" d="M1.5 5.5l6 6 6-6h-12z" />
                  </svg>
                </div>
                {showAssemblyOptions && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-black shadow-lg z-10">
                    <div
                      className="p-3 hover:bg-gray-100 cursor-pointer"
                      onClick={() => {
                        setAssembly("Imported");
                        setShowAssemblyOptions(false);
                      }}
                      tabIndex={0}
                      onKeyDown={(e) =>
                        e.key === "Enter" &&
                        setAssembly("Imported") &&
                        setShowAssemblyOptions(false)
                      }
                    >
                      Imported
                    </div>
                    <div
                      className="p-3 hover:bg-gray-100 cursor-pointer"
                      onClick={() => {
                        setAssembly("Local");
                        setShowAssemblyOptions(false);
                      }}
                      tabIndex={0}
                      onKeyDown={(e) =>
                        e.key === "Enter" &&
                        setAssembly("Local") &&
                        setShowAssemblyOptions(false)
                      }
                    >
                      Local
                    </div>
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={handleManualSubmit}
              className="mt-6 w-full bg-black text-whiteText py-4  rounded-full text-sm font-regular"
              disabled={!manufacturer || !carName}
            >
              Done
            </button>
          </div>
        );

      case "variant":
        return (
          <div className={popupContainerClass}>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-sm font-regularPlus mb-2 text-black">Select Version</h3>
              <button
                onClick={handleClosePopup}
                className="text-black"
              ></button>
            </div>
            <div className="relative w-full mb-4">
              <input
                type="text"
                id="variantSearch"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="peer bg-transparent h-12 w-full pl-2 pr-4 text-sm font-lightPlus  rounded-lg border border-black text-black placeholder-transparent focus:outline-none focus:ring-1 focus:ring-black"
                placeholder="Search Variant"
              />
              <label
                htmlFor="variantSearch"
                className="absolute left-4 -top-3 text-sm font-lightPlus px-1 text-black bg-white peer-placeholder-shown:text-base peer-placeholder-shown:top-3 peer-focus:-top-3 peer-focus:text-sm transition-all"
              >
                Variant
              </label>
            </div>
            <ul className="flex-1 overflow-y-auto">
              {filteredVariants.length > 0 ? (
                filteredVariants.map((variant) => (
                  <li
                    key={variant.id}
                    className="py-1 text-medium border-black cursor-pointer"
                    onClick={() => {
                      setVariant(variant.label);
                      handleClosePopup();
                    }}
                    tabIndex={0}
                    onKeyDown={(e) =>
                      e.key === "Enter" &&
                      setVariant(variant.label) &&
                      handleClosePopup()
                    }
                  >
                    <div className="font-regularPlus text-black">
                      {variant.label}
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2 text-black">
                      <span className="inline-flex items-center justify-center px-2  text-xs font-lightPlus bg-white border border-black rounded-full">
                        {variant.transmission_type}
                      </span>
                      <span className="inline-flex items-center justify-center px-2 text-xs font-lightPlus bg-white border border-black rounded-full">
                        {variant.fuel_type}
                      </span>
                      <span className="inline-flex items-center justify-center px-2  text-xs font-lightPlus bg-white border border-black rounded-full">
                        {variant.capacity} cc
                      </span>
                    </div>
                  </li>
                ))
              ) : (
                <li className="py-4 text-center font-regular text-black">
                  No variants found for this model
                </li>
              )}
            </ul>
          </div>
        );

      case "modelRequired":
        return (
          <div className="bg-white rounded-t-2xl shadow-lg p-6 w-full max-w-lg fixed bottom-0 left-1/2 transform -translate-x-1/2 max-h-[90vh] flex flex-col items-center justify-center transition-transform duration-300">
            <div className="flex justify-between items-center w-full mb-4">
              <h3 className="text-xl font-medium text-black text-center">
                Choose Car Model First
              </h3>
              <button onClick={handleClosePopup} className="text-black">
                Close
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="mt-2 pt-2">
      <h2 className=" text-medium font-regularPlus text-black">Select Your Model</h2>

      <label className="block font-regularPlus text-sm text-black mt-4 mb-2">
        Select Year
      </label>
      <div className="relative">
        <input
          type="text"
          placeholder="Select Year"
          value={year}
          onClick={() => handleOpenPopup("year")}
          readOnly
          className="w-full py-3.5 px-4 font-lightPlus text-sm border border-black rounded-lg text-black placeholder-black pr-12 cursor-pointer"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && handleOpenPopup("year")}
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

      <button
        onClick={() => handleOpenPopup("manual")}
        className="mt-4 ml-auto px-6  flex items-center text-sm bg-black text-white p-2 rounded-full"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && handleOpenPopup("manual")}
      >
        <FaWrench className="mr-2 text-sm" /> Add Manually
      </button>

      <label className="block font-regularPlus text-sm text-black mt-4 mb-2">
        Select Model
      </label>
      <div className="relative">
        <input
          type="text"
          placeholder=" Model"
          value={model?.label || ""}
          onClick={() => handleOpenPopup("model")}
          readOnly
          className="w-full py-3 px-4  tex-sm font-lightPlus border border-black rounded-lg text-black placeholder-black pr-12 cursor-pointer"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && handleOpenPopup("model")}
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

      <label className="block text-sm mb-2 font-regularPlus text-black mt-4">
        Select Variant
      </label>
      <div className="relative">
        <input
          type="text"
          placeholder="Select Variant"
          value={variant}
          onClick={() =>
            year && model
              ? handleOpenPopup("variant")
              : handleOpenPopup("modelRequired")
          }
          readOnly
          className="w-full py-3 px-4 text-sm font-lightPlus border border-black rounded-lg text-black placeholder-black pr-12 cursor-pointer"
          tabIndex={0}
          onKeyDown={(e) =>
            e.key === "Enter" &&
            (year && model
              ? handleOpenPopup("variant")
              : handleOpenPopup("modelRequired"))
          }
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

      {activePopup && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50"
          onClick={(e) => e.target === e.currentTarget && handleClosePopup()}
          tabIndex={-1}
        >
          {renderPopupContent()}
        </div>
      )}
    </div>
  );
};

export default Model;
