"use client";

import { useState, useEffect } from "react";
import ViewCarDetails from "./view-car-details";
import { useParams, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";

// const baseUrl = "https://vps.cartraderpk.com"

export default function CarDetailsPage() {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const [carData, setCarData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { slug } = useParams();
  const location = useLocation();
  const [token, setToken] = useState(
    localStorage.getItem("access_token") || null
  );

  // Effect to ensure token is available
  useEffect(() => {
    const storedToken = localStorage.getItem("access_token");
    if (storedToken) {
      setToken(storedToken);
    }
  }, []);

  useEffect(() => {
    // Check if we already have car data from navigation state
    if (location.state?.carData) {
      setCarData(location.state.carData);
      setLoading(false);
    }
    // Check if we need to fetch brand-specific data
    else if (location.state?.brandType) {
      const fetchBrandData = async () => {
        try {
          const headers = token ? { Authorization: `Bearer ${token}` } : {};
          const response = await fetch(
            `${apiBaseUrl}/api/ads/brand/${location.state.brandType}`,
            {
              headers,
            }
          );
          const data = await response.json();
          if (data.status === "success" && data.payload) {
            setCarData(data.payload);
          }
        } catch (error) {
          console.error(
            `Error fetching ${location.state.brandType} data:`,
            error
          );
        } finally {
          setLoading(false);
        }
      };
      fetchBrandData();
    }
    // Check if we need to fetch listing-specific data
    else if (location.state?.listingType) {
      const fetchListingData = async () => {
        try {
          const endpoint =
            location.state.listingType === "featured"
              ? `${apiBaseUrl}/api/ads/featured`
              : `${apiBaseUrl}/api/ads/live`;
          const headers = token ? { Authorization: `Bearer ${token}` } : {};
          const response = await fetch(endpoint, {
            headers,
          });
          const data = await response.json();
          if (data.status === "success" && data.payload) {
            setCarData(data.payload);
          }
        } catch (error) {
          console.error(
            `Error fetching ${location.state.listingType} data:`,
            error
          );
        } finally {
          setLoading(false);
        }
      };
      fetchListingData();
    }
    // Otherwise fetch car data by slug
    else {
      const fetchCarData = async () => {
        try {
          console.log("Fetching car data with token:", token);
          const headers = token ? { Authorization: `Bearer ${token}` } : {};
          const response = await fetch(`${apiBaseUrl}/api/ads/${slug}`, {
            headers,
          });
          const data = await response.json();
          if (data.status === "success") {
            setCarData(data.payload);
          }
        } catch (error) {
          console.error("Error fetching car data:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchCarData();
    }
  }, [slug, location.state, token, apiBaseUrl]);

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-blackColor" />
      </div>
    );
  }
  if (!carData)
    return (
      <div className="fixed bottom-0 left-0 right-0 bg-black text-white px-4 py-3 text-start shadow-md space-y-1">
        <p className="font-regularPlus text-[15px]">Error during Delete workshop:</p>
        <p className="font-lightPlus text-sm">Ad not found</p>
      </div>


    );

  return (
    <div className="flex flex-col min-h-screen">
      <ViewCarDetails carData={carData} slug={slug} />
    </div>
  );
}
