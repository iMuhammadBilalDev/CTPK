import { useState, useEffect } from "react";
import axios from "axios";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import PlusBottomPopup from "../Bottom/PlusButton";
import { useNavigate } from "react-router";

const YourAds = ({ apiBaseUrl, accessToken, isListing = false }) => {
    const [adsData, setAdsData] = useState({
        count: 0,
        results: [],
        loading: true,
        error: null,
    });

    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchAds = async () => {
            try {
                setAdsData((prev) => ({ ...prev, loading: true }));
                const response = await axios.get(
                    `${apiBaseUrl}/api/ads/user?page=1&limit=20`,
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                    }
                );
                setAdsData({
                    count: response.data.payload.count,
                    results: response.data.payload.results,
                    loading: false,
                    error: null,
                });
            } catch (error) {
                setAdsData((prev) => ({
                    ...prev,
                    loading: false,
                    error: error.message,
                }));
            }
        };

        if (accessToken) fetchAds();
    }, [apiBaseUrl, accessToken]);

    const getAdImageUrl = (imagePath) => {
        if (!imagePath) return "/placeholder-car.jpg";
        const cleanPath = imagePath.startsWith("//") ? imagePath.slice(1) : imagePath;
        return cleanPath.startsWith("http") ? cleanPath : `${apiBaseUrl}${cleanPath}`;
    };

    const handleCardClick = (adId) => {
        navigate(`/cardetails/${adId}`);
    };

    if (adsData.loading) {
        return (
            <div className="w-full flex justify-center items-center py-6">
                <span className="material-symbols-outlined animate-spin text-black text-[32px]">
                    circle
                </span>
            </div>
        );
    }

    if (adsData.error || adsData.results.length === 0) {
        return (
            <div className="pt-2 px-4">
                {!isListing && (
                    <div className="flex justify-between items-center mb-3">
                        <p className="text-blackColor text-[17px] font-regularPlus">Your Ads</p>
                        <div
                            className="text-right text-[#9e9e9e] text-sm font-lightPlus cursor-pointer"
                            onClick={() => navigate(`/listing/your_ads`)}
                        >
                            see more
                        </div>
                    </div>
                )}
                <div className="relative mt-3">
                    <Swiper spaceBetween={12} slidesPerView={"auto"} modules={[Navigation]}>
                        {!isListing && (
                            <SwiperSlide style={{ width: "140px" }}>
                                <div
                                    className="w-full h-[145px] rounded-xl bg-white flex items-center justify-center border border-blackColor cursor-pointer"
                                    onClick={() => setIsOpen(true)}
                                >
                                    <span className="text-4xl text-black">+</span>
                                </div>
                            </SwiperSlide>
                        )}
                    </Swiper>
                </div>
                {isOpen && (
                    <div
                        className="fixed inset-0 bg-black bg-opacity-50 z-50"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsOpen(false);
                        }}
                    ></div>
                )}
                <PlusBottomPopup isOpen={isOpen} setIsOpen={setIsOpen} />
            </div>
        );
    }

    return (
        <div className="pt-2 px-4">
            {!isListing && (
                <div className="flex justify-between items-center mb-3">
                    <p className="text-blackColor text-[17px] font-regularPlus">Your Ads</p>
                    <div
                        className="text-right text-[#9e9e9e] text-sm font-lightPlus cursor-pointer"
                        onClick={() => navigate(`/listing/your_ads`, { state: { cars: adsData.results } })}
                    >
                        see more
                    </div>
                </div>
            )}

            <div className="relative mt-3">
                <Swiper spaceBetween={12} slidesPerView={"auto"} modules={[Navigation]}>
                    {!isListing && (
                        <SwiperSlide style={{ width: "140px" }}>
                            <div
                                className="w-full h-[145px] rounded-xl bg-white flex items-center justify-center border border-blackColor cursor-pointer"
                                onClick={() => setIsOpen(true)}
                            >
                                <span className="text-4xl text-black">+</span>
                            </div>
                        </SwiperSlide>
                    )}
                    {adsData.results.map((ad) => (
                        <SwiperSlide key={ad._id} style={{ width: "350px" }}>
                            <div
                                className="w-full h-[145px] bg-white rounded-xl border flex overflow-hidden shadow-sm cursor-pointer"
                                onClick={() => handleCardClick(ad._id)}
                            >
                                <div className="w-[48%] h-full">
                                    <img
                                        src={getAdImageUrl(ad.images)}
                                        alt={ad.label}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.target.src = "/placeholder-car.jpg";
                                        }}
                                    />
                                </div>

                                <div className="w-[52%] ml-4 pr-2 mt-2 flex flex-col justify-between">
                                    <p className="font-lightPlus text-[13px] text-blackColor truncate max-w-[11rem] leading-tight">
                                        {ad.label}
                                    </p>
                                    <p className="text-[14px] -mt-3 font-semiBoldPlus text-blackColor">
                                        PKR {ad.demand?.toLocaleString()}
                                    </p>
                                    <p className="text-[11px] -mt-4 font-lightPlus text-gray-600 truncate flex items-center w-full max-w-[200px]">
                                        <span className="material-symbols-outlined text-[11px] mr-1 text-blackColor">
                                            location_on
                                        </span>
                                        <span className="truncate">{ad.location}</span>
                                    </p>

                                    <div className="flex flex-col text-[10px] space-y-[4px] mb-2">
                                        <div className="flex gap-1">
                                            <span className="border border-[#7b7b7b] text-[#7b7b7b] px-2 py-[1px] font-lightPlus rounded-2xl">
                                                {ad.model_year}
                                            </span>
                                            <span className="border border-[#7b7b7b] text-[#7b7b7b] px-2 py-[1px] font-lightPlus rounded-2xl">
                                                {ad.milege || "N/A"} Km
                                            </span>
                                        </div>
                                        <span className="border border-[#7b7b7b] text-[#7b7b7b] w-fit px-2 py-[1px] font-lightPlus rounded-2xl">
                                            {ad.category || "HYBRID"}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-50"
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsOpen(false);
                    }}
                ></div>
            )}
            <PlusBottomPopup isOpen={isOpen} setIsOpen={setIsOpen} />
        </div>
    );
};

export default YourAds;