"use client";

// Import necessary hooks and components
import { useState, useEffect, useCallback } from "react";
import { ArrowLeft, Check } from "lucide-react";
import CarPictures from "./CarPicture";
import Location from "./Locations";
import Model from "./Model";
import Color from "./Color";
import RegisteredIn from "./RegistredIn";
import KmsDriven from "./KMsDriven";
import Features from "./Features";
import Price from "./Price";
import Description from "./Description";
import Finalisation from "./Finalisation";
import { useNavigate } from "react-router-dom";

// Main component for creating a car ad
const CreateAd = () => {
  // Define the sequence of tabs for the ad creation process
  const tabs = [
    "Car Pictures",
    "Location",
    "Model",
    "Color",
    "Registered In",
    "Kms Driven",
    "Features",
    "Price",
    "Description",
    "Finalisation",
  ];

  // State management for form inputs and UI control
  const [selectedImages, setSelectedImages] = useState([]); // Stores uploaded images
  const [coverImage, setCoverImage] = useState(null); // Stores the selected cover image
  const [currentTab, setCurrentTab] = useState(0); // Tracks the current tab index
  const [completedTabs, setCompletedTabs] = useState(
    Array(tabs.length).fill(false)
  ); // Tracks completed tabs
  const [location, setLocation] = useState({ city: "", subarea: "" }); // Stores location details
  const [model, setModel] = useState(""); // Stores car model
  const [color, setColor] = useState(""); // Stores car color
  const [registeredYear, setRegisteredYear] = useState(""); // Stores registration year
  const [registrationCity, setRegistrationCity] = useState(""); // Stores registration city
  const [kmsDriven, setKmsDriven] = useState(""); // Stores kilometers driven
  const [condition, setCondition] = useState("NEW"); // Stores car condition
  const [transmission, setTransmission] = useState("AUTOMATIC"); // Stores transmission type
  const [fuelType, setFuelType] = useState("PETROL"); // Stores fuel type
  const [features, setFeatures] = useState([]); // Stores selected car features
  const [price, setPrice] = useState(""); // Stores car price
  const [description, setDescription] = useState(""); // Stores ad description
  const [showLeaveDraftModal, setShowLeaveDraftModal] = useState(false); // Controls leave draft modal visibility
  const [showError, setShowError] = useState(false); // Controls error message visibility

  const navigate = useNavigate(); // Hook for navigation

  // Function to check if a tab is completed based on its required fields
  const isTabCompleted = (tabIndex) => {
    switch (tabIndex) {
      case 0:
        return selectedImages.length > 0; // Requires at least one image
      case 1:
        return location.city && location.subarea; // Requires city and subarea
      case 2:
        return model !== ""; // Requires model
      case 3:
        return color !== ""; // Requires color
      case 4:
        return registeredYear !== ""; // Requires registration year
      case 5:
        return kmsDriven !== ""; // Requires kilometers driven
      case 6:
        return features.length > 0; // Requires at least one feature
      case 7:
        return price !== ""; // Requires price
      case 8:
        return description !== "" && condition && transmission && fuelType; // Requires description and other details
      default:
        return false;
    }
  };

  // Effect to auto-hide error message after 5 seconds
  useEffect(() => {
    if (showError) {
      const timer = setTimeout(() => setShowError(false), 5000);
      return () => clearTimeout(timer); // Cleanup timer on unmount
    }
  }, [showError]);

  // Function to check if any data has been entered by the user
  const hasUserEnteredData = useCallback(() => {
    return (
      selectedImages.length > 0 ||
      location.city !== "" ||
      location.subarea !== "" ||
      model !== "" ||
      color !== "" ||
      registeredYear !== "" ||
      kmsDriven !== "" ||
      features.length > 0 ||
      price !== "" ||
      description !== "" ||
      condition !== "" ||
      transmission !== "" ||
      fuelType !== ""
    );
  }, [
    selectedImages,
    location,
    model,
    color,
    registeredYear,
    kmsDriven,
    features,
    price,
    description,
    condition,
    transmission,
    fuelType,
    
  ]);

  // Function to handle back button press (browser or UI)
  const handleBackButtonPress = useCallback(() => {
    if (currentTab === 0 && hasUserEnteredData()) {
      setShowLeaveDraftModal(true); // Show modal if data exists on first tab
      return true;
    }
    if (currentTab > 0) {
      setCurrentTab(currentTab - 1); // Move to previous tab
      return true;
    }
    navigate("/"); // Navigate to home if on first tab
    return true;
  }, [currentTab, navigate, hasUserEnteredData]);

  // Effect to handle browser back button
  useEffect(() => {
    window.handleBackButtonPress = handleBackButtonPress;
    return () => {
      window.handleBackButtonPress = undefined; // Cleanup on unmount
    };
  }, [handleBackButtonPress]);

  // Function to handle image uploads (new or replacement)
  const handleImageUpload = (event, replaceIndex = null) => {
    if (event.target.files && event.target.files.length > 0) {
      const files = Array.from(event.target.files);
      if (replaceIndex !== null) {
        setSelectedImages((prev) => {
          const newImages = [...prev];
          newImages.splice(replaceIndex, 0, files[0]); // Replace image at index
          return newImages;
        });
      } else {
        setSelectedImages((prev) => [...prev, ...files]); // Add new images
      }
    }
  };

  // Function to remove an image from the selected images
  const removeImage = (index) => {
    setSelectedImages((prev) => {
      const newImages = [...prev];
      newImages.splice(index, 1); // Remove image at index
      return newImages;
    });

    if (coverImage === selectedImages[index]) {
      setCoverImage(null); // Clear cover image if it was removed
    }
  };

  // Function to set the cover image
  const handleSetCoverImage = (image) => {
    setCoverImage(image);
  };

  // Function to handle "Continue" button click
  const handleContinue = () => {
    if (isContinueDisabled()) {
      setShowError(true); // Show error if tab is incomplete
      return;
    }

    setCompletedTabs((prev) => {
      const newCompletedTabs = [...prev];
      newCompletedTabs[currentTab] = true; // Mark current tab as completed
      return newCompletedTabs;
    });

    if (currentTab < tabs.length - 1) {
      setCurrentTab(currentTab + 1); // Move to next tab
    }
  };

  // Function to toggle car features
  const handleFeatureChange = (feature) => {
    if (features.includes(feature)) {
      setFeatures(features.filter((f) => f !== feature)); // Remove feature
    } else {
      setFeatures([...features, feature]); // Add feature
    }
  };

  // Function to handle leaving without saving
  const handleLeave = () => {
    setShowLeaveDraftModal(false);
    navigate("/"); // Navigate to home
  };

  // Function to save ad as a draft
  const handleDraftAd = () => {
    try {
      const draftData = {
        selectedImages: selectedImages.map((img) => URL.createObjectURL(img)),
        coverImage: coverImage ? URL.createObjectURL(coverImage) : null,
        location,
        model,
        color,
        registeredYear,
        registrationCity,
        kmsDriven,
        features,
        price,
        description,
        condition,
        transmission,
        fuelType,
        timestamp: new Date().toISOString(),
      };
      localStorage.setItem("carAdDraft", JSON.stringify(draftData)); // Save to localStorage
    } catch (error) {
      console.error("Error saving draft:", error);
      setShowError(true); // Show error on failure
    }
    setShowLeaveDraftModal(false);
    navigate("/"); // Navigate to home
  };

  // Function to check if "Continue" button should be disabled
  const isContinueDisabled = () => !isTabCompleted(currentTab);

  // Function to handle final ad submission
  const handleFinalSubmit = (submissionData) => {
    try {
      const adData = {
        selectedImages: selectedImages.map((img) => URL.createObjectURL(img)),
        coverImage: coverImage ? URL.createObjectURL(coverImage) : null,
        location,
        model,
        color,
        registeredYear,
        registrationCity,
        kmsDriven,
        features,
        price,
        description,
        condition,
        transmission,
        fuelType,
        ...submissionData, // Include additional data from Finalisation component
      };

      console.log("Ad Data:", adData); // Log final ad data (replace with actual submission logic)
    } catch (err) {
      setShowError(true); // Show error on failure
    }
  };

  // Function to render the content of the current tab
  const renderTabContent = () => {
    switch (currentTab) {
      case 0:
        return (
          <CarPictures
            selectedImages={selectedImages}
            handleImageUpload={handleImageUpload}
            removeImage={removeImage}
            setCoverImage={handleSetCoverImage}
          />
        );
      case 1:
        return <Location location={location} setLocation={setLocation} />;
      case 2:
        return <Model model={model} setModel={setModel} />;
      case 3:
        return <Color color={color} setColor={setColor} />;
      case 4:
        return (
          <RegisteredIn
            registeredYear={registeredYear}
            setRegisteredYear={setRegisteredYear}
            registrationCity={registrationCity}
            setRegistrationCity={setRegistrationCity}
          />
        );
      case 5:
        return <KmsDriven kmsDriven={kmsDriven} setKmsDriven={setKmsDriven} />;
      case 6:
        return (
          <Features
            features={features}
            handleFeatureChange={handleFeatureChange}
          />
        );
      case 7:
        return <Price price={price} setPrice={setPrice} />;
      case 8:
        return (
          <Description
            description={description}
            setDescription={setDescription}
            condition={condition}
            setCondition={(value) => setCondition(value.toUpperCase())}
            transmission={transmission}
            setTransmission={(value) => setTransmission(value.toUpperCase())}
            fuelType={fuelType}
            setFuelType={(value) => setFuelType(value.toUpperCase())}
          />
        );
      case 9:
        return (
          <Finalisation
            selectedImages={selectedImages}
            coverImage={coverImage}
            location={location}
            model={model}
            color={color}
            registeredYear={registeredYear}
            kmsDriven={kmsDriven}
            features={features}
            price={price}
            description={description}
            condition={condition}
            transmission={transmission}
            fuelType={fuelType}
            onSubmit={handleFinalSubmit}
          />
        );
      default:
        return null;
    }
  };

  // JSX for rendering the UI
  return (
    <div className="min-h-screen bg-whiteText text-fontColor p-4  mx-auto">
      {/* Header with back button and title */}
      <div className="flex top-0 items-center space-x-8 mb-4">
        <ArrowLeft
          className="cursor-pointer text-blackColor"
          onClick={handleBackButtonPress}
        />
        <h1 className="text-large font-regularPlus text-blackColor">
          Create your Ad
        </h1>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-3  text-xs overflow-x-auto whitespace-nowrap scrollbar-hide snap-x snap-mandatory px-1 border-b pb-2">
        {tabs.map((tab, index) => {
          const isCompleted = completedTabs[index];
          const isActive = index === currentTab;

          return (
            <button
              key={index}
              onClick={() => setCurrentTab(index)}
              className={`px-3 font-lightPlus py-1 border text-small rounded-full flex-shrink-0 flex items-center justify-center gap-1 ${
                isCompleted
                  ? "bg-blackColor text-whiteText border-blackColor font-semibold"
                  : isActive
                  ? "border-blackColor text-blackColor font-semibold"
                  : "border-black text-black"
              }`}
            >
              {tab}
              {isCompleted && <Check className="w-6 h-4 ml-1" />}
            </button>
          );
        })}
      </div>

      {/* Render current tab content */}
      {renderTabContent()}

      {/* Continue button (hidden on final tab) */}
      {currentTab < tabs.length - 1 && (
        <div className="fixed bottom-0 left-0 right-0 px-4 z-10">
          {" "}
          {/* Changed z-50 to z-10 */}
          <button
            className={`w-full py-4 rounded-full text-whiteText text-sm font-regular ${
              isContinueDisabled()
                ? "bg-gray-200 cursor-not-allowed"
                : "bg-blackColor"
            }`}
            disabled={isContinueDisabled()}
            onClick={handleContinue}
          >
            Continue
          </button>
        </div>
      )}

      {/* Leave draft modal */}
      {showLeaveDraftModal && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-10"
            onClick={() => setShowLeaveDraftModal(false)}
          ></div>
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="bg-whiteText rounded-3xl p-6 w-[85%] max-w-md">
              <h2 className="text-2xl font-regularPlus px-2 text-blackColor mb-2">
                Are you sure you want to quit?
              </h2>
              <p className="text-blackColor mb-6 mt-5 font-lightPlus text-sm px-4">
                You can draft your current Ad and continue where you left off.
              </p>
              <div className="flex justify-end gap-6">
                <button
                  onClick={handleLeave}
                  className="text-sm font-lightPlus  text-blackColor"
                >
                  Leave
                </button>
                <button
                  onClick={handleDraftAd}
                  className="py-2.5 px-6 bg-[#f3f1f8] text-sm font-regularPlus border border-gray-300 rounded-full text-blackColor font-medium"
                >
                  Draft Ad
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Error message popup */}
      {showError && (
        <div className="fixed bottom-0 left-0 right-0 bg-blackColor text-whiteText p-4 z-50">
          <div>
            <p className="text-lg font-medium">Error During Ad Creation</p>
            <p className="text-base">Make Sure You Have Filled Every Field</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateAd;
