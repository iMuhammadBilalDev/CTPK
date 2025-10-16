import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const Workshops = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;
  const [workshops, setWorkshops] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleBack = () => navigate(-1);
  const handleAllWorkshopsClick = () => navigate("/all-workshops");
  const handleAllWorkshopServicesClick = () => navigate("/allWorkshopServices");

  useEffect(() => {
    const fetchWorkshops = async () => {
      try {
        const response = await axios.get(`${apiBaseUrl}/api/workshop`, {
          params: {
            page: 1,
            limit: 5,
            longitude: 74.38336,
            latitude: 31.5457536,
          },
        });
        setWorkshops(response.data.payload.results);
      } catch (error) {
        setError("Error fetching workshops.");
        console.error("Error fetching workshops:", error.message);
      }
    };
    fetchWorkshops();
  }, [apiBaseUrl]);

  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  return (
    <div className="container mx-auto p-4">
      {/* Top Bar */}
      <div className="flex items-center space-x-8">
        <span
          className="material-symbols-outlined text-[24px] cursor-pointer"
          onClick={handleBack}
        >
          arrow_back
        </span>
        <h2 className="text-[17px] font-semiBoldPlus">Workshops</h2>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-2 gap-2 mt-5">
        <div
          className="bg-white rounded-lg py-7 px-4 shadow-md border flex flex-col items-center justify-center cursor-pointer"
          onClick={handleAllWorkshopsClick}
        >
          <span className="material-symbols-outlined text-[26px] text-blackColor">
            handyman
          </span>
          <p className="text-[11px] font-lightPlus text-center mt-2">
            All Workshops
          </p>
        </div>

        <div
          className="bg-white rounded-lg p-4 shadow-md border flex flex-col items-center justify-center cursor-pointer"
          onClick={handleAllWorkshopServicesClick}
        >
          <span className="material-symbols-outlined text-[24px] text-blackColor">
            near_me
          </span>
          <p className="text-[11px] font-lightPlus text-center mt-2">
            All Services
          </p>
        </div>
      </div>

      {/* Section Title */}
      <h1 className="text-blackColor text-[16px] font-semiBoldPlus mt-4 ml-1">
        Nearby Workshops
      </h1>

      {/* Workshop List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
        {workshops.map((workshop, index) => (
          <div
            key={index}
            className="border rounded-lg p-4 shadow-md hover:shadow-lg transition-shadow"
          >
            <img
              src={workshop.logo_img_url?.img_path || "/default_logo.jpg"}
              alt={workshop.workshop_name}
              className="w-16 h-16 object-contain mb-4 mx-auto"
            />

            <Link
              to={`/workshopdetails/${workshop.slug_url}`}
              className="font-medium hover:text-blue-500 block mb-2 text-center"
            >
              {workshop.workshop_name}
            </Link>

            <p className="text-sm text-center">
              Rating: {workshop.average_rating || "0"}
            </p>

            <div className="text-center">
              <a
                href={workshop.google_map_address_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 text-sm hover:underline"
              >
                View on Google Maps
              </a>
            </div>

            {workshop.background_images?.length > 0 && (
              <div className="mt-4">
                <img
                  src={workshop.background_images[0]?.img_path || "/default_background.jpg"}
                  alt="Workshop preview"
                  className="w-full h-32 object-cover rounded-lg"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Workshops;
