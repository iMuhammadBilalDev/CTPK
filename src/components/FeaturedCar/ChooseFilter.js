"use client"

import { useState, useRef, useEffect } from "react"
import { ArrowLeft } from "lucide-react"
import { DualRangeSlider } from "../FeaturedCar/dual-range-slider"
import { useNavigate, useLocation } from "react-router-dom"

export default function ChooseFilter() {
  const location = useLocation()
  const { brand } = location.state || {}

  // Color selection state
  const [selectedColor, setSelectedColor] = useState("")
  const colors = [
    { name: "White", hex: "#FFFFFF" },
    { name: "Silver", hex: "#C0C0C0" },
    { name: "Black", hex: "#000000" },
    { name: "Grey", hex: "#808080" },
    { name: "Blue", hex: "#1E90FF" },
    { name: "Green", hex: "#228B22" },
    { name: "Red", hex: "#FF0000" },
    { name: "Gold", hex: "#FFD700" },
    { name: "Beige", hex: "#F5F5DC" },
    { name: "Pink", hex: "#FFC0CB" },
    { name: "Brown", hex: "#A52A2A" },
    { name: "Yellow", hex: "#FFFF00" },
    { name: "Bronze", hex: "#CD7F32" },
    { name: "Purple", hex: "#800080" },
    { name: "Turquoise", hex: "#40E0D0" },
    { name: "Orange", hex: "#FFA500" },
    { name: "Indigo", hex: "#4B0082" },
    { name: "Magenta", hex: "#FF00FF" },
  ]

  // Year selection state
  const [year, setYear] = useState("")
  const [isYearOpen, setIsYearOpen] = useState(false)
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: currentYear - 1995 }, (_, i) => (currentYear - i).toString())

  // Range sliders for mileage and price
  const [kmsDriven, setKmsDriven] = useState([0, 10000000])
  const [priceRange, setPriceRange] = useState([0, 10000000])

  // Condition selection state
  const [condition, setCondition] = useState("Choose Condtion")
  const [isConditionOpen, setIsConditionOpen] = useState(false)

  // Transmission selection state
  const [transmission, setTransmission] = useState("Choose Transmission Type")
  const [isTransmissionOpen, setIsTransmissionOpen] = useState(false)

  // Fuel type selection state
  const [fuelType, setFuelType] = useState("Choose Fuel Type")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const fuelTypes = [
    "Petrol",
    "CNG",
    "Diesel",
    "Petrol + CNG",
    "Hybrid",
    "Plugin Hybrid",
    "HEV (Hybrid Electric Vehicle)",
    "PHEV (Plug-in Hybrid Electric Vehicle)",
    "Electric Vehicle (EV)",
    "Hydrogen Fuel Cell",
    "E-Fuel",
    "Proton Engine",
  ]

  // Refs for detecting clicks outside dropdowns
  const yearRef = useRef(null)
  const conditionRef = useRef(null)
  const transmissionRef = useRef(null)
  const modalRef = useRef(null)

  const navigate = useNavigate()

  // Handle clicks outside dropdowns to close them
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (yearRef.current && !yearRef.current.contains(event.target)) {
        setIsYearOpen(false)
      }
      if (conditionRef.current && !conditionRef.current.contains(event.target)) {
        setIsConditionOpen(false)
      }
      if (transmissionRef.current && !transmissionRef.current.contains(event.target)) {
        setIsTransmissionOpen(false)
      }
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        setIsModalOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  // Handle condition selection
  const handleConditionSelect = (option) => {
    setCondition(option)
    setIsConditionOpen(false)
  }

  // Handle transmission selection
  const handleTransmissionSelect = (option) => {
    setTransmission(option)
    setIsTransmissionOpen(false)
  }

  // Handle fuel type selection
  const handleFuelTypeClick = (type) => {
    setFuelType(type)
    setIsModalOpen(false)
  }

  // Format large numbers with commas
  const formatNumber = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")
  }

  // Handle back button click
  const handleBackClick = () => {
    navigate(-1)
  }

  // Handle Done button click to apply filters and navigate
  const handleApplyFilters = () => {
    const params = new URLSearchParams()
    params.set("page", "1")
    params.set("limit", "8")

    // Add the brand parameter if it exists and isn't one of the special categories
    if (brand && !["Featured", "Listings", "All_Live_Offers", "All_Timed_Offers"].includes(brand)) {
      params.set("brand_auto", brand)
    } else if (brand === "Featured") {
      params.set("is_featured", "true")
    } else if (brand === "Listings") {
      params.set("is_listing", "true")
    } else if (brand === "All_Live_Offers") {
      params.set("is_auction", "true")
    } else if (brand === "All_Timed_Offers") {
      params.set("is_timed_auction", "true")
    }

    // Map condition to API-compatible value ('New' -> 'NEW', 'Used' -> 'OLD')
    if (condition === "New") {
      params.set("condition", "NEW")
    } else if (condition === "Used") {
      params.set("condition", "OLD")
    }

    // Set fuel type
    if (fuelType) {
      params.set("fuel_type", fuelType.toUpperCase()) // Match API format (e.g., 'PETROL')
    }

    // Set transmission
    if (transmission) {
      params.set("transmission", transmission.toUpperCase()) // Match API format (e.g., 'MANUAL')
    }

    // Set color (remove '#' from hex)
    const selectedColorHex = colors.find((color) => color.name === selectedColor)?.hex
    if (selectedColorHex) {
      params.set("color", selectedColorHex.replace("#", ""))
    }

    // Set model year
    if (year) {
      params.set("model_year", year)
    }

    // Set mileage range
    if (kmsDriven[0] !== 0) {
      params.set("milege[gte]", kmsDriven[0])
    }
    if (kmsDriven[1] !== 10000000) {
      params.set("milege[lte]", kmsDriven[1])
    }

    // Set price range
    if (priceRange[0] !== 0) {
      params.set("demand[gte]", priceRange[0])
    }
    if (priceRange[1] !== 10000000) {
      params.set("demand[lte]", priceRange[1])
    }

    navigate(`/searchadds?${params.toString()}`, { state: { brand } })
  }

  // Get the display name for the header
  // const getHeaderTitle = () => {
  //   if (brand) {
  //     // Convert brand name to display format (e.g., "All_Live_Offers" -> "All Live Offers")
  //     return brand.replace(/_/g, " ")
  //   }
  //   return "Choose Filter"
  // }

  return (
    <div className="bg-whiteText min-h-screen">
      {/* Header - Fixed with white background */}
      <div className="flex items-center space-x-6 p-3 sticky top-0 z-10 bg-whiteText">
        <button onClick={handleBackClick} className="p-2 rounded-full transition-colors">
          <ArrowLeft className="text-blackColor" />
        </button>
        {/* <h1 className="text-blackColor text-large font-regular">{getHeaderTitle()}</h1> */}
        <h1 className="text-blackColor text-large font-regularPlus">Choose Filters</h1>
      </div>

      <div className="p-4 pb-24">
        {/* Color Selection - Always show color selection */}
        <div className="mb-2">
          <h2 className="text-[17px] font-regularPlus -mt-5 mb-1 text-blackColor">Color</h2>
          <div
            className="flex overflow-x-auto pb-4 hide-scrollbar touch-pan-x"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              WebkitOverflowScrolling: "touch",
            }}
          >
            <div className="flex gap-2 min-w-max ">
              {colors.map((color) => (
                <div
                  key={color.name}
                  className="flex flex-col  items-center w-16 relative"
                  style={{ scrollSnapAlign: "start" }}
                >
                  {selectedColor === color.name && (
                    <div className="absolute w-16 h-20  border border-blackColor rounded-md"></div>
                  )}
                  <button
                    onClick={() => setSelectedColor(color.name)}
                    className={`w-12 h-12 mt-2 rounded-full border border-black ${color.name === "Yellow" ? "border border-gray-500" : ""}`}
                    style={{ backgroundColor: color.hex }}
                    aria-label={`Select ${color.name} color`}
                  ></button>
                  <span className="mt-1 text-[11px] text-black font-lightPlus text-center">{color.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Model Year */}
        <div className="mb-8">
          <h2 className="text-sm font-regularPlus text-black mb-1">Model Year</h2>
          <div className="relative" ref={yearRef}>
            <button
              onClick={() => setIsYearOpen(!isYearOpen)}
              className="w-full py-3 px-4 border border-blackColor rounded-xl text-base flex justify-between items-center"
              aria-expanded={isYearOpen}
              aria-haspopup="listbox"
            >
              <span className="text-blackColor text-[16px] font-regular">{year || "Choose Model Year"}</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                fill="currentColor"
                viewBox="0 0 16 16"
                className={`transform transition-transform duration-200 ${!isYearOpen ? "rotate-180" : ""} text-gray-500`}
              >
                <path fillRule="evenodd" d="M1.5 10.5l6-6 6 6h-12z" />
              </svg>

            </button>

            {isYearOpen && (
              <div className="fixed inset-0 bg-blackColor bg-opacity-50 z-50 flex justify-end flex-col">
                <div className="bg-whiteText p-4" style={{ height: "90vh" }}>
                  <div className="p-4 flex items-center justify-between sticky top-0 bg-whiteText">
                    <h3 className="text-large text-blackColor font-regular">Choose Model Year</h3>
                    <button
                      onClick={() => setIsYearOpen(false)}
                      className="p-2 hover:bg-gray-100 rounded-full"
                      aria-label="Close year selection"
                    >

                    </button>
                  </div>
                  <div className="flex-1 overflow-auto">
                    {years.map((yr) => (
                      <button
                        key={yr}
                        className={`block w-full p-4 text-left hover:bg-gray-100 ${yr === year ? "bg-gray-50 font-medium" : ""
                          }`}
                        onClick={() => {
                          setYear(yr)
                          setIsYearOpen(false)
                        }}
                      >
                        {yr}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Kms Driven Range */}
        <div className="mb-2">
          <h2 className="text-[15px] font-regularPlus mb-1 -mt-6 text-blackColor">Kms Driven</h2>
          <DualRangeSlider
            min={0}
            max={10000000}
            step={10000}
            values={kmsDriven}
            onChange={setKmsDriven}
            formatValue={formatNumber}
          />
        </div>

        {/* Price Range */}
        <div className="mb-2">
          <h2 className="text-[15px] font-regularPlus -mt-2 mb-1 text-blackColor">Price Range</h2>
          <DualRangeSlider
            min={0}
            max={10000000}
            step={10000}
            values={priceRange}
            onChange={setPriceRange}
            formatValue={formatNumber}
          />
        </div>

        {/* Enter Condition */}
        <div className="mb-8">
          <h2 className="text-[15px] font-regularPlus text-blackColor  mb-1">Enter Condition</h2>
          <div className="relative" ref={conditionRef}>
            <button
              type="button" m
              onClick={() => setIsConditionOpen(!isConditionOpen)}
              className="w-full py-3 px-4 border border-blackColor rounded-xl text-base flex justify-between items-center"
              aria-expanded={isConditionOpen}
              aria-haspopup="listbox"
            >
              <span className="text-medium text-blackColor">{condition || "Choose Condition"}</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                fill="currentColor"
                viewBox="0 0 16 16"
                className={`transform transition-transform duration-200 ${!isConditionOpen ? "rotate-180" : ""} text-gray-500`}
              >
                <path fillRule="evenodd" d="M1.5 10.5l6-6 6 6h-12z" />
              </svg>
            </button>

            {isConditionOpen && (
              <div className="absolute left-0 right-0 mt-2 bg-whiteText border border-gray-300 rounded-lg shadow-lg z-10 max-h-60 overflow-auto">
                <ul role="listbox">
                  {["New", "Used"].map((option) => (
                    <li
                      key={option}
                      role="option"
                      aria-selected={condition === option}
                      className={`p-3 hover:bg-gray-100 cursor-pointer ${condition === option ? "font-regular" : ""}`}
                      onClick={() => handleConditionSelect(option)}
                    >
                      {option}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Transmission */}
        <div className="mb-2 -mt-5">
          <h2 className="text-[15px] font-regularPlus mb-1 text-blackColor">Transmission</h2>
          <div className="relative" ref={transmissionRef}>
            <button
              type="button"
              onClick={() => setIsTransmissionOpen(!isTransmissionOpen)}
              className="w-full py-3 px-4 border border-blackColor rounded-xl text-base flex justify-between items-center"
              aria-expanded={isTransmissionOpen}
              aria-haspopup="listbox"
            >
              <span className="text-medium text-blackColor">{transmission || "Choose Transmission Type"}</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                fill="currentColor"
                viewBox="0 0 16 16"
                className="text-gray-500"
                style={{ transform: "rotate(180deg)", transition: "transform 0.2s" }}
              >
                <path fillRule="evenodd" d="M1.5 10.5l6-6 6 6h-12z" />
              </svg>



            </button>

            {isTransmissionOpen && (
              <div className="absolute left-0 right-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-10 max-h-90 overflow-auto">
                <ul role="listbox">
                  {["Automatic", "Manual"].map((option) => (
                    <li
                      key={option}
                      role="option"
                      aria-selected={transmission === option}
                      className={`p-3 hover:bg-gray-100 cursor-pointer ${transmission === option ? "font-medium" : ""}`}
                      onClick={() => handleTransmissionSelect(option)}
                    >
                      {option}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Fuel Type */}
        <div className="mb-2">
          <h2 className="text-[15px] font-regularPlus text-blackColor  mb-1">Fuel Type</h2>
          <div className="relative">
            <button
              onClick={() => setIsModalOpen(true)}
              className="w-full py-3 px-4 border border-blackColor rounded-lg text-base flex justify-between items-center"
              aria-haspopup="dialog"
              aria-expanded={isModalOpen}
            >
              <span className="text-sm text-blackColor">{fuelType}</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                fill="currentColor"
                viewBox="0 0 16 16"
                className="transform rotate-180 transition-transform text-gray-500"
              >
                <path fillRule="evenodd" d="M1.5 10.5l6-6 6 6h-12z" />
              </svg>

            </button>
          </div>
        </div>
      </div>

      {/* Done Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-whiteText">
        <button
          className="w-full bg-blackColor text-whiteText px-2 py-4 rounded-full text-sm font-regular "
          onClick={handleApplyFilters}
        >
          Done
        </button>
      </div>

      {/* Fuel Type Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-blackColor bg-opacity-50 z-50 flex justify-end flex-col">
          <div className="bg-whiteText rounded-t-2xl p-6" style={{ height: "90vh" }} ref={modalRef}>
            <div className="flex items-center justify-between mb-4 sticky top-0 bg-whiteText">
              <h2 className="text-xl font-semibold">Choose Fuel Type</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
                aria-label="Close fuel type selection"
              >

              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {fuelTypes.map((type, index) => (
                <button
                  key={index}
                  onClick={() => handleFuelTypeClick(type)}
                  className={`block w-full p-3 text-left ${fuelType === type ? "font-medium" : ""}`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CSS for hiding scrollbars */}
      <style jsx>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  )
}
