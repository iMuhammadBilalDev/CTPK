import { useEffect, useState } from "react";
import axios from "axios";
import { RotateCw, ArrowLeft, Star, Loader2 } from 'lucide-react';
import { useNavigate } from "react-router-dom";

// Setup axios base URL
axios.defaults.baseURL = process.env.REACT_APP_API_URL || "https://vps.cartraderpk.com";
// Get the token
const getToken = () => {
  return localStorage.getItem("access_token");
};

export default function OwnerAutostore() {

  const [autostores, setAutostores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userRefType, setUserRefType] = useState(null);
  const [userProfileLoading, setUserProfileLoading] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);

  const navigate = useNavigate();



  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch user profile to get refType
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setUserProfileLoading(true);
        const token = getToken();

        if (!token) {
          console.log("No token found");
          setUserProfileLoading(false);
          return;
        }

        const response = await axios.get("/api/auth/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.data.status === "success") {
          setUserRefType(response.data.payload.refType || response.data.refType);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      } finally {
        setUserProfileLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  const fetchAutostores = async () => {
    try {
      setLoading(true);

      const token = getToken();
      if (!token) {
        console.error("No token found!");
        setLoading(false);
        return;
      }

      const response = await axios.get("api/autostore/user?page=1&limit=5", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("API Response:", response.data);

      if (response.data.status === "success") {
        setAutostores(response.data.payload.results || []);
      }
    } catch (error) {
      console.error("Error fetching autostores:", error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAutostores();
  }, []);

  const handleBack = () => {
    navigate(-1);
  };

  const handleAutostoreClick = (store) => {
    console.log("Navigating to autostore details:", store);
    navigate(`/autostore-details/${store.slug_url}`, {
      state: {
        storeId: store._id,
        slugUrl: store.slug_url,
        storeName: store.store_name
      }
    });
  };

  const renderStars = (rating = 0) => {
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-2.5 h-2.5 ${star <= rating ? "text-yellow-500 fill-yellow-400" : "text-yellow-500"
              }`}
          />
        ))}
        <span className="text-[11px] font-lightPlus yellow-500 ml-1">{rating}</span>
      </div>
    );
  };

  const getImageUrl = (imgPath) => {
    if (!imgPath) return "/placeholder.svg?height=128&width=300";

    const cleanPath = imgPath.startsWith("//") ? imgPath.substring(2) : imgPath;
    return `https://vps.cartraderpk.com/${cleanPath}`;
  };

  const AutostoreCard = ({ store }) => {
    const logoUrl = getImageUrl(store.logo_img_url?.img_path);

    return (
      <div
        className="bg-white rounded-2xl shadow-md border overflow-hidden mb-2 cursor-pointer hover:shadow-md transition-shadow"
        onClick={() => handleAutostoreClick(store)}
      >
        {/* Background Image */}
        <div className="relative h-32 bg-gray-200">
          <img
            src={logoUrl || "/placeholder.svg"}
            alt={store.store_name}
            className="w-full h-full object-cover font-semibold"
            onError={(e) => {
              e.target.src = "/placeholder.svg?height=128&width=300";
            }}
          />
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex items-center space-x-3">
            {/* Profile Image */}
            <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0 -ml-2">
              <img
                src={logoUrl || "/placeholder.svg"}
                alt={store.store_name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = "/placeholder.svg?height=48&width=48";
                }}
              />
            </div>

            {/* Store Info */}
            <div className="flex-1">
              <h3 className="text-sm text-black mb-1">
                {store.store_name}
              </h3>
              {renderStars(store.average_rating || 0)}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Header */}
      <div
        className={`px-4 py-4 fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? "bg-[#f3f1f8]" : "bg-white"
          }`}
      >        <div className="flex items-center space-x-8">
          <button className="p-1" onClick={handleBack}>
            <ArrowLeft className="w-6 h-6 text-black" />
          </button>
          <h1 className="text-large font-regularPlus text-black">Your Autostores</h1>
        </div>
      </div>
      {/* Content */}
      <div className="flex-1 px-4 py-6">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center space-x-2">
              <Loader2 className="w-10 h-10 animate-spin text-black" />
            </div>
          </div>
        ) : autostores.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64">
            <p className="text-center mb-4 text-black font-regular text-lg">
              Autostore Not Created Yet
            </p>
            <button
              onClick={fetchAutostores}
              className="flex items-center space-x-2 bg-black text-sm font-regular text-white px-6 py-3 rounded-full"
            >
              <RotateCw className="w-4 h-4" />
              <span>Refresh</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {autostores.map((store) => (
              <AutostoreCard key={store._id} store={store} />
            ))}
          </div>
        )}
      </div>

      {/* Conditional display based on userRefType */}
      {!userProfileLoading && userRefType === "Individual" && (
        <div className="text-center text-sm text-gray-500 mt-4 px-4">
          This feature is not available for individual users.
        </div>
      )}

      {!userProfileLoading && userRefType !== "Individual" && (
        <div className="bg-white px-6 border-black">
          <button
            className="w-full py-2 border border-black rounded-full text-black text-sm font-lightPlus transition-colors"
            onClick={() => navigate("/create-autostore")}
          >
            Create Autostore
          </button>
        </div>
      )}
    </div>
  );
}