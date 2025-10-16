import { useEffect, useState, useCallback } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { Star, Plus, } from 'lucide-react';

// Setup axios base URL
axios.defaults.baseURL = process.env.REACT_APP_API_URL || "https://vps.cartraderpk.com";
// Get the token
const getToken = () => {
  return localStorage.getItem("access_token");
};

function AutostoreDetails() {
  const apiBaseUrl = process.env.REACT_APP_API_URL;
  const { slugUrl } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [autostoreData, setAutostoreData] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const storeId = location.state?.storeId;
  const fromAllAutoStores = location.state?.fromAllAutoStores || false;

  console.log("AutostoreDetails mounted with:", {
    slugUrl,
    storeId,
    fromAllAutoStores,
    locationState: location.state
  });

  const fetchAutostoreDetails = useCallback(async () => {
    if (!slugUrl) {
      setError("No slug URL provided");
      setLoading(false);
      return;
    }

    try {
      const token = getToken();
      if (!token) {
        setError("No authentication token found");
        setLoading(false);
        return;
      }

      console.log("Fetching autostore details for:", slugUrl);

      const response = await axios.get(`api/autostore/modify/user/${slugUrl}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Autostore details response:", response.data);

      if (response.data.status === "success") {
        setAutostoreData(response.data.payload);
        setError(null);
      } else {
        setError("Failed to load autostore details");
      }
    } catch (error) {
      console.error("Error fetching autostore details:", error);
      setError(`Failed to load autostore details: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, [slugUrl]);

  const fetchInventory = useCallback(async () => {
    if (!storeId) {
      console.log("No storeId available for inventory fetch");
      return;
    }

    try {
      const token = getToken();
      if (!token) return;

      console.log("Fetching inventory for store:", storeId);

      const response = await axios.get(`api/autostoreinventory/user/${storeId}?page=1&limit=4`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Inventory response:", response.data);

      if (response.data.status === "success") {
        setInventory(response.data.payload.results || []);
      }
    } catch (error) {
      console.error("Error fetching inventory:", error);
    }
  }, [storeId]);

  useEffect(() => {
    fetchAutostoreDetails();
  }, [fetchAutostoreDetails]);

  useEffect(() => {
    if (storeId) {
      fetchInventory();
    }
  }, [fetchInventory, storeId]);

  const getImageUrl = (imgPath) => {
    if (!imgPath) return "/placeholder.svg";
    const cleanPath = imgPath.startsWith("//") ? imgPath.substring(2) : imgPath;
    return `${apiBaseUrl}/${cleanPath}`;
  };

  const renderStars = (rating = 0) => {
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-3 h-3 ${star <= rating ? "text-yellow-500 fill-yellow-200" : "text-yellow-500"}`}
          />
        ))}
        <span className="text-small text-black ml-1">({rating})</span>
      </div>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="bg-white px-4 py-4 border-b border-gray-100">
          <div className="flex items-center space-x-4">
            <button onClick={() => navigate(-1)}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-6 h-6 text-black"
                viewBox="0 -960 960 960"
                fill="#1f1f1f"
              >
                <path d="m330-444 201 201-51 51-288-288 288-288 51 51-201 201h438v72H330Z" />
              </svg>

            </button>
            <h1 className="text-xl font-semibold text-black">Autostore Details</h1>
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-10 h-10 animate-spin text-black"
              viewBox="0 -960 960 960"
              fill="#1f1f1f"
            >
              <path d="M480.28-96Q401-96 331-126t-122.5-82.5Q156-261 126-330.96t-30-149.5Q96-560 126-629.5q30-69.5 82.5-122T330.96-834q69.96-30 149.5-30t149.04 30q69.5 30 122 82.5T834-629.28q30 69.73 30 149Q864-401 834-331t-82.5 122.5Q699-156 629.28-126q-69.73 30-149 30Zm-.28-72q130 0 221-91t91-221q0-130-91-221t-221-91q-130 0-221 91t-91 221q0 130 91 221t221 91Zm0-312Z" />
            </svg>
          </div>

        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white">
        <div className="bg-white px-4 py-4 border-b border-gray-100">
          <div className="flex items-center space-x-4">
            <button onClick={() => navigate(-1)}><svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6 text-black"
              viewBox="0 -960 960 960"
              fill="#1f1f1f"
            >
              <path d="m330-444 201 201-51 51-288-288 288-288 51 51-201 201h438v72H330Z" />
            </svg>

            </button>
            <h1 className="text-xl font-semibold text-black">Autostore Details</h1>
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => {
                setError(null);
                setLoading(true);
                fetchAutostoreDetails();
              }}
              className="bg-black text-white px-4 py-2 rounded-lg"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!autostoreData) {
    return (
      <div className="min-h-screen bg-white">
        <div className="bg-white px-4 py-4 border-b border-gray-100">
          <div className="flex items-center space-x-4">
            <button onClick={() => navigate(-1)}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-6 h-6 text-black"
                viewBox="0 -960 960 960"
                fill="#1f1f1f"
              >
                <path d="m330-444 201 201-51 51-288-288 288-288 51 51-201 201h438v72H330Z" />
              </svg>

            </button>
            <h1 className="text-xl font-semibold text-black">Autostore Details</h1>
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600">Autostore not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-white px-4 py-4 ">
        <div className="flex items-center space-x-8">
          <button onClick={() => navigate(-1)}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6 text-black"
              viewBox="0 -960 960 960"
              fill="#1f1f1f"
            >
              <path d="m330-444 201 201-51 51-288-288 288-288 51 51-201 201h438v72H330Z" />
            </svg>

          </button>
          <h1 className="text-large font-regularPlus text-black">Autostore Details</h1>
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        <div className="bg-white rounded-lg p-4 -mt-5 -ml-4">
          <div className="flex items-center space-x-3">
            <div className="w-[80px] h-[80px] rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
              <img
                src={getImageUrl(autostoreData.logo_img_url?.img_path) || "/placeholder.svg"}
                alt={autostoreData.store_name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = "/placeholder.svg?height=48&width=48";
                }}
              />
            </div>
            <h2 className="text-md font-semibold text-black -mt-5">{autostoreData.store_name}</h2>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 -ml-4 ">
          <h3 className=" font-regularPlus text-lg text-black mb-3 -mt-8">Contact Info</h3>
          <div className="space-y-2">
            <div className="flex items-center space-x-3 -mt-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                
                height="20px"
                viewBox="0 -960 960 960"
                width="18px"
                fill="#1f1f1f"
                className="flex-shrink-0"
              >
                <path d="M763-145q-121-9-229.5-59.5T339-341q-86-86-136-194.5T144-765q-2-21 12.5-36.5T192-817h136q17 0 29.5 10.5T374-780l24 107q2 13-1.5 25T385-628l-97 98q20 38 46 73t58 66q30 30 64 55.5t72 45.5l99-96q8-8 20-11.5t25-1.5l107 23q17 5 27 17.5t10 29.5v136q0 21-16 35.5T763-145Z" />
              </svg>

              <span className="text-[13px] font-regular text-black">{autostoreData.store_number || "N/A"}</span>
            </div>
            <div className="flex items-center space-x-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4 text-black flex-shrink-0"
                viewBox="0 -960 960 960"
                fill="#1f1f1f"
              >
                <path d="M168-192q-29 0-50.5-21.5T96-264v-432q0-29 21.5-50.5T168-768h624q30 0 51 21.5t21 50.5v432q0 29-21 50.5T792-192H168Zm312-240 312-179v-85L480-517 168-696v85l312 179Z" />
              </svg>
              <span className="text-[13px] font-regular text-black">{autostoreData.store_email || "N/A"}</span>
            </div>
            <div className="flex items-center space-x-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4 text-black flex-shrink-0"
                viewBox="0 -960 960 960"
                fill="#1f1f1f"
              >
                <path d="M480.21-480Q510-480 531-501.21t21-51Q552-582 530.79-603t-51-21Q450-624 429-602.79t-21 51Q408-522 429.21-501t51 21ZM480-191q119-107 179.5-197T720-549q0-105-68.5-174T480-792q-103 0-171.5 69T240-549q0 71 60.5 161T480-191Zm0 95Q323.03-227.11 245.51-339.55 168-452 168-549q0-134 89-224.5T479.5-864q133.5 0 223 90.5T792-549q0 97-77 209T480-96Zm0-456Z" />
              </svg>

              <span className="text-[13px] font-regular text-black">{autostoreData.store_address || "N/A"}</span>
            </div>
            <div className="flex items-center space-x-3">
              <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="#1f1f1f"><path d="M360-288h48v-72h72v-48h-72v-72h-48v72h-72v48h72v72Zm168-36h144v-48H528v48Zm0-72h144v-48H528v48Zm21-107 51-50 51 51 34-34-51-51 51-51-34-34-51 51-51-51-34 34 51 50-51 51 34 34Zm-261-60h144v-48H288v48Zm-72 419q-29.7 0-50.85-21.15Q144-186.3 144-216v-528q0-29.7 21.15-50.85Q186.3-816 216-816h528q29.7 0 50.85 21.15Q816-773.7 816-744v528q0 29.7-21.15 50.85Q773.7-144 744-144H216Zm0-72h528v-528H216v528Zm0-528v528-528Z" /></svg>
              <span className="text-[13px] font-regular text-black">{formatDate(autostoreData.createdAt)}</span>
            </div>
          </div>
          <p className="text-black font-regularPlus text-lg mt-2">Ratings</p>

          <div className="mt-1 flex items-center justify-between">
            <div className="flex items-center">
              {renderStars(autostoreData.average_rating)}
            </div>
            <button
              className="text-black text-[11px] font-lightPlus "
              onClick={() => navigate('/show-reviews')}
            >
              Show Reviews
            </button>
          </div>
        </div>

        {autostoreData.images && autostoreData.images.length > 0 && (
          <div className="bg-white rounded-lg p-4">
            <h3 className="text-large font-regularPlus text-black mb-3 -ml-4 -mt-10">Images</h3>
            <div className="grid grid-cols-2 gap-2 -ml-4 -mt-1">
              {autostoreData.images.map((image, index) => (
                <div key={index} className="aspect-square  overflow-hidden">
                  <img
                    src={getImageUrl(image.img_path) || "/placeholder.svg"}
                    alt={`${autostoreData.store_name} ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = "/placeholder.svg?height=200&width=300";
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {!fromAllAutoStores && (
          <button
            className="w-full bg-white border border-black rounded-full py-2 flex items-center justify-center space-x-2 hover:bg-gray-50 transition-colors"
            onClick={() => navigate('/create-inventory')}
          >
            <Plus className="w-4 h-4 text-black " />
            <span className="font-regularPlus text-sm text-black">Create Inventory</span>
          </button>
        )}

        <div className="bg-white rounded-lg p-4">
          <h3 className="text-lg font-regularPlus text-black mb-3 -mt-8">Inventory</h3>
          {inventory.length === 0 ? (
            <p className="text-black text-center py-6 text-sm font-lightPlus -mt-9 -ml-9">
              this autostore hasn't created any inventory yet
            </p>
          ) : (
            <div className="space-y-3">
              {inventory.map((item) => (
                <div key={item._id} className="border border-gray-200 rounded-lg p-3">
                  <h4 className="font-medium text-sm">{item.title}</h4>
                  <p className="text-gray-600 text-xs mt-1">{item.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AutostoreDetails;