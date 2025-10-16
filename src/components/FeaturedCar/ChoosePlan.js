import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../FeaturedCar/CreateApi";
import { useParams } from "react-router-dom";

// const API_BASE_URL = "https://vps.cartraderpk.com/api";

const ChoosePlan = () => {

  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const { carId, carPriceId } = useParams();


  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        setLoading(true);
        setError("");

        if (!carId) {
          setError("No car selected");
          setLoading(false);
          return;
        }

        const response = await api.get(
          `${apiBaseUrl}/api/prebookings/finance/${carId}`
        );

        if (response.data.status === "success") {
          // Correct path to plans array
          const plansData = response.data.payload?.plans || [];
          setPlans(plansData);

          if (plansData.length === 0) {
            setError("No plans available for this vehicle");
          }
        } else {
          setError("Failed to load plans");
        }
      } catch (err) {
        console.error("Error:", err);
        setError("Failed to load plans. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchPlan();
  }, [carId, apiBaseUrl]);

  const handleBackClick = () => navigate(-1);

  const handlePlanClick = (plan) => {
    navigate(`/car-booking-installment/${carId}/${carPriceId}/${plan._id}`
      , {
        state: {
          carId: carId,
          planId: plan._id,
          carPriceId: plan.car_price_id

        }
      });
  };

  return (
    <div className="bg-whiteText h-screen font-poppins">
      <div className="p-4 max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center space-x-8 mb-6">
          <span
            className="material-symbols-outlined text-blackColor text-[24px] cursor-pointer"
            onClick={handleBackClick}
          >
            arrow_back
          </span>

          <h2 className="text-lg font-mediumPlus text-blackColor">Choose Plan</h2>
        </div>

        {/* Available Plans Title */}
        <h3 className="text-[15px] font-regularPlus text-blackColor mb-2">Available Plans</h3>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center h-full">
            <span className="material-symbols-outlined animate-spin text-white text-[36px]">
              circle
            </span>
          </div>

        )}

        {/* Error Message */}
        {error && !loading && (
          <div className="p-4">
            <p className="text-red-500 text-center">{error}</p>
          </div>
        )}

        {/* Plan Cards */}
        {!loading && !error && plans.map((plan) => (
          <div
            key={plan._id}
            className="bg-whiteText border border-gray-200 rounded-xl p-4 shadow-md cursor-pointer hover:bg-gray-50 transition-colors mb-3"
            onClick={() => handlePlanClick(plan)}
          >
            <div className="flex justify-between items-center mb-2">
              <div className="text-[15px] font-regularPlus text-blackColor">
                {plan.down_payment_in_percentage}% Downpayment
              </div>
              <div className="text-blackColor font-lightPlus border border-blackColor px-1.5 rounded-full text-small flex items-center gap-1">
                <span className="material-symbols-outlined text-[12px] text-blackColor">
                  calendar_today
                </span>
                {plan.tnure} months
              </div>
            </div>
            <p className="text-sm text-blackColor font-lightPlus mt-1">{plan.description}</p>
          </div>
        ))}

        {/* No Plans Available */}
        {!loading && !error && plans.length === 0 && (
          <div className="bg-gray-50 p-4 rounded-lg text-center">
            <p className="text-gray-500">No plans available at the moment.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChoosePlan;