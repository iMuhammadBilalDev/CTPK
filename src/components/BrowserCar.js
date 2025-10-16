import React, { useState } from "react";
import Popup from "../../src/components/Pages/Catagories";
import SearchCity from "../components/Pages/SearchCity";
import BudgetPopup from "../components/Budget"; 
import ModelPopup from "../components/Browse/Model";
import SearchBrand from "./Browse/Brand";
const data = [
  { title: "Categories" },
  { title: "Budget" },
  { title: "Brand" },
  { title: "Model" },
  { title: "City" }
];

const BrowserCar = () => {
  const [popupVisible, setPopupVisible] = useState(false);
  const [cityPopupVisible, setCityPopupVisible] = useState(false);
  const [brandPopupVisible, setBrandPopupVisible] = useState(false);

  const [budgetPopupVisible, setBudgetPopupVisible] = useState(false);
  const [modelPopupVisible, setModelPopupVisible] = useState(false); 

  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedBudget, setSelectedBudget] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedCity, setSelectedCity] = useState("");

  const [selectedTransmission, setSelectedTransmission] = useState("");
  const [selectedFuel, setSelectedFuel] = useState("");
  const [selectedCondition, setSelectedCondition] = useState("");

  const handlePopupOpen = (type) => {
    if (type === "Categories") setPopupVisible(true);
    else if (type === "City") setCityPopupVisible(true);
    else if (type === "Budget") setBudgetPopupVisible(true);
    else if (type === "Model") setModelPopupVisible(true);
    else if (type === "Brand") setBrandPopupVisible(true);

  };

  const handleClosePopup = () => setPopupVisible(false);
  const handleCloseCityPopup = () => setCityPopupVisible(false);
  const handleCloseBrand = () => setBrandPopupVisible(false);

  const handleCloseBudgetPopup = (selectedBudget) => {
    setSelectedBudget(selectedBudget);
    setBudgetPopupVisible(false);
  };
  const handleCloseModelPopup = () => setModelPopupVisible(false);

  const handleSelectCity = (cityName) => {
    setSelectedCity(cityName);
    handleCloseCityPopup();
  };
  const handleSelectBrand = (BrandName) => {
    setSelectedBrand(BrandName);
    handleCloseBrand();
  };
  const handleSelectModel = (model) => {
    setSelectedModel(model);
    handleCloseModelPopup();
  };

  const handleSelectChange = (e, type) => {
    const value = e.target.value;
    switch (type) {
      case "category":
        setSelectedCategory(value);
        break;
      case "budget":
        setSelectedBudget(value);
        break;
      case "brand":
        setSelectedBrand(value);
        break;
      case "model":
        setSelectedModel(value);
        break;
      case "city":
        setSelectedCity(value);
        break;
      case "transmission":
        setSelectedTransmission(value);
        break;
      case "fuel":
        setSelectedFuel(value);
        break;
      case "condition":
        setSelectedCondition(value);
        break;
      default:
        break;
    }
  };

  const isButtonEnabled = () => {
    return (
      selectedCategory !== "" ||
      selectedBudget !== "" ||
      selectedBrand !== "" ||
      selectedCondition !== "" ||
      selectedTransmission !== "" ||
      selectedFuel !== ""
    );
  };
 console.log("selectedCity",selectedCity);
 
  return (
    <div className="container px-2 mt-1">
      <h1 className="text-blackColor font-medium text-large mb-3">Browse Cars</h1>
      <div className="grid grid-cols-2 gap-2">
        {data.map((item, index) => (
          <div
            key={index}
            className={`bg-whiteText p-4 rounded-lg shadow-sm cursor-pointer transition-all duration-300 ${
              item.title === "City" ? "col-span-2" : ""
            }`}
            onClick={() => handlePopupOpen(item.title)}
          >
            <h3 className="text-medium font-regular text-blackColor text-center">{item.title}</h3>
          </div>
        ))}
      </div>

      {/* Popups */}
      {popupVisible && (
        <Popup
          selectedCondition={selectedCondition}
          selectedTransmission={selectedTransmission}
          selectedFuel={selectedFuel}
          handleSelectChange={handleSelectChange}
          isButtonEnabled={isButtonEnabled}
          handleClosePopup={handleClosePopup}
        />
      )}

      {cityPopupVisible && (
        <SearchCity handleSelectCity={handleSelectCity} handleClosePopup={handleCloseCityPopup} />
      )}

      {budgetPopupVisible && (
        <BudgetPopup isOpen={budgetPopupVisible} onClose={handleCloseBudgetPopup} />
      )}

      {modelPopupVisible && (
        <ModelPopup selectedModel={selectedModel} onSelectModel={handleSelectModel} onClose={handleCloseModelPopup} />
      )}
      
      {brandPopupVisible && (
  <SearchBrand handleSelectBrand={handleSelectBrand} handleClosePopup={handleCloseBrand} />
)}

    </div>
  );
};

export default BrowserCar;
