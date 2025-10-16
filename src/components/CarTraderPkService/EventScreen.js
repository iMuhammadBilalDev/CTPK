import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import tsure from "../../assets/images/tsure_small.png";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Calendar, Clock } from "lucide-react";

const CarTraderEvents = () => {
  // const baseUrl = "https://vps.cartraderpk.com";
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch(
          `${apiBaseUrl}/api/event-ads-management?page=1&limit=8`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch events");
        }
        const data = await response.json();
        setEvents(data.payload.results);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [apiBaseUrl]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleback = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <div className="bg-whiteText min-h-screen p-4 flex items-center justify-center">
        <p className="text-blackColor text-base">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-blackColor" />
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-whiteText min-h-screen p-4 flex items-center justify-center">
        {/* <p className="text-red-500 text-base">Error: {error}</p> */}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="bg-whiteText min-h-screen p-4 flex items-center justify-center">
        <p className="text-blackColor text-base">No events found</p>
      </div>
    );
  }

  return (
    <div className="bg-whiteText min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div
          className={`flex items-center space-x-6 py-4 fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? "bg-gray-100 " : "bg-white"
            }`}
        >
          <button onClick={handleback} className="px-4 ">
            <ArrowLeft className="text-blackColor w-6 h-6 sm:w-8 sm:h-8" />
          </button>
          <h1 className="text-large sm:text-xl font-semiBoldPlus text-black">
            Car Trader Events
          </h1>
        </div>

        {events.map((event) => (
          <div
            key={event.slug_url}
            className="bg-whiteText rounded-lg shadow-md border overflow-hidden mb-6 mt-10 cursor-pointer"
            onClick={() => navigate(`/eventdetail/${event.slug_url}`)}
          >
            <div className="relative">
              <img
                src={`${apiBaseUrl}${event.event_banner_img_path}`}
                alt={event.name_of_event}
                className="w-full h-40 sm:h-48 object-cover"
                onError={(e) => {
                  e.target.src =
                    "https://via.placeholder.com/400x200?text=Event+Banner";
                }}
              />
              {/* <div className="absolute top-0 left-0 w-full bg-gradient-to-b from-black/50 to-transparent text-white text-center py-2 sm:py-3">
                <p className="text-sm sm:text-base font-semibold">
                  UPLOAD • AUCTION • SOLD
                </p>
              </div> */}
            </div>

            <div className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="flex items-center">
                  <img
                    src={
                      event.host_logo_path
                        ? `${apiBaseUrl}${event.host_logo_path}`
                        : tsure
                    }
                    alt={event.hosted_by}
                    className="h-10 sm:h-6 mr-2 sm:mr-3"
                    onError={(e) => {
                      e.target.src = tsure;
                    }}
                  />
                  <div>
                    <span className="text-[13px] -ml-2 text-blackColor font-mediumPlus">
                      {event.name_of_event}
                    </span>
                    <p className="text-gray-500 text-[11px] fon-lightPlus-ml-2 sm:text-sm">
                      {event.hosted_by}
                    </p>
                  </div>
                </div>
                <div className="flex items-end space-x-1">
                  <div className="relative flex flex-col items-end">
                    <div className="flex items-center text-black text-xs mb-1">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        height="14px"
                        viewBox="0 -960 960 960"
                        width="14px"
                        fill="#1f1f1f"
                        className="mr-1"
                      >
                        <path d="M240-200v40q0 17-11.5 28.5T200-120h-40q-17 0-28.5-11.5T120-160v-320l84-240q6-18 21.5-29t34.5-11h440q19 0 34.5 11t21.5 29l84 240v320q0 17-11.5 28.5T800-120h-40q-17 0-28.5-11.5T720-160v-40H240Zm-8-360h496l-42-120H274l-42 120Zm68 240q25 0 42.5-17.5T360-380q0-25-17.5-42.5T300-440q-25 0-42.5 17.5T240-380q0 25 17.5 42.5T300-320Zm360 0q25 0 42.5-17.5T720-380q0-25-17.5-42.5T660-440q-25 0-42.5 17.5T600-380q0 25 17.5 42.5T660-320Z" />
                      </svg>
                      <div className="text-black text-[10px]">
                        {event.no_of_alloted_cars}
                      </div>

                    </div>

                    <div className="text-black text-[10px] px-2 border border-blackColor rounded-full bg-white">
                      {event.event_status}
                    </div>
                  </div>
                </div>

              </div>

              <div className="mb-3 sm:mb-4 space-y-1">
                <p className="text-blackColor text-[11px] font-lightPlus sm:text-sm flex items-center gap-1">
                  <Calendar size={14} className="text-blackColor font-lightPlus" />
                  {event.start_date} to {event.end_date}
                </p>
                <p className="text-blackColor text-[11px] font-lightPlus sm:text-sm flex items-center gap-1">
                  <Clock size={14} className="text-blackColor font-lightPlus" />
                  {event.current_timing.start_time} to{" "}
                  {event.current_timing.end_time}
                </p>
              </div>

              <p className="text-gray-500 mb-4 flex justify-start text-[11px] font-lightPlus sm:text-sm">
                {event.event_description}
              </p>

              <div className="flex justify-end">
                <a
                  href={event.event_map_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-whiteText text-blackColor text-sm sm:text-sm font-lightPlus rounded-full px-5 sm:px-4 py-2.5 sm:py-2 shadow-md border border-black flex items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-black">
                    <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 -960 960 960" width="18px" fill="#1f1f1f"><path d="m600-120-240-84-186 72q-20 8-37-4.5T120-170v-560q0-13 7.5-23t20.5-15l212-72 240 84 186-72q20-8 37 4.5t17 33.5v560q0 13-7.5 23T812-192l-212 72Zm-40-98v-468l-160-56v468l160 56Z" /></svg>
                  </span>
                  Open In Maps
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CarTraderEvents;
