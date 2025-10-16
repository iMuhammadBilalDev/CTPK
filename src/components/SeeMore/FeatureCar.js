import { useState, useEffect } from "react";
import CarCard from "../CarCard";
import { useParams, useLocation, useNavigate } from "react-router-dom";

const FeaturedCar = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [scroll, setScroll] = useState(false);
  const { type } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [cars, setCars] = useState([]);

  useEffect(() => {
    const fetchedCars = location.state?.cars || [];

    if (type !== "your_ads") {
      const cached = localStorage.getItem(`cars_${type}`);
      if (cached) {
        setCars(JSON.parse(cached));
      } else {
        setCars(fetchedCars);
        localStorage.setItem(`cars_${type}`, JSON.stringify(fetchedCars));
      }
    } else {
      setCars(fetchedCars); // Don’t cache “your_ads”
    }

    const handleScroll = () => {
      setScroll(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [type, location.state?.cars]);

  const filteredCars = cars.filter((car) =>
    car.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleBack = () => {
    navigate(-1);
  };

  const handleFilterClick = () => {
    if (type === "your_ads") {
      navigate("/choosefilter", { state: { brand: "your_ads", source: "user_ads" } });
    } else {
      navigate("/choosefilter", { state: { brand: type } });
    }
  };


  const isListingRoute = location.pathname.startsWith("/listing/");

  const getTitle = () => {
    if (type === "your_ads") return "Your Ads";
    return `${type.replace(/_/g, " ")} `;
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Top Navbar */}
      <nav
        className={`fixed top-0 w-full flex items-center justify-between px-4 py-3 transition-all duration-300 ${scroll ? "bg-[#f3f1f8] shadow-md" : "bg-white"
          } z-50`}
      >
        <div className="flex items-center gap-8">
          <span
            className="material-symbols-outlined text-[24px] text-[#1d1b20] cursor-pointer"
            onClick={handleBack}
          >
            arrow_back
          </span>
          <span className="text-[19px] font-regularPlus text-black">{getTitle()}</span>
        </div>

        {/* Filter icon – visible always, but disabled if "your_ads" */}
        <div
          className="flex flex-col gap-1 pr-0 text-xs font-sans cursor-pointer"
          onClick={handleFilterClick}
          title="Choose filters"
        >
          <div className="w-5 h-[2px] bg-[#49454f]"></div>
          <div className="w-3 h-[2px] bg-[#49454f]"></div>
          <div className="w-1.5 h-[2px] bg-[#49454f]"></div>
        </div>
      </nav>

      {/* Search Bar */}
      <div className="fixed top-16 left-0 w-full bg-white z-50 px-4">
        <div className="relative">
          <input
            type="search"
            id="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="peer bg-transparent h-12 w-full pl-4 pr-10 rounded-xl text-black placeholder-transparent ring-1 ring-[#000000] border-[0.5px] focus:ring-2 focus:ring-black focus:outline-none transition-all"
            placeholder="Enter your search"
            required
          />
          <label
            htmlFor="search"
            className="absolute left-4 -top-3 text-lg font-lightPlus text-black bg-white px-1 transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-focus:-top-3 peer-focus:text-sm peer-focus:text-black"
          >
            Search
          </label>
          <span className="material-symbols-outlined absolute right-4 top-1/2 transform -translate-y-1/2 text-black text-[24px]">
            search
          </span>
        </div>
      </div>

      {/* Cars Listing */}
      <div className="flex-1 mt-[8rem] overflow-auto px-4 space-y-2">
        {filteredCars.length > 0 ? (
          filteredCars.map((car, index) => (
            <CarCard key={index} {...car} isListing={isListingRoute} />
          ))
        ) : (
          <div className="bg-black text-white text-center p-4  fixed bottom-0 left-0 right-0 ">
            Ad not found
          </div>
        )}
      </div>
    </div>
  );
};

export default FeaturedCar;
