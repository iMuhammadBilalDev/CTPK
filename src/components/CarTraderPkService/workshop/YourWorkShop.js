import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Loader2, RefreshCcw } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const YourWorkshops = () => {
      const apiBaseUrl = process.env.REACT_APP_API_URL;

  const navigate = useNavigate();
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Get the access token from where you store it (localStorage, context, etc.)
  const access_token = localStorage.getItem('access_token'); // or from your auth context

  const handleback = () => {
    navigate(-1);
  }

   const fetchWorkshops = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${apiBaseUrl}/api/workshop/user`, {
        params: {
          page: 1,
          limit: 5
        },
        headers: {
          'Authorization': `Bearer ${access_token}`
        }
      });
      setWorkshops(response.data.payload.results);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch workshops');
      if (err.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl, access_token, navigate]); 


  const handleRefresh = () => {
    fetchWorkshops();
  };

  useEffect(() => {
    fetchWorkshops();
  }, [fetchWorkshops]);

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <div className="flex items-center space-x-8">
          <ArrowLeft className="mr-2 cursor-pointer" onClick={handleback} />
          <h2 className="text-[17px] font-regularPlus">Your Workshops</h2>
        </div>
        <div className="flex justify-center mt-8">
          <Loader2  className='w-10 h-10'/>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-4">
        <div className="flex items-center space-x-8">
          <ArrowLeft className="mr-2 cursor-pointer" onClick={handleback} />
          <h2 className="text-[17px] font-regularPlus">Your Workshops</h2>
        </div>
        <div className="flex flex-col items-center justify-center mt-5 text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            className="mt-4 text-white bg-black text-xs font-regular border border-black py-3 px-6 rounded-full flex items-center gap-2"
            onClick={handleRefresh}
          >
            <RefreshCcw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      {/* Header section */}
      <div className="flex items-center space-x-8">
        <ArrowLeft
          className="mr-2 cursor-pointer" 
          onClick={handleback} 
        />
        <h2 className="text-[17px] font-regularPlus">Your Workshops</h2>
      </div>

      {/* Content */}
      {workshops.length > 0 ? (
        <div className="mt-5">
          <button
            className="bg-white border border-black text-black px-4 py-2 rounded-full w-full text-sm font-lightPlus mb-4"
            onClick={() => navigate("/create-workshop")}
          >
            Create Workshop
          </button>
          
          {workshops.map(workshop => (
            <div key={workshop.id} className="border p-4 mb-4 rounded-lg">
              <h3 className="font-medium">{workshop.name}</h3>
              <p className="text-sm text-gray-600">{workshop.address}</p>
              {/* Add more workshop details as needed */}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center mt-5 text-center">
          <button
            className="bg-white border border-black text-black px-4 py-2 rounded-full w-full text-sm font-lightPlus"
            onClick={() => navigate("/create-workshop")}
          >
            Create Workshop
          </button>
          
          <h3 className="font-regularPlus text-[15px] text-black mb-2 mt-8">Nothing Here!</h3>
          <p className="text-black font-lightPlus">
            You haven't created any workshop yet or are still under approval
          </p>

          <button
            className="mt-4 text-white bg-black text-xs font-regular border border-black py-3 px-6 rounded-full flex items-center gap-2"
            onClick={handleRefresh}
          >
            <RefreshCcw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      )}
    </div>
  );
};

export default YourWorkshops;