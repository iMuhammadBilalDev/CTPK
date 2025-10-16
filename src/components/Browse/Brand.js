import React, { useState } from "react";
import brands from "../../assets/jsons/car_manufacturers.json";
import { useNavigate } from "react-router";

const SearchBrand = ({ handleSelectBrand, handleClosePopup }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredBrands, setFilteredBrands] = useState(
    // Sort brands by position initially
    [...brands].sort((a, b) => a.position - b.position)
  ); 
   const navigate = useNavigate();

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    const filtered = brands.filter((brand) =>
      brand.name.toLowerCase().includes(query.toLowerCase())
    )
     // Sort filtered brands by position
     .sort((a, b) => a.position - b.position);

    setFilteredBrands(filtered);
  };

  const handleBrandSelect = (brandName) => {
    navigate(`/searchadds?brand=${encodeURIComponent(brandName)}`);
    handleClosePopup();
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-end z-50"
      onClick={handleClosePopup}
    >
      <div 
        className="bg-whiteText p-6 rounded-t-lg w-full h-[90vh] max-h-[90vh] overflow-y-auto shadow-lg"
        onClick={(e) => e.stopPropagation()} 
      >
        <h2 className="text-[15px] font-regularPlus mb-4 text-blackColor">Manufacturer</h2>

        <div className="relative mt-4">
          <input
            type="search"
            id="search"
            value={searchQuery}
            onChange={handleSearchChange}
            className="peer bg-transparent h-12 w-full  pl-4 pr-10 rounded-lg text-blackColor placeholder-transparent border border-blackColor focus:border-blackColor focus:outline-none transition-all"
            placeholder="Search Manufacturer"
            required
          />
          <label
            htmlFor="search"
            className="absolute left-2 -top-3 text-sm font-lightPlus text-blackColor bg-whiteText px-1 transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-focus:-top-3 peer-focus:text-xs peer-focus:text-blackColor"
          >
            Search Manufacturer
          </label>
        </div>

        <div className="max-h-[65vh]w-full overflow-y-auto mt-5">
          {filteredBrands.map((brand) => (
            <div
              key={brand.id}
              className="p-3 text-[16px] font-lightPlus text-blackColor cursor-pointer  rounded-md"
              onClick={() => handleBrandSelect(brand.name)}
            >
              {brand.name}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SearchBrand;
