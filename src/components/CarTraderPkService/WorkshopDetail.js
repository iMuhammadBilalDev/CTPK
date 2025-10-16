import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaArrowLeft, FaSearch } from 'react-icons/fa';

const WorkshopDetails = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const { slug } = useParams(); 
  const [workshop, setWorkshop] = useState(null);
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchWorkshopDetails = async () => {
      try {
        const timestamp = new Date().getTime(); 
        console.log("Fetching details for slug:", slug); 
        const response = await axios.get(`/api/workshop/${slug}?t=${timestamp}`, {
          headers: {
            'Cache-Control': 'no-cache', 
            'Pragma': 'no-cache',         
            'Expires': '0'                
          }
        });
        console.log("Workshop data:", response.data); 
        if (response.data.status === 'success' && response.data.payload.results.length > 0) {
          setWorkshop(response.data.payload.results[0]);
        } else {
          console.error("Workshop not found or empty data returned");
        }
      } catch (error) {
        console.error('Error fetching workshop details:', error.message);
      }
    };

    if (slug) {
      fetchWorkshopDetails(); 
    }
  }, [slug]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSearchSubmit = async () => {
    if (searchTerm) {
      try {
        const timestamp = new Date().getTime();
        const response = await axios.get(`${apiBaseUrl}/api/workshop`, {
          params: { query: searchTerm, t: timestamp } 
        });
        setWorkshop(response.data.payload.results[0]);
      } catch (error) {
        console.error('Error searching workshops:', error.message);
      }
    }
  };

  const handleBack = () => {
    navigate('/workshops');
  };

  return (
    <div className="container mx-auto p-4">
      <div className="flex items-center gap-10 mb-6">
        <FaArrowLeft className="text-2xl mr-2 cursor-pointer" onClick={handleBack} />
        <h2 className="text-xl font-semibold">Workshop Details</h2>
      </div>

      <div className="relative mb-6">
        <input
          type="text"
          value={searchTerm}
          onChange={handleSearchChange}
          placeholder="Search"
          className="w-full p-3 pl-10 pr-10 bg-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-gray-900 text-right border border-black"
        />
        <FaSearch
          className="absolute left-5 top-1/2 transform -translate-y-1/2 text-black cursor-pointer"
          size={20}
          onClick={handleSearchSubmit} // Trigger search on click
        />
      </div>

      {workshop ? (
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-xl font-semibold">{workshop.workshop_name}</h3>
          <p>{workshop.phone_number}</p>
          <p>Rating: {workshop.average_rating}</p>
          <a
            href={workshop.google_map_address_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500"
          >
            View on Google Maps
          </a>
          <div className="mt-4">
            {workshop.background_images && workshop.background_images.length > 0 ? (
              <img
                src={workshop.background_images[0].img_path}
                alt="Workshop Background"
                className="w-full h-32 object-cover rounded-lg"
              />
            ) : (
              <div className="w-full h-32 bg-gray-300 rounded-lg"></div> // Default gray background
            )}
          </div>
        </div>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
};

export default WorkshopDetails;
