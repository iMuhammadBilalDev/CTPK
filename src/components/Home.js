import { useEffect } from "react";
import Navbar from "../components/Navbar";
import BottomNav from "../components/BottomNavi";
import SearchBar from "../components/SearchBar";
import FeaturedCar from "../components/FeaturedCars";
import PkService from "./PkService";
import BrowserCar from "./BrowserCar";
import CarItems from "./Carlisting";
import { clearExpiredCache, createAndCachePlaceholder } from "../services/cacheService";
import useOnlineStatus from "../hooks/useOnlineStatus";
import YourAds from "./youradds/YourAdds";

const Home = () => {
  const brands = [
    "Listings",
    "All_Live_Offers",
    "All_Timed_Offers",
    "Honda",
    "Toyota",
    "Orevo",
    "Honda",
    "KIA",
    "Suzuki",
    "Hyundai",
    "Changan",
  ];
  const apiBaseUrl = process.env.REACT_APP_API_URL;
  const accessToken = localStorage.getItem("access_token");

  const isOnline = useOnlineStatus();

  useEffect(() => {
    clearExpiredCache();
    createAndCachePlaceholder();
    const placeholderImg = new Image();
    placeholderImg.src = "";
  }, []);

  return (
    <div className="bg-[#f5f5f5] min-h-screen">
      <Navbar />
      <div className="pt-[72px] px-4">
        <SearchBar />
      </div>

      {!isOnline && (
        <div className="bg-yellow-100 text-yellow-800 p-2 text-center text-sm">
          You're offline. Showing cached data.
        </div>
      )}

      <div className="px-4">
        <FeaturedCar />
        <CarItems brand="Featured" title="Featured Cars" />
        <PkService />
        <BrowserCar />
        {brands.map((brand) => (
          <CarItems key={brand} brand={brand} />
        ))}
      </div>
       <YourAds apiBaseUrl={apiBaseUrl} accessToken={accessToken} />

      <div className="pb-24" />
      <BottomNav  />
    </div>
  );
};

export default Home;