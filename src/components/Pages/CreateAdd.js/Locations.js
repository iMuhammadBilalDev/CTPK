import { useState, useEffect } from "react";

// Fallback data in case imports fail
const fallbackCities = [
  { id: 408, name: "Islamabad", rank: 1, url_slug: "islamabad" },
  { id: 409, name: "Karachi", rank: 2, url_slug: "karachi" },
  { id: 410, name: "Lahore", rank: 3, url_slug: "lahore" },
];

const fallbackSubareas = [
  { city_id: 409, id: 1, name: "A.F.O.H.S", url_slug: "a-f-o-h-s" },
  { city_id: 409, id: 2, name: "Ahsanabad", url_slug: "ahsanabad" },
  { city_id: 409, id: 3, name: "Amir Khusro", url_slug: "amir-khusro" },
];

// Try to import the actual data
let importedCities = [];
let importedSubareas = [];

try {
  const citiesModule = require("../../../assets/jsons/cities.json");
  const subareasModule = require("../../../assets/jsons/city_areas.json");

  importedCities = citiesModule.default || citiesModule;
  importedSubareas = subareasModule.default || subareasModule;
} catch (error) {
  console.warn("Failed to import JSON data, using fallback data:", error);
  importedCities = fallbackCities;
  importedSubareas = fallbackSubareas;
}

// Use imported data or fallback, and sort cities by rank
const cities = (
  importedCities.length > 0 ? importedCities : fallbackCities
).sort((a, b) => a.rank - b.rank);
const subareas =
  importedSubareas.length > 0 ? importedSubareas : fallbackSubareas;

const SearchCity = ({
  handleSelectCity = () => {},
  handleClosePopup = () => {},
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredCities, setFilteredCities] = useState(cities);
  const [selectedCity, setSelectedCity] = useState(null);
  const [showSubAreaPopup, setShowSubAreaPopup] = useState(false);
  const [showPopup, setShowPopup] = useState(true);

  // Handle search input changes
  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    const filtered = cities.filter((city) =>
      city.name.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredCities(filtered);
  };

  // Handle city selection
  const handleCitySelect = (city) => {
    setSelectedCity(city);
    setSearchQuery(city.name);
    setShowSubAreaPopup(true);
  };

  // Handle final selection (city and subarea)
  const handleFinalSelection = (data) => {
    const combinedLocation = `${data.city} ${data.subArea}`;
    const finalData = {
      ...data,
      displayValue: combinedLocation,
    };

    setShowPopup(false);
    handleSelectCity(finalData);
  };

  if (!showPopup) return null;

  return (
    <>
      {/* City Selection Popup */}
      {!showSubAreaPopup && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-end z-50"
          onClick={handleClosePopup}
        >
          <div
            className="bg-white p-6  w-full h-[100vh] max-h-[100vh] overflow-y-auto shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-sm font-regularPlus mb-3 text-black ">
              City
            </h2>

            {/* Search Input */}
            <div className="relative mt-4">
              <input
                type="search"
                id="search"
                value={searchQuery}
                onChange={handleSearchChange}
                className="peer bg-transparent h-12 py-6 w-full pl-2 pr-10 rounded-xl text-black placeholder-transparent border border-black focus:border-black focus:outline-none transition-all"
                placeholder="Search Cities"
                required
              />
              {/* <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 text-black pointer-events-none" /> */}
              <label
                htmlFor="search"
                className="absolute left-4 -top-3 font-lightPlus text-lg text-black bg-white px-1 transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-focus:-top-3 peer-focus:text-sm peer-focus:text-black"
              >
                Search Cities
              </label>
            </div>

            {/* City Selection */}
            <div className="max-h-[100vh] overflow-y-auto mt-4">
              {filteredCities.length > 0 ? (
                filteredCities.map((city) => (
                  <div
                    key={city.id}
                    className="p-3 font-lightPlus text-[16px] cursor-pointer hover:bg-gray-200 rounded-md"
                    onClick={() => handleCitySelect(city)}
                  >
                    {city.name}
                  </div>
                ))
              ) : (
                <div className="p-2 text-black">No cities found</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sub Area Selection Popup */}
      {showSubAreaPopup && selectedCity && (
        <SearchSubArea
          city={selectedCity}
          handleSelectSubArea={(subArea) => {
            const selection = {
              city: selectedCity.name,
              subArea: subArea.name,
              cityId: selectedCity.id,
              subAreaId: subArea.id,
              url_slug: subArea.url_slug,
            };
            handleFinalSelection(selection);
          }}
          handleBack={() => setShowSubAreaPopup(false)}
          handleClosePopup={handleClosePopup}
        />
      )}
    </>
  );
};

const SearchSubArea = ({
  city,
  handleSelectSubArea = () => {},
  handleBack = () => {},
  handleClosePopup = () => {},
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredAreas, setFilteredAreas] = useState([]);

  // Initialize filtered areas based on city_id
  useEffect(() => {
    const cityAreas = subareas.filter((area) => area.city_id === city.id);
    setFilteredAreas(cityAreas);
  }, [city]);

  // Handle search input changes for subareas
  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    const cityAreas = subareas.filter(
      (area) =>
        area.city_id === city.id &&
        area.name.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredAreas(cityAreas);
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-end z-50"
      onClick={handleClosePopup}
    >
      <div
        className="bg-white p-6 w-full h-[100vh] max-h-[100vh] overflow-y-auto shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center mb-4">
          <button
            onClick={handleBack}
            className="mr-4 text-black font-semibold"
          >
          </button>
          <h2 className="text-sm -ml-3 -mb-2 mt-5 font-regularPlus text-blackColor">
            Sub Area
          </h2>
        </div>

        {/* Search Input */}
        <div className="relative mt-4">
          <input
            type="search"
            id="subarea-search"
            value={searchQuery}
            onChange={handleSearchChange}
            className="peer bg-transparent h-12 w-full pl-2 py-6 font-lightPlus pr-10 rounded-xl text-black placeholder-transparent border border-black focus:border-black focus:outline-none transition-all"
            placeholder=" Sub Area"
            required
          />
          <label
            htmlFor="subarea-search"
            className="absolute left-4 -top-3 font-lightPlus text-lg text-black bg-white px-1 transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-focus:-top-3 peer-focus:text-sm peer-focus:text-black"
          >
             Sub Area
          </label>
        </div>

        {/* Sub Area Selection */}
        <div className="max-h-[100vh] overflow-y-auto mt-4">
          {filteredAreas.length > 0 ? (
            filteredAreas.map((area) => (
              <div
                key={area.id}
                className="p-3 font-lightPlus text-[16px] cursor-pointer hover:bg-gray-200 rounded-md"
                onClick={() => handleSelectSubArea(area)}
              >
                {area.name}
              </div>
            ))
          ) : (
            <div className="p-2 text-black">No sub-areas available</div>
          )}
        </div>
      </div>
    </div>
  );
};

const Location = ({ location, setLocation }) => {
  const [showCitySearch, setShowCitySearch] = useState(false);

  const handleSelectLocation = (data) => {
    setLocation({
      city: data.city,
      subarea: data.subArea,
      cityId: data.cityId,
      subAreaId: data.subAreaId,
      displayValue: data.displayValue,
      url_slug: data.url_slug,
    });
    setShowCitySearch(false);
  };

  return (
    <div>
      <h2 className=" font-regularPlus text-sm  text-black mb-2 mt-4">Select Location</h2>
      <div className="relative font-lightPlus">
        <input
          type="text"
          value={location.displayValue || ""}
          onClick={() => setShowCitySearch(true)}
          readOnly
          className="w-full py-3.5 text-sm px-4  font-lightPlus border border-black text-black placeholder:text-black rounded-xl focus:border-black focus:outline-none cursor-pointer"
          placeholder="Your City"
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

      {showCitySearch && (
        <SearchCity
          handleSelectCity={handleSelectLocation}
          handleClosePopup={() => setShowCitySearch(false)}
        />
      )}
    </div>
  );
};

export default Location;
