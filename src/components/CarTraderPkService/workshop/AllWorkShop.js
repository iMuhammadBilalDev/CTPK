"use client" // Marks this as a Client Component in Next.js

// Importing React hooks and components
import { useCallback, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom" // For programmatic navigation
import axios from "axios" // HTTP client for API requests
import SearchAds from "../../SearchBar"; // Custom search component
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
// Base API URL
// const API_BASE_URL = "https://vps.cartraderpk.com/api";

const AllWorkshops = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  // State management
  const [workshops, setWorkshops] = useState([]) // Stores workshop data
  const [loading, setLoading] = useState(true) // Tracks loading state
  const [error, setError] = useState(null) // Stores error messages
  const navigate = useNavigate() // Navigation hook

  // Fetches workshops from API
  const fetchWorkshops = useCallback(async () => {
    setLoading(true)
    try {
      const response = await axios.get(`${apiBaseUrl}/api/workshop`, {
        params: {
          page: 1, // Pagination page
          limit: 8, // Number of items per page
        },
      })

      setWorkshops(response.data.payload.results) // Update state with fetched data
      setLoading(false)
    } catch (error) {
      setError("Error fetching workshops.") // Set error message
      setLoading(false)
      console.error("Error fetching workshops:", error.message)
    }
  }, [apiBaseUrl]);

  // Fetch workshops on component mount
  useEffect(() => {
    fetchWorkshops();
  }, [fetchWorkshops]);

  // Refresh handler
  const handleRefresh = () => {
    fetchWorkshops() // Re-fetch data
  }

  // Navigation handlers
  const handleback = () => {
    navigate(-1) // Go back to previous page
  }

  const handleNearbyWorkshopsClick = () => {
    navigate("/nearby-workshops") // Navigate to nearby workshops page
  }

  return (
    <div className="container mx-auto p-4">
      {/* Header section with back button */}
      <div className="flex items-center mb-6 space-x-8">
        <span
          className="material-symbols-outlined text-blackColor text-[24px] cursor-pointer"
          onClick={handleback}
        >
          arrow_back
        </span>
        <h2 className="text-[16px] font-semiBoldPlus ml-4 text-blackColor">All Workshops</h2>
      </div>

      {/* Search bar */}
      <div className="mb-0">
        <SearchAds />
      </div>

      {/* Nearby workshops button */}
      <div className="mb-2 -mt-3 pl-3" onClick={handleNearbyWorkshopsClick}>
        <button className="px-2  text-small  font-lightPlus border border-blackColor text-blackColor rounded-full">
          Nearby Workshops
        </button>
      </div>

      {/* Conditional rendering based on state */}
      {loading ? (
        // Loading state
        <div className="flex justify-center items-center h-40">
          <span className="material-symbols-outlined animate-spin text-blackColor text-[32px]">
            circle
          </span>        </div>
      ) : error ? (
        // Error state
        <div className="flex justify-center items-center h-40 text-red-500">
          <p>{error}</p>
        </div>
      ) : workshops.length > 0 ? (
        // Success state - workshops grid
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {workshops.map((workshop, index) => (
            <div key={index} className="border rounded-lg p-4 shadow-md">
              {/* Workshop logo */}
              <img
                src={workshop.logo_img_url?.img_path ? workshop.logo_img_url.img_path : "default_logo.jpg"}
                alt={workshop.workshop_name}
                className="w-16 h-16 object-contain mb-4"
              />

              {/* Workshop details */}
              <h3 className="font-medium">{workshop.workshop_name}</h3>
              <p className="text-sm">Rating: {workshop.average_rating || "0"}</p>

              {/* Google Maps link */}
              <a
                href={workshop.google_map_address_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 text-sm"
              >
                View on Google Maps
              </a>

              {/* Workshop background image */}
              {workshop.background_images && workshop.background_images.length > 0 && (
                <div className="mt-4">
                  <img
                    src={
                      workshop.background_images[0].img_path
                        ? workshop.background_images[0].img_path
                        : "default_background.jpg"
                    }
                    alt="Background"
                    className="w-full h-32 object-cover rounded-lg"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        // Empty state
        <div className="flex flex-col justify-center items-center h-30 text-center">
          <p className="font-semiBoldPlus text-[16px] text-sm mb-2 text-blackColor">Nothing Here!</p>
          <p className="text-blackColor mb-4 font-lightPlus text-sm">There are no workshops available right now</p>

          {/* Refresh button */}
          <button
            onClick={handleRefresh}
            className="px-6 py-3 bg-[#f7f2fa] text-[#6952a5] rounded-full flex items-center border justify-center gap-2 shadow-md hover:bg-purple-200 transition-colors"
          >
            <RefreshOutlinedIcon size={14} className="text-[#6952a5]" />
            <span className="text-sm font-lightPlus text-[#6952a5] ">Refresh</span>
          </button>
        </div>
      )}
    </div>
  )
}

export default AllWorkshops