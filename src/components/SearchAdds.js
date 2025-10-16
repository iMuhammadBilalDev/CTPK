import { useState, useEffect, useCallback } from "react";
import { FaSearch } from "react-icons/fa";
import { ArrowLeft, Loader2, MapPin } from 'lucide-react';
import { useNavigate, useLocation } from "react-router-dom";
import BudgetPopup from "./Budget";
import ModelPopup from "./Browse/Model";
import SearchCity from "./Pages/SearchCity";

const SearchAds = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  // State management
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [noResults, setNoResults] = useState(false);
  const [activeFilters, setActiveFilters] = useState({});
  const [showBudgetPopup, setShowBudgetPopup] = useState(false);
  const [showModelPopup, setShowModelPopup] = useState(false);
  const [showCityPopup, setShowCityPopup] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Router hooks
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get brand name from location state or URL params
  const brandFromState = location.state?.brand;
  const brandFromParams = new URLSearchParams(location.search).get("brand_auto");
  const isAuction = new URLSearchParams(location.search).get("is_auction") === "true";
  const isTimedAuction = new URLSearchParams(location.search).get("is_timed_auction") === "true";
  const isFeatured = new URLSearchParams(location.search).get("is_featured") === "true";
  const isListing = new URLSearchParams(location.search).get("is_listing") === "true";

  // Determine the header title based on filters
  const getHeaderTitle = () => {
    if (brandFromState) {
      return brandFromState.replace(/_/g, " ");
    } else if (isAuction) {
      return "All Live Offers";
    } else if (isTimedAuction) {
      return "All Timed Offers";
    } else if (isFeatured) {
      return "Featured";
    } else if (isListing) {
      return "Listings";
    } else if (brandFromParams) {
      return brandFromParams;
    }
    return "Search Ads";
  };

  // Handle filter click to navigate to choosefilter
  const handleFilterClick = () => {
    navigate("/choosefilter", { state: { brand: brandFromState || brandFromParams } });
  };

  /**
   * Fetches ads from API based on current filters
   * @param {Object} filters - Current filter parameters
   */
  const fetchResults = useCallback(async (filters = {}) => {
    setLoading(true);
    setNoResults(false);
    setResults([]);

    try {
      const params = new URLSearchParams();

      // Add all active filters to the API request
      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          if (key === "demand_gte") {
            params.append("demand[gte]", value);
          } else if (key === "demand_lte") {
            params.append("demand[lte]", value);
          } else {
            params.append(key, value);
          }
        }
      });

      // Set pagination parameters to match provided URL
      params.append("page", "1");
      params.append("limit", "8");

      // Make API request
      const response = await fetch(`${apiBaseUrl}/api/ads?${params.toString()}`);
      const data = await response.json();

      // Process results
      let fetchedResults = data.payload?.results || [];

      // Client-side filtering for city if necessary
      if (filters.city_name) {
        fetchedResults = fetchedResults.filter((ad) =>
          ad.location?.toLowerCase().includes(filters.city_name.toLowerCase())
        );
      }

      // Update state with results
      setResults(fetchedResults);
      setNoResults(fetchedResults.length === 0);
    } catch (error) {
      console.error("Error fetching search results:", error);
      setResults([]);
      setNoResults(true);
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl]);

  /**
   * Effect hook to parse URL parameters and fetch results when they change
   */
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);

    // Extract all filter parameters from URL
    const filters = {
      condition: searchParams.get("condition"),
      transmission: searchParams.get("transmission"),
      fuel_type: searchParams.get("fuel_type"),
      q: searchParams.get("q"),
      brand_auto: searchParams.get("brand_auto"),
      demand_gte: searchParams.get("demand[gte]"),
      demand_lte: searchParams.get("demand[lte]"),
      model_year: searchParams.get("model_year"),
      city_name: searchParams.get("city_name"),
      is_auction: searchParams.get("is_auction"),
      is_timed_auction: searchParams.get("is_timed_auction"),
      is_featured: searchParams.get("is_featured"),
      is_listing: searchParams.get("is_listing"),
    };

    // Update active filters state
    setActiveFilters({
      ...filters,
      brand: searchParams.get("brand_auto"),
    });

    // Update search query if exists
    if (searchParams.get("q")) {
      setSearchQuery(searchParams.get("q"));
    }

    // Fetch results with current filters
    fetchResults(filters);
  }, [location.search, fetchResults]);

  /**
   * Handles text search submission
   */
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    navigate(`/searchadds?q=${encodeURIComponent(searchQuery)}`);
  };

  /**
   * Handles city selection from popup
   * @param {String} cityName - The selected city name
   */
  const handleCitySelect = (cityName) => {
    const newParams = new URLSearchParams(location.search);
    newParams.set("city_name", cityName);
    navigate(`/searchadds?${newParams.toString()}`);
    setShowCityPopup(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleback = () => {
    navigate(-1);
  };

  console.log("activeFilters", activeFilters);

  return (
    <div className="max-w-md mx-auto">
      {/* Budget Filter Popup */}
      {showBudgetPopup && (
        <BudgetPopup
          isOpen={showBudgetPopup}
          onClose={() => setShowBudgetPopup(false)}
        />
      )}

      {/* Model Year Filter Popup */}
      {showModelPopup && (
        <ModelPopup onClose={() => setShowModelPopup(false)} />
      )}

      {/* City Filter Popup */}
      {showCityPopup && (
        <SearchCity
          handleSelectCity={handleCitySelect}
          onClose={() => setShowCityPopup(false)}
        />
      )}

      {/* Header with back button */}
      <div
        className={`flex items-center justify-between mb-4 gap-4 px-4 py-3 sticky top-0 left-0 right-0 w-full z-50 transition-colors duration-300 ${
          isScrolled ? "bg-[#f3f1f8]" : "bg-white"
        }`}
      >
        <div className="flex items-center gap-8">
          <ArrowLeft className="text-blackColor" onClick={handleback} />
          <h1 className="text-large text-blackColor font-regularPlus">
            {getHeaderTitle()}
          </h1>
        </div>
      </div>

      {/* Search Bar with Filter Icon */}
     <div className="sticky top-[50px] left-0 right-0 w-full bg-whiteText z-20 px-4 py-2 ">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="search"
              id="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="peer bg-transparent h-12 w-full pl-4 pr-10 font-lightPlus rounded-lg text-blackColor placeholder-transparent ring-1 ring-blackColor border-[0.5px] focus:ring-2 focus:ring-black focus:outline-none transition-all"
              placeholder="Search cars by name or model"
            />
            <label
              htmlFor="search"
              className="absolute left-4 -top-3 font-lightPlus text-lg text-blackColor bg-whiteText px-1 transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-blackColor peer-placeholder-shown:text-base peer-focus:-top-3 peer-focus:text-sm peer-focus:text-blackColor"
            >
              Search
            </label>
            <FaSearch
              className="absolute right-4 top-1/2 font-lightPlus text-sm transform -translate-y-1/2 text-blackColor cursor-pointer"
              onClick={handleSearch}
            />
          </div>
          <div className="flex flex-col gap-1 pr-0 text-xs font-regular cursor-pointer" onClick={handleFilterClick}>
            <div className="w-5 h-[2px] bg-[#49454f]"></div>
            <div className="w-3 h-[2px] bg-[#49454f]"></div>
            <div className="w-1.5 h-[2px] bg-[#49454f]"></div>
          </div>
        </div>
      </div>

      {/* Results Section */}
      <div className="mt-[2rem]">
        {/* Loading State */}
        {loading ? (
          <div className="flex justify-center mt-10">
            <Loader2 className="h-10 w-10 animate-spin text-blackColor" />
          </div>
        ) : /* No Results State */ noResults ? (
          <div className="text-center -mt-6">
            <p className="text-blackColor font-regularPlus text-large text-start ml-4">
              Searching Result 
            </p>
            <p className="text-blackColor text-[13px] font-lightPlus text-center mt-2">
              No Ads Found
            </p>
          </div>
        ) : /* Empty State */ results.length === 0 ? (
          <p className="text-gray-400 text-sm">
            Start typing to search for cars or apply filters
          </p>
        ) : (
          /* Results List */
          <div className="space-y-3 px-4">
            {results.map((ad, index) => (
              <div
                key={index}
                className="flex bg-whiteText rounded-lg shadow-md transition border border-gray-200"
                onClick={() => navigate(`/cardetails/${ad.slug_url}`)}
              >
                {/* Ad Image */}
                <div className="w-[40%]">
                  <img
                    src={
                      ad.images
                        ? `https://vps.cartraderpk.com${ad.images}`
                        : "https://via.placeholder.com/150"
                    }
                    alt={ad.label}
                    className="w-full h-full object-cover aspect-video rounded-tl-lg rounded-bl-lg"
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/150";
                    }}
                  />
                </div>
                {/* Ad Details */}
                <div className="w-[60%] pt-3">
                  <div>
                    {/* Ad Title and Price */}
                    <div className="flex items-center justify-between">
                      <h3 className="text-black font-lightPlus text-sm ml-2 truncate max-w-[200px]">
                        {ad.label || "No Title"}
                      </h3>
                      {/* Save Icon */}
                      <svg
                        className="h-6 w-6 text-blackColor flex-shrink-0 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M5 5v14l7-7 7 7V5a2 2 0 00-2-2H7a2 2 0 00-2 2z"
                        />
                      </svg>
                    </div>

                    <p className="text-blackColor text-sm ml-2 font-regularPlus mt-1">
                      PKR {ad.demand?.toLocaleString() || "N/A"}
                    </p>
                  </div>

                  {/* Ad Metadata */}
                  <div>
                    <p className="text-blackColor flex flex-row-3 ml-2 text-small font-regular mt-1 flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-blackColor" />
                      {ad.location || "Location not specified"}
                    </p>

                    <div className="flex flex-wrap gap-1 mt-2 mb-8">
                      {ad.model_year && (
                        <span className="text-small border border-gray-300 px-2 ml-2 text-center rounded-full text-gray-700">
                          {ad.model_year}
                        </span>
                      )}
                      {ad.milege && (
                        <span className="text-small border border-gray-300 px-2 rounded-full text-gray-700">
                          {ad.milege} KM
                        </span>
                      )}
                      {ad.fuel_type && (
                        <span className="text-small border border-gray-300 px-2  rounded-full text-gray-700">
                          {ad.fuel_type}
                        </span>
                      )}
                      {/* {ad.transmission && (
                        <span className="text-small border border-gray-300 px-2 mb-4 ml-2  rounded-full text-gray-700">
                          {ad.transmission}
                        </span>
                      )} */}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchAds;