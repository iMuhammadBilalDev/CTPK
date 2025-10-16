// Import necessary React hooks and components
import { useEffect, useState } from "react"
import { ArrowLeft, Loader2 } from "lucide-react" // Icons for UI
import { useNavigate } from "react-router-dom" // For navigation
import axios from "axios" // For API requests


// Base URL for API endpoints
// const API_BASE_URL = "https://vps.cartraderpk.com/api";

const NearbyWorkshops = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  // State management
  const [workshops, setWorkshops] = useState([]) // Stores nearby workshops data
  const [loading, setLoading] = useState(true) // Tracks loading state
  const [error, setError] = useState(null) // Stores error messages
  const navigate = useNavigate() // Navigation hook

  // Effect hook to fetch nearby workshops on component mount
  useEffect(() => {
    const fetchNearbyWorkshops = async () => {
      setLoading(true)
      try {
        // For demo purposes, using fixed coordinates of Lahore, Pakistan
        // In a real app, you would get these from the browser's Geolocation API
        const longitude = 74.2707394
        const latitude = 31.4968229

        // Make API request to get nearby workshops
        const response = await axios.get(`${apiBaseUrl}/api/workshop`, {
          params: {
            page: 1,       // First page of results
            limit: 4,      // Limit to 4 workshops
            longitude,     // Current longitude
            latitude,     // Current latitude
          },
        })

        // Update state with fetched workshops
        setWorkshops(response.data.payload.results)
        setLoading(false)
      } catch (error) {
        // Handle errors
        setError("Error fetching nearby workshops.")
        setLoading(false)
        console.error("Error fetching nearby workshops:", error.message)
      }
    }

    fetchNearbyWorkshops()
  }, [apiBaseUrl]) // Empty dependency array means this runs only once on mount

  // Navigation handler to go back
  const handleback = () => {
    navigate(-1)
  }

  return (
    <div className="container mx-auto p-4">
      {/* Header section with back button */}
      <div className="flex items-center mb-6">
        <ArrowLeft 
          className="text-blackColor cursor-pointer" 
          onClick={handleback} 
        />
        <h2 className="text-lg font-medium ml-4 text-blackColor">Search Workshop</h2>
      </div>

      <div className="mt-4">
        {/* Section title */}
        <h3 className="text-large font-medium mb-2 text-blackColor">
          Nearby Workshop Result
        </h3>

        {/* Conditional rendering based on state */}
        {loading ? (
          // Loading state - shows spinner
          <div className="flex justify-center items-center h-40">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-blackColor" />
          </div>
        ) : error ? (
          // Error state - shows error message
          <div className="flex justify-center items-center h-40 text-red-500">
            <p>{error}</p>
          </div>
        ) : workshops.length > 0 ? (
          // Success state - shows workshops grid
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {workshops.map((workshop, index) => (
              // Individual workshop card
              <div key={index} className="border rounded-lg p-4 shadow-md">
                {/* Workshop logo with fallback */}
                <img
                  src={workshop.logo_img_url?.img_path || "default_logo.jpg"}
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

                {/* Workshop background image with fallback */}
                {workshop.background_images?.length > 0 && (
                  <div className="mt-4">
                    <img
                      src={workshop.background_images[0]?.img_path || "default_background.jpg"}
                      alt="Workshop background"
                      className="w-full h-32 object-cover rounded-lg"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          // Empty state - no workshops found
          <div className="text-blackColor text-sm">
            No Workshop Found
          </div>
        )}
      </div>
    </div>
  )
}

export default NearbyWorkshops