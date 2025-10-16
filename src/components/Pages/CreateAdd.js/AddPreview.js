"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Calendar, Car, Fuel, MapPin, Gauge } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { FaCogs } from "react-icons/fa"; // Import the gear icon

const AdPreview = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const navigate = useNavigate();
  const location = useLocation();
  const [currentDot, setCurrentDot] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [isHeaderVisible, setIsHeaderVisible] = useState(false);

  const {
    selectedImages,
    coverImage,
    location: adLocation,
    model,
    color,
    registeredYear,
    kmsDriven,
    features,
    price,
    description,
    condition = "NEW",
    transmission,
    fuelType,
    financingType: adType,
    startDateTime,
    endDateTime,
  } = location.state || {};

  useEffect(() => {
    const handleScroll = () => {
      setIsHeaderVisible(window.scrollY > 0);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!location.state) {
    return (
      <div className="p-4 text-red-700">
        <p>Error: No ad data available. Please go back and try again.</p>
        <button
          className="mt-2 bg-black text-white rounded py-2 px-4"
          onClick={() => navigate(-1)}
        >
          Go Back
        </button>
      </div>
    );
  }

  const locationDisplay =
    adLocation?.city && adLocation?.subarea
      ? `${adLocation.city}, ${adLocation.subarea}`
      : adLocation?.displayValue || "Location not specified";

  const modelDisplay = model?.name || model?.label || "Model not specified";
  const cleanKmsDriven = kmsDriven
    ? kmsDriven.toString().replace("KMS", "").trim()
    : "";

  const formattedPrice = price
    ? `PKR ${price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`
    : "Price not specified";
const engineSize = model?.engineSize || "1975";
  const assembly = model?.assembly || "LOCAL";
  const importYear = registeredYear || new Date().getFullYear().toString();
  const formattedMileage = cleanKmsDriven
    ? `${cleanKmsDriven} km`
    : "Not specified";
  const formatCondition = (value) => {
    const conditions = { NEW: "New", OLD: "Old" };
    return conditions[value] || value || "Not specified";
  };

  const formatTransmission = (value) => {
    const transmissions = { AUTOMATIC: "Automatic", MANUAL: "Manual" };
    return transmissions[value] || value || "Not specified";
  };

  const formatFuelType = (value) => {
    const fuelTypes = {
      PETROL: "Petrol",
      CNG: "CNG",
      DIESEL: "Diesel",
      PETROL_PLUS_CNG: "Petrol + CNG",
      HYBRID: "Hybrid",
      PLUGIN_HYBRID: "Plugin Hybrid",
      HEV: "HEV",
      PHEV: "PHEV",
      EV: "EV",
      HYDROGEN_FUEL_CELL: "Hydrogen Fuel Cell",
      E_FUEL: "E-Fuel",
      PROTON_ENGINE: "Proton Engine",
    };
    return fuelTypes[value] || value || "Not specified";
  };

  const getAuthToken = () => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      throw new Error("Please log in to continue");
    }
    return token;
  };

  const handlePublish = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      const token = getAuthToken();

      if (!adLocation?.city || !adLocation?.subarea) {
        throw new Error("Location (city and subarea) is required");
      }
      if (!model?.name && !model?.label) {
        throw new Error("Model is required");
      }
      if (!price) {
        throw new Error("Price is required");
      }
      if (!description) {
        throw new Error("Description is required");
      }
      if (!selectedImages?.length) {
        throw new Error("At least one image is required");
      }
      if (adType === "Timed Offers" && (!startDateTime || !endDateTime)) {
        throw new Error("Start and end times are required for Timed Offers");
      }

      const formData = new FormData();
      formData.append("is_captured_by_camera", "false");
      formData.append("city_name", adLocation.city);
      formData.append("subArea", adLocation.subarea);

      const modelName = model.name || model.label || "";
      const modelParts = modelName.trim().split(" ");
      const brandAuto =
        model.manufacturer || (modelParts.length > 0 ? modelParts[0] : "");
      const makeAuto =
        modelParts.length > 1 ? modelParts.slice(1).join(" ") : modelName;
      if (!brandAuto || !makeAuto) {
        throw new Error("Invalid model name format");
      }
      formData.append("brand_auto", brandAuto);
      formData.append("make_auto", makeAuto);

      formData.append("model_year", registeredYear || "");
      // Clean price to remove "PKR " and convert to number
      const cleanPrice = parseFloat(price.replace(/[^0-9.]/g, "")) || 0;
      formData.append("demand", cleanPrice);
      formData.append("currency_id", "PKR");
      formData.append("milege", kmsDriven || "");

      const validConditions = ["NEW", "OLD"];
      let normalizedCondition = condition?.toUpperCase() || "NEW";
      if (!validConditions.includes(normalizedCondition)) {
        console.warn(
          `Invalid condition "${condition}" provided; defaulting to "NEW"`
        );
        normalizedCondition = "NEW";
      }
      formData.append("condition", normalizedCondition);

      const validFuelTypes = [
        "PETROL",
        "CNG",
        "DIESEL",
        "PETROL_PLUS_CNG",
        "HYBRID",
        "PLUGIN_HYBRID",
        "HEV",
        "PHEV",
        "EV",
        "HYDROGEN_FUEL_CELL",
        "E_FUEL",
        "PROTON_ENGINE",
      ];
      let normalizedFuelType = fuelType?.toUpperCase() || "PETROL";
      if (!validFuelTypes.includes(normalizedFuelType)) {
        console.warn(
          `Invalid fuel_type "${fuelType}" provided; defaulting to "PETROL"`
        );
        normalizedFuelType = "PETROL";
      }
      formData.append("fuel_type", normalizedFuelType);

      const validTransmissions = ["AUTOMATIC", "MANUAL"];
      let normalizedTransmission = transmission?.toUpperCase() || "AUTOMATIC";
      if (!validTransmissions.includes(normalizedTransmission)) {
        console.warn(
          `Invalid transmission "${transmission}" provided; defaulting to "AUTOMATIC"`
        );
        normalizedTransmission = "AUTOMATIC";
      }
      formData.append("transmission", normalizedTransmission);

      formData.append("variant", modelName);
      formData.append("engine_size", model?.engineSize || "1975");
      formData.append("assembly", model?.assembly || "LOCAL");
      formData.append(
        "import_year",
        registeredYear || new Date().getFullYear().toString()
      );
      formData.append("registration_city", adLocation.city);
      formData.append("sold_by_us", "false");
      formData.append("color", color?.replace("#", "") || "FFFFFF");
      formData.append("is_featured", "false");
      formData.append("description", description);

      formData.append(
        "is_timed_auction",
        adType === "Timed Offers" ? "true" : "false"
      );
      formData.append(
        "is_auction",
        adType === "Untimed Offers" ? "true" : "false"
      );
      formData.append("is_listing", adType === "Listing" ? "true" : "false");

      if (features?.length > 0) {
        features.forEach((feature) => formData.append("features", feature));
      }

      if (selectedImages?.length > 0) {
        selectedImages.forEach((image, index) => {
          if (image instanceof File) {
            formData.append(
              "images",
              image,
              `image${index}.${image.name.split(".").pop()}`
            );
          }
        });
      }

      if (adType === "Timed Offers" && startDateTime && endDateTime) {
        try {
          const startDateTimeISO = new Date(
            `${startDateTime.date.toISOString().split("T")[0]}T${
              startDateTime.time.hours
            }:${startDateTime.time.minutes}:00`
          ).toISOString();
          const endDateTimeISO = new Date(
            `${endDateTime.date.toISOString().split("T")[0]}T${
              endDateTime.time.hours
            }:${endDateTime.time.minutes}:00`
          ).toISOString();
          formData.append("auction_start_date", startDateTimeISO);
          formData.append("auction_end_date", endDateTimeISO);
        } catch (dateError) {
          throw new Error("Invalid date or time format for auction");
        }
      }

      const response = await axios.post(`${apiBaseUrl}/api/ads`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 201 && response.data.status === "success") {
        navigate("/success", {
          state: { message: response.data.payload.message },
        });
      } else {
        throw new Error(response.data.message || "Failed to publish ad");
      }
    } catch (err) {
      console.error("Publish error:", err);
      let errorMessage = "Failed to publish ad";
      if (err.response) {
        if (err.response.status === 401) {
          errorMessage = "Session expired. Please log in again.";
        } else {
          errorMessage = err.response.data.message || "Server error occurred";
        }
      } else if (err.request) {
        errorMessage = "Network error. Please check your connection.";
      } else {
        errorMessage = err.message || "Failed to publish ad";
      }
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  console.log("formatCondition", formatCondition);
console.log("model data:", location.state?.model);
  return (
    <div className="flex flex-col min-h-screen bg-black text-white font-sans">
      <div
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 space-x-6 ${
          isHeaderVisible
            ? "bg-black p-4 flex items-center shadow-md opacity-100"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <button className="mr-3" onClick={handleBack}>
          <ArrowLeft className="text-whiteText" />
        </button>
        <h1 className="text-med font-medium text-whiteText">Ad Preview</h1>
      </div>

      <div className="flex-1 bg-white text-black">
        <div className="w-full relative">
          {selectedImages?.length > 0 ? (
            <img
              src={
                coverImage
                  ? URL.createObjectURL(coverImage)
                  : URL.createObjectURL(selectedImages[currentDot])
              }
              alt={modelDisplay}
              className="w-full h-64 object-cover bg-black"
            />
          ) : (
            <div className="w-full h-64 bg-gray-200 flex items-center justify-center">
              <p className="text-gray-500">No image available</p>
            </div>
          )}
          {selectedImages?.length > 1 && (
            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
              {selectedImages.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full ${
                    index === currentDot ? "bg-black" : "bg-gray-400"
                  }`}
                  onClick={() => setCurrentDot(index)}
                />
              ))}
            </div>
          )}
        </div>
        <div className="p-4">
          <h2 className="text-lg font-medium">{modelDisplay}</h2>
          <p className="text-large font-semibold">{formattedPrice}</p>
          <p className="text-xs flex items-center gap-1 mt-1 text-blackColor">
            <span className="inline-flex items-center gap-1 text-blackColor">
              <MapPin className="w-3 h-3 text-blackColor" /> {locationDisplay}
            </span>
          </p>
          <div className="flex justify-between mt-4 pb-4 mx-6 border-gray-200">
            <div className="flex flex-col items-center">
              <Calendar className="w-5 h-5 mb-1 text-blackColor" />
              <span className="text-xs text-blackColor">
                {registeredYear || "N/A"}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <Gauge className="w-5 h-5 mb-1 text-blackColor" />
              <span className="text-xs text-blackColor">
                {formattedMileage}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <Car className="w-5 h-5 mb-1 text-blackColor " />
              <span className="text-xs text-blackColor">{engineSize}</span>
            </div>
            <div className="flex flex-col items-center">
              <FaCogs className="w-5 h-5 mb-1 text-blackColor" />
              <span className="text-xs text-blackColor">
                {formatTransmission(transmission)}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <Fuel className="w-5 h-5 mb-1 text-blackColor" />
              <span className="text-xs text-blackColor">
                {formatFuelType(fuelType)}
              </span>
            </div>
          </div>
          <div className="mt-2">
            <div className="flex justify-between items-center py-3  ">
              <span className="text-sm text-gray-600">Color</span>
              {color ? (
                <div
                  className="w-6 h-6 rounded-full border border-gray-300"
                  style={{ backgroundColor: color }}
                />
              ) : (
                <span className="text-sm text-gray-500">Not specified</span>
              )}
            </div>

            <div className="flex justify-between items-center py-3 ">
              <span className="text-sm text-gray-600">Registration City</span>
              <span>{adLocation?.city || "Not specified"}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-gray-200">
              <span className="text-sm text-gray-600">Assembly</span>
              <span className="text-sm ">{assembly}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-gray-200">
              <span className="text-sm text-gray-600">Import Year</span>
              <span>{importYear}</span>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4 ">
              <button className="bg-black text-white rounded-lg py-5 px-4">
                <div className="flex flex-col items-center">
                  <p className="font-semibold text-sm">Get Inspection</p>
                  <p className="text-small mt-1 text-center mb-3">
                    Get international standard inspection for your future car by
                    us
                  </p>
                </div>
              </button>
              <button className="bg-black text-white rounded-lg py-3 px-4">
                <div className="flex flex-col items-center">
                  <p className="font-semibold text-sm">Get Financing</p>
                  <p className="text-small mt-1 text-center mb-3">
                    Get installment plans on this car from notable banks using
                    calculator
                  </p>
                </div>
              </button>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-gray-200 mt-4">
              <span className="text-sm text-gray-600">Transmission</span>
              <span className="uppercase text-sm text-blackColor">{formatTransmission(transmission)}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-gray-200">
              <span className="text-sm text-gray-600">Fuel Type</span>
              <span className="uppercase text-sm text-blackColor">{formatFuelType(fuelType)}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-gray-200">
              <span className="text-sm text-gray-600">Registration Year</span>
              <span className="uppercase text-sm text-blackColor">{registeredYear || "Not specified"}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b">
              <span className="text-sm text-gray-600">Assembly</span>
              <span className="text-sm uppercase text-blackColor">{assembly}</span>
            </div>
            <div className="flex justify-between items-center py-3 ">
              <span className="text-sm text-gray-600">Color</span>
              <span className="uppercase text-sm text-blackColor">{color || "Not specified"}</span>
            </div>

            {features?.length > 0 && (
              <div className="mt-4">
                <h3 className="font-semibold mb-3 text-blackColor">Features</h3>
                <div className="flex flex-wrap gap-2">
                  {features.map((feature, idx) => (
                    <span
                      key={idx}
                      className="py-0.5 px-2 rounded-full border border-black text-small"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 bg-white">
        <button
          className={`w-full bg-black text-white text-sm rounded-full py-3 font-medium ${
            isSubmitting ? "opacity-70" : ""
          }`}
          onClick={handlePublish}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Publishing..." : "Publish"}
        </button>
        {error && (
          <div className="fixed bottom-0 left-0 right-0 bg-blackColor text-whiteText p-4 z-50">
            <div>
              <p className="text-lg font-medium">Error During Ad Creation</p>
              <p className="text-base">{error}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdPreview;
