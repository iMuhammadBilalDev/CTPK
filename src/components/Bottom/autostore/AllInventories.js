import React, { useCallback, useEffect, useState } from "react";
// import api from "../../../api"; // adjust path if needed
import { useNavigate } from "react-router";
import axios from "axios";

export default function AllInventories() {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const [autoStores, setAutoStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const fetchAutoStores = useCallback(async () => {
    try {
      const response = await axios.get(`${apiBaseUrl}/api/autostoreinventory`, {
        params: {
          page: 1,
          limit: 8,
        },
      });

      if (response.data.status === "success") {
        setAutoStores(response.data.payload.results); // this is the array of stores
      }
    } catch (error) {
      console.error("Failed to fetch autostores:", error);
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl]);

  useEffect(() => {
    fetchAutoStores();
  }, [fetchAutoStores]);

  const handleback = () => {
    navigate(-1);
  };

  return (
    <div className="bg-white h-screen w-full">
      <div
        className={`px-4 py-4 fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? "bg-[#f3f1f8]" : "bg-white"
          }`}
      >        <div className="flex items-center space-x-8">
          <button className="p-1" onClick={handleback}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6 text-blackColor"
              viewBox="0 -960 960 960"
              fill="currentColor"
            >
              <path d="m330-444 201 201-51 51-288-288 288-288 51 51-201 201h438v72H330Z" />
            </svg>
          </button>

          <h1 className="text-lg text-blackColor font-regularPlus ml-4">
            All Inventories
          </h1>
        </div>
      </div>

      <div className="flex flex-col mt-4 ">
        {loading ? (
          <p className="text-blackColor">
            <div className="flex justify-center items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-10 h-10 animate-spin text-black mb-2"
                viewBox="0 -960 960 960"
                fill="#1f1f1f"
              >
                <path d="M480.28-96Q401-96 331-126t-122.5-82.5Q156-261 126-330.96t-30-149.5Q96-560 126-629.5q30-69.5 82.5-122T330.96-834q69.96-30 149.5-30t149.04 30q69.5 30 122 82.5T834-629.28q30 69.73 30 149Q864-401 834-331t-82.5 122.5Q699-156 629.28-126q-69.73 30-149 30Zm-.28-72q130 0 221-91t91-221q0-130-91-221t-221-91q-130 0-221 91t-91 221q0 130 91 221t221 91Zm0-312Z" />
              </svg>

            </div>
          </p>
        ) : autoStores.length === 0 ? (
          <p className="text-blackColor ml-7 text-start text-md"></p>
        ) : (
          autoStores.map((store, index) => (
            <div key={index} className="mb-4 p-4 border w-11/12 rounded shadow">
              <h2 className="font-semibold text-lg">{store.name}</h2>
              {/* Add more store details here if available */}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
