// Import necessary React hooks, icons, routing utilities, and dependencies
import { useState, useEffect } from "react";
import { FaSearch } from "react-icons/fa";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import BrandCarCard from "./BrandCard";
import axios from "axios";

// Define API endpoint constants for fetching car data
const CARS_ENDPOINT = "/prebookings";
const FINANCING_CARS_ENDPOINT = "/cartype_M_M_V_G_P/card";

// Main component for displaying and managing brand new car listings
const BrandNewCar = () => {
  // Retrieve API base URL from environment variables
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  // State management for search query, car data, loading status, errors, and scroll state
  const [searchQuery, setSearchQuery] = useState("");
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [scroll, setScroll] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Determine if the component is in financing mode based on location state
  const isFinancing = location.state?.fromFinancing === true;

  // Effect to fetch car data from the API based on financing or non-financing context
  useEffect(() => {
    const fetchCars = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch cars from either financing or prebookings endpoint
        let response;
        if (isFinancing) {
          response = await axios.get(
            `${apiBaseUrl}/api${FINANCING_CARS_ENDPOINT}`,
            {
              params: { page: 1, limit: 10 },
            }
          );
        } else {
          response = await axios.get(`${apiBaseUrl}/api${CARS_ENDPOINT}`, {
            params: { page: 1, limit: 10, q: "", is_installments: "" },
          });
        }

        // Update cars state if API call is successful
        if (response.data.status === "success") {
          setCars(response.data.payload.results || []);
        } else {
          throw new Error("Failed to fetch cars");
        }
      } catch (err) {
        console.error("Error fetching cars:", err);
        setError("Failed to load cars. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchCars();
  }, [apiBaseUrl, isFinancing]);

  // Effect to handle scroll-based navbar styling
  useEffect(() => {
    const handleScroll = () => {
      setScroll(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Filter cars based on search query, with different logic for financing and non-financing modes
  const filteredCars = cars.filter((car) => {
    if (isFinancing) {
      const modelName =
        car.car_generation_id_ref?.car_variant_id?.car_model_id
          ?.car_model_name || "";
      const manufacturerName =
        car.car_generation_id_ref?.car_variant_id?.car_model_id
          ?.manufacture_id_ref?.manufacturer_name || "";
      const variantName =
        car.car_generation_id_ref?.car_variant_id?.car_variant_name || "";
      const fullName =
        `${manufacturerName} ${modelName} ${variantName}`.toLowerCase();
      return fullName.includes(searchQuery.toLowerCase());
    } else {
      return car.car_label?.toLowerCase().includes(searchQuery.toLowerCase());
    }
  });

  // Handle navigation when a car is clicked, with logic for financing and non-financing flows
  const handleCarClick = async (car) => {
    if (isFinancing) {
      const manufacturerName =
        car.car_generation_id_ref?.car_variant_id?.car_model_id
          ?.manufacture_id_ref?.manufacturer_name || "";
      const modelName =
        car.car_generation_id_ref?.car_variant_id?.car_model_id
          ?.car_model_name || "";
      const variantName =
        car.car_generation_id_ref?.car_variant_id?.car_variant_name || "";
      const carName = `${manufacturerName} ${modelName} ${variantName}`;

      navigate(
        `/choose-financing-plan/${car.car_price}/${car._id
        }/FinNew?externalCarVariant=${encodeURIComponent(carName)}`,
        {
          state: {
            carId: car._id,
            amount: car.car_price,
            variantName: carName,
            fromFinancing: true,
          },
        }
      );
    } else {
      if (car.is_installments) {
        navigate(`/choose-plan/${car._id}/${car.car_price_id}`, {
          state: { carId: car._id },
        });
      } else {
        try {
          const response = await axios.get(
            `${apiBaseUrl}/api/prebookings/non-finance/${car._id}`
          );

          if (response.data.status === "success") {
            navigate(`/car-booking/${car._id}`, {
              state: {
                carId: car._id,
                carPriceId: car.car_price_id,
                isInstallments: car.is_installments,
                bookingDetails: response.data.payload,
              },
            });
          } else {
            console.error("Failed to fetch booking details");
            navigate(`/car-booking/${car._id}`, {
              state: {
                carId: car._id,
                carPriceId: car.car_price_id,
                isInstallments: car.is_installments,
                error: "Failed to load booking details",
              },
            });
          }
        } catch (err) {
          console.error("Error fetching booking details:", err);
          navigate(`/car-booking/${car._id}`, {
            state: {
              carId: car._id,
              carPriceId: car.car_price_id,
              isInstallments: car.is_installments,
              error: "Failed to load booking details. Please try again later.",
            },
          });
        }
      }
    }
  };

  // Render the component UI with navbar, search bar, and car list
  return (
    <div className="h-screen flex flex-col">
      {/* Fixed navbar with dynamic styling based on scroll position */}
      <nav
        className={`fixed top-0 w-full flex items-center justify-between px-4 py-3 transition-all duration-300 ${scroll ? "bg-[#f3f1f8] shadow-md" : "bg-white"
          } z-50`}
      >
        <div className="flex items-center space-x-8">
          <ArrowLeft
            className="text-sm text-blackColor cursor-pointer"
            onClick={() => navigate("/")}
          />
          <span className="text-lg font-regularPlus text-blackColor font-poppins">
            Brand New Car
          </span>
        </div>
      </nav>

      {/* Fixed search bar with floating label and search icon */}
      <div className="fixed top-16 left-0 w-full bg-whiteText z-50 px-4">
        <div className="relative">
          <input
            type="search"
            id="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="peer bg-transparent h-12 w-full text-sm font-lightPlus pl-6 pr-10 rounded-lg text-blackColor placeholder-transparent ring-1 ring-blackColor border-[0.5px] focus:ring-2 focus:ring-blackColor focus:outline-none transition-all"
            placeholder="Enter your search"
            required
          />
          <label
            htmlFor="search"
            className="absolute left-2 -top-3 text-sm font-lightPlus text-blackColor bg-whiteText px-1 transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-focus:-top-3 peer-focus:text-sm peer-focus:text-fontColor"
          >
            Search
          </label>
          <FaSearch className="absolute w-3.5 h-3.5 right-4 font-lightPlus top-1/2 transform -translate-y-1/2 text-iconColor" />
        </div>
      </div>

      {/* Main content area displaying car cards, loading state, or error messages */}
      <div className="flex-1 mt-[8rem] overflow-auto px-4">
        <p className="text-black text-sm font-regularPlus mb-2">Select Car</p>

        {loading ? (
          <div className="flex justify-center items-center text-center">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-blackColor" />
          </div>
        ) : error ? (
          <div className="flex justify-center items-center h-full">
            <p className="text-red-500 font-poppins">{error}</p>
          </div>
        ) : filteredCars.length > 0 ? (
          <div className="grid grid-cols-1 gap-2">
            {filteredCars.map((car) => (
              <BrandCarCard
                key={car._id}
                car={car}
                onClick={handleCarClick}
                isFinancing={isFinancing}
              />
            ))}
          </div>
        ) : (
          <div className="flex justify-center items-center h-full">
            <p className="text-blackColor font-poppins">
              {searchQuery ? "No matching cars found" : ""}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// Export the component as default
export default BrandNewCar;