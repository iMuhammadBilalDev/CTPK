"use client" // Indicates this is a Client Component in Next.js

// Importing necessary React hooks and components
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom" // For programmatic navigation
import axios from "axios" // HTTP client for making API requests
import SearchAds from "../../SearchBar"; // Custom search bar component

// Base URL for API endpoints
const API_BASE_URL = "https://vps.cartraderpk.com/api";

// Main component definition
const AllWorkshopServices = () => {
  // State for storing services data
  const [services, setServices] = useState([])
  // State for loading status
  const [loading, setLoading] = useState(true)
  // State for error handling
  const [error, setError] = useState(null)
  // Navigation hook
  const navigate = useNavigate()

  // Function to fetch services from API
  const fetchServices = async () => {
    setLoading(true) // Set loading to true when starting the fetch
    try {
      // Make GET request to workshopservices endpoint with pagination params
      const response = await axios.get(`${API_BASE_URL}/workshopservices`, {
        params: {
          page: 1,
          limit: 10,
        },
      })

      // Update services state with response data
      setServices(response.data.payload.results)
      setLoading(false) // Set loading to false after successful fetch
    } catch (error) {
      // Handle errors
      setError("Error fetching services.")
      setLoading(false)
      console.error("Error fetching services:", error.message)
    }
  }

  // useEffect to fetch services when component mounts
  useEffect(() => {
    fetchServices()
  }, []) // Empty dependency array means this runs only once on mount

  // Function to handle back navigation
  const handleBack = () => {
    navigate(-1) // Go back to previous page
  }

  // Component rendering
  return (
    <div className="container mx-auto p-4">
      {/* Header section with back button */}
      <div className="flex items-center space-x-8 mb-6">
        <span
          className="material-symbols-outlined text-blackColor text-[24px] cursor-pointer"
          onClick={handleBack}
        >
          arrow_back
        </span>
        <h2 className="text-[16px] font-semiBoldPlus ml-4 text-blackColor">All Services</h2>
      </div>

      {/* Search bar section */}
      <div className="mb-4 -mt-4">
        <SearchAds />
      </div>

      {/* Conditional rendering based on state */}
      {loading ? (
        // Show loading spinner when data is being fetched
        <div className="flex justify-center items-center">
          <span className="material-symbols-outlined animate-spin text-blackColor text-[32px]">
            circle
          </span>
        </div>

      ) : error ? (
        // Show error message if there's an error
        <div className="flex justify-center items-center h-40 text-red-500">
          <p>{error}</p>
        </div>
      ) : services.length > 0 ? (
        // Show services grid if data is available
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {services.map((service, index) => (
            // Individual service card
            <div key={index} className="border rounded-lg p-4 shadow-md">
              <h3 className="font-medium mb-2">{service.service_name || "Service Name"}</h3>
              <p className="text-sm mb-1">Category: {service.category || "N/A"}</p>
              <p className="text-sm mb-1">Price: {service.price ? `$${service.price}` : "Contact for pricing"}</p>
              <p className="text-sm">Duration: {service.duration || "N/A"}</p>

              {/* Service image if available */}
              {service.image_url && (
                <img
                  src={service.image_url.img_path || "default-service.jpg"}
                  alt={service.service_name}
                  className="w-full h-32 object-cover mt-4 rounded-lg"
                />
              )}
            </div>
          ))}
        </div>
      ) : (
        // Show empty state if no services found
        <div className="flex flex-col justify-center items-center h-80 text-center">
          <p className=" mt-72 text-sm font-lightPlus text-blackColor">no services found</p>
        </div>
      )}
    </div>
  )
}

export default AllWorkshopServices
