import React, { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Star, Loader2 } from "lucide-react";
import { useNavigate } from "react-router";
import axios from "axios";
import StoreIcon from '@mui/icons-material/Store';
export function AllAutoStores() {
  const apiBaseUrl = process.env.REACT_APP_API_URL;
  const [autoStores, setAutoStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);

  const navigate = useNavigate();



  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const fetchAutoStores = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${apiBaseUrl}/api/autostore`, {
        params: {
          page: 1,
          limit: 4,
        },
      });

      if (response.data.status === "success") {
        setAutoStores(response.data.payload.results);
      } else {
        setErrorMessage("Failed to fetch autostores.");
      }
    } catch (error) {
      console.error("Failed to fetch autostores:", error);
      setErrorMessage("Error fetching autostores. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl]);

  useEffect(() => {
    fetchAutoStores();
  }, [fetchAutoStores]);

  useEffect(() => {
    if (errorMessage) {
      setErrorVisible(true);
      const timer = setTimeout(() => {
        setErrorVisible(false);
        setErrorMessage("");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  const handleback = () => {
    navigate(-1);
  };

  const handleAutostoreClick = (store) => {
    console.log("Navigate to autostore:", store.store_name);
    // Updated navigation to use only slug_url
    const url = `/autostore-details/${store.slug_url}`;
    navigate(url, {
      state: {
        storeId: store._id,
        slugUrl: store.slug_url,
        storeName: store.store_name,
        fromAllAutoStores: true, // Added flag to track navigation source
      },
    });
  };

  const renderStars = (rating = 0) => (
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-2.5 h-2.5 ${star <= rating ? "text-yellow-500 fill-yellow-400" : "text-yellow-500"}`}
        />
      ))}
      <span className="text-small text-gray-500 ml-1">{rating}</span>
    </div>
  );

  const getImageUrl = (imgPath) => {
    if (!imgPath) return "/placeholder.svg?height=128&width=300";
    const cleanPath = imgPath.startsWith("//") ? imgPath.substring(2) : imgPath;
    return `${apiBaseUrl}/${cleanPath}`;
  };

  const AutostoreCard = ({ store }) => {
    const logoUrl = getImageUrl(store.logo_img_url?.img_path);

    return (
      <div
        className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-3 cursor-pointer hover:shadow-md transition-shadow mx-4"
        onClick={() => handleAutostoreClick(store)}
      >
        {/* Banner Image */}
        <div className="relative h-48 bg-gradient-to-r from-orange-400 via-red-400 to-pink-400">
          <img
            src={logoUrl}
            alt={store.store_name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = "/placeholder.svg?height=136&width=300";
            }}
          />
        </div>

        {/* Store Info */}
        <div className="p-4">
          <div className="flex items-center space-x-3">
            {/* Store Logo */}
            <div className="w-16 h-12 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0 border-2 border-white shadow-sm  relative z-10">
              <img
                src={logoUrl}
                alt={store.store_name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = "/placeholder.svg?height=48&width=48";
                }}
              />
            </div>

            {/* Store Details */}
            <div className="flex-1 -mt-2">
              <h3 className="text-base font-medium text-gray-900 mb-1">{store.store_name}</h3>
              {renderStars(store.average_rating || 0)}
            </div>

            {/* Menu Button */}
            <div className="flex flex-col items-center text-black text-sm">
              <StoreIcon style={{ width: '16px', height: '16px' }} className="mb-0.5 text-black" />

              <span className="text-small font-lightPlus ml-2 -mt-1">0</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Header */}
      <div
        className={`px-4 py-4 fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? "bg-[#f3f1f8]" : "bg-white"
          }`}
      >        <div className="flex items-center space-x-8">
          <button className="p-1" onClick={handleback}>
            <ArrowLeft className=" text-black" />
          </button>
          <h1 className="text-large font-regularPlus text-black">All Autostore</h1>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 py-4 shadow-md">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center space-x-2">
              <Loader2 className="w-10 h-10 animate-spin text-black" />
            </div>
          </div>
        ) : autoStores.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64">
            <p className="text-gray-600 text-lg">No Autostore Found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {autoStores.map((store) => (
              <AutostoreCard key={store._id} store={store} />
            ))}
          </div>
        )}
      </div>

      {/* Error Display */}
      {errorVisible && errorMessage && (
        <div className="fixed bottom-0 left-0 right-0 bg-black text-white text-center py-2 px-0 text-sm mb-2">
          {errorMessage}
        </div>
      )}
    </div>
  );
}
export default AllAutoStores;