import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import cities from "../../assets/jsons/cities.json";

const SearchCity = ({ handleClosePopup }) => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredCities, setFilteredCities] = useState(
    // Sort cities by rank initially
    [...cities].sort((a, b) => a.rank - b.rank)
  );
  const handleCitySelect = (cityName) => {
    navigate(`/searchadds?city_name=${encodeURIComponent(cityName)}`);
    handleClosePopup();
  };

  // Prevent background scrolling when popup or modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);
  const handleSearchChange = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    const filtered = cities.filter((city) =>
      city.name.toLowerCase().includes(query))
    // Sort filtered cities by rank
    .sort((a, b) => a.rank - b.rank);
    setFilteredCities(filtered);
  };

  useEffect(() => {
    document.body.classList.add("overflow-hidden");
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, []);

  return (
    <div
      className="fixed inset-0 bg-blackColor bg-opacity-50 flex items-end z-50"
      onClick={handleClosePopup}
    >
      <div
        className="bg-whiteText p-6  w-full h-[90vh] max-h-[90vh] flex flex-col shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-medium font-regularPlus text-blackColor ">City</h2>

        <div className="relative mt-3">
          <input
            type="search"
            id="city-search"
            value={searchQuery}
            onChange={handleSearchChange}
            className="peer bg-transparent h-12 w-full pl-4 pr-10 rounded-lg text-blackColor placeholder-transparent border border-blackColor focus:border-black focus:outline-none transition-all"
            placeholder="Search cities"
            required
          />
          <label
            htmlFor="city-search"
            className="absolute left-2 font-lightPlus text-sm -top-3  text-blackColor bg-whiteText px-1 transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-focus:-top-3 peer-focus:text-xs peer-focus:text-blackColor"
          >
            Search Cities
          </label>
        </div>

        <div className="flex-1 overflow-y-auto mt-4">
          {filteredCities.map((city) => (
            <div
              key={city.id}
              className="p-3 font-regular text sm text-blackColor cursor-pointer hover:bg-gray-200 "
              onClick={() => handleCitySelect(city.name)}
            >
              {city.name}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SearchCity;