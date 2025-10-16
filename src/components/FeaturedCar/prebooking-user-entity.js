import { useState } from "react";
import { Minus, Plus} from "lucide-react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import axios from "axios";

const EntityTypeSelection = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;
  const { carId, carPriceId, planId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [selectedType, setSelectedType] = useState(null);
  const [partnerCount, setPartnerCount] = useState(2);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [permissionError, setPermissionError] = useState(false);

  // Extract state and query params
  const {
    principalAmount,
    downPayment,
    tenure,
    slugUrl,
    financeCaseType,
    externalCarVariant,
  } = location.state || {};
  const queryParams = new URLSearchParams(location.search);
  const externalCarVariantFromQuery = queryParams.get("externalCarVariant");

  // Check if coming from financing flow
  const isFinanceCase = financeCaseType === "FinInternal" || financeCaseType === "FinExternal";

  const entityTypes = [
    {
      type: "Sole Proprietorship Business",
      value: "SoleProprietorship",
      description:
        "A business owned by an individual registered as a firm and must be holding Form C",
    },
    {
      type: "Partnership Business",
      value: "Partnership",
      description:
        "A company registered with two or more owners holding a valid Form C.",
    },
    {
      type: "PVT Ltd Company",
      value: "PvtLtdCompany",
      description:
        "A company registered in SECP or Chamber of commerce with a board of directors and holding Form A/Form B",
    },
    {
      type: "Salaried Individual",
      value: "SalariedPerson",
      description:
        "A salaried person with valid salary slips and salary being 50% more than the installment",
    },
    {
      type: "Individual",
      value: "FinIndividual",
      description:
        "An individual who can present a 3-year balance sheet and 1-year bank statement and must be a filer",
    },
  ];

  const refreshToken = async () => {
    try {
      const refreshToken = localStorage.getItem("refresh_token");
      if (!refreshToken) {
        throw new Error("No refresh token available");
      }

      const response = await axios.post(`${apiBaseUrl}/api/auth/refresh`, {
        refresh_token: refreshToken,
      });

      if (response.data.status === "success") {
        localStorage.setItem("access_token", response.data.payload.access_token);
        return response.data.payload.access_token;
      }
      throw new Error("Token refresh failed");
    } catch (error) {
      console.error("Token refresh error:", error);
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      navigate("/login", {
        state: {
          from: `/choose-prebooking-user-entity-type/${carId}/${carPriceId}/${planId}`,
        },
      });
      throw error;
    }
  };

  const createBooking = async (payload, retry = true) => {
    try {
      let token = localStorage.getItem("access_token");
      if (!token) {
        if (retry) {
          token = await refreshToken();
        } else {
          throw new Error("No authentication token");
        }
      }

      if (!token.startsWith("Bearer ")) {
        token = `Bearer ${token}`;
      }

      const response = await axios.post(
        `${apiBaseUrl}/api/carBookings/`,
        payload,
        {
          headers: {
            Authorization: token,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error("API Error:", error.response?.data || error.message);
      if (error.response?.status === 401 && retry) {
        try {
          await refreshToken();
          return createBooking(payload, false);
        } catch (refreshError) {
          throw new Error("Authentication failed");
        }
      }
      throw new Error(error.response?.data?.message || "Booking failed");
    }
  };

  const createFinanceCase = async (payload, retry = true) => {
    try {
      let token = localStorage.getItem("access_token");
      if (!token) {
        if (retry) {
          token = await refreshToken();
        } else {
          throw new Error("No authentication token");
        }
      }

      if (!token.startsWith("Bearer ")) {
        token = `Bearer ${token}`;
      }

      const response = await axios.post(
        `${apiBaseUrl}/api/finance/case-creation`,
        payload,
        {
          headers: {
            Authorization: token,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error("API Error:", error.response?.data || error.message);
      if (error.response?.status === 401 && retry) {
        try {
          await refreshToken();
          return createFinanceCase(payload, false);
        } catch (refreshError) {
          throw new Error("Authentication failed");
        }
      }
      throw new Error(error.response?.data?.message || "Finance case creation failed");
    }
  };

  const handleBack = () => navigate(-1);

  const decreasePartners = () => setPartnerCount(Math.max(2, partnerCount - 1));
  const increasePartners = () => setPartnerCount(partnerCount + 1);

  const handleContinue = async () => {
    if (!selectedType) {
      setError("Please select an entity type");
      return;
    }

    setIsLoading(true);
    setError(null);
    setPermissionError(false);

    try {
      const selectedEntity = entityTypes.find(
        (item) => item.type === selectedType
      );
      if (!selectedEntity) throw new Error("Invalid entity type selected");

      let result;
      if (isFinanceCase) {
        // Construct payload for finance case
        const financePayload = {
          finance_user_type: selectedEntity.value,
          finance_case_type: financeCaseType || "FinInternal",
          calculator_obj: {
            principal_amount: Number(principalAmount),
            down_payment_in_percentage: Number(downPayment),
            tnure: Number(tenure),
          },
          reference_data: {},
        };

        // For FinExternal, include label and price in reference_data
        if (financeCaseType === "FinExternal") {
          financePayload.reference_data = {
            label: externalCarVariant || externalCarVariantFromQuery || "Unknown Variant",
            price: Number(principalAmount),
          };
        } else {
          financePayload.reference_data = {
            slug_url: slugUrl || null,
          };
        }

        // Include no_of_partners for Partnership
        if (selectedEntity.value === "Partnership") {
          financePayload.user_type_data = {
            no_of_partners: Number(partnerCount),
          };
        }

        result = await createFinanceCase(financePayload);

        if (result.status !== "success") {
          throw new Error(result.message || "Finance case creation failed");
        }

        // Navigate to success page with finance case ID
        navigate(`/adSuccess?isOpenForCaseCreated=true&caseId=${result.payload._id}`, {
          state: {
            financeCaseType: financeCaseType,
            caseId: result.payload._id,
            carId,
            carPriceId,
            planId,
            externalCarVariant: financeCaseType === "FinExternal" ? externalCarVariant || externalCarVariantFromQuery : undefined,
          },
        });
      } else {
        // Handle regular booking
        const bookingPayload = {
          preBooking: carId,
          car_price_id: carPriceId,
          availablePlans: planId,
          booking_user_type: selectedEntity.value,
        };

        if (selectedEntity.value === "Partnership") {
          bookingPayload.no_of_partners = Number(partnerCount);
        }

        result = await createBooking(bookingPayload);

        if (result.status !== "success") {
          throw new Error("Booking failed");
        }

        // Navigate to success page with booking ID
        navigate(`/pre-booking-success/${result.payload._id}`, {
          state: {
            bookingId: result.payload._id,
          },
        });
      }
    } catch (error) {
      console.error("Error:", error);
      setError(error.message || "An error occurred. Please try again.");
      if (error.message.includes("permission")) {
        setPermissionError(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTypeSelection = (type) => {
    setSelectedType(selectedType === type ? null : type);
    setError(null);
  };

  if (permissionError) {
    return (
      <div className="min-h-screen bg-whiteText flex flex-col items-center justify-center px-4 py-6">
        <div className="text-center max-w-md">
          <h2 className="text-xl font-lightPlus text-blackColor mb-2">
            Permission Denied
          </h2>
          <p className="mb-6 text-gray-600">
            You don't have permission to book this car. Please contact customer
            support for assistance.
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={handleBack}
              className="px-4 py-2 bg-gray-200 text-blackColor rounded-lg hover:bg-gray-300"
            >
              Go Back
            </button>
            <button
              onClick={() => navigate("/contact-support")}
              className="px-4 py-2 bg-blackColor text-whiteText rounded-lg"
            >
              Contact Support
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-whiteText px-4 py-4 max-w-md mx-auto">
      <div className="flex items-center space-x-8 mb-4">
        <span
          className="material-symbols-outlined text-[24px] cursor-pointer text-blackColor"
          onClick={handleBack}
        >
          arrow_back
        </span>

        <h1 className="text-large text-blackColor font-semiBoldPlus">
          Choose Entity Type
        </h1>
      </div>

      {error && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-black text-white">
          <div className="font-semibold">Error:</div>
          <div className="text-sm text-gray-300">{error}</div>
        </div>
      )}

      <div className="space-y-2 mt-10">
        {entityTypes.map((item, index) => (
          <div
            key={index}
            className={`border rounded-lg ${selectedType === item.type ? "border-black bg-black text-white" : "border-black bg-white text-black"
              }`}
          >
            <div
              className="flex justify-between items-center p-4 cursor-pointer relative"
              onClick={() => toggleTypeSelection(item.type)}
            >
              <span className={`${selectedType === item.type ? "font-mediumPlus" : "font-lightPlus"} text-sm`}>
                {item.type}
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                fill="currentColor"
                viewBox="0 0 16 16"
                className="absolute right-4 text-gray-600"
              >
                <path
                  fillRule="evenodd"
                  d={selectedType === item.type ? "M1.5 10.5l6-6 6 6h-12z" : "M1.5 5.5l6 6 6-6h-12z"}
                />
              </svg>
            </div>


            {selectedType === item.type && (
              <div className="p-4 pt-0 ">
                <p className="text-xs font-lightPlus mb-6">{item.description}</p>

                {item.value === "Partnership" && (
                  <div className="mt-4">
                    <p className="text-sm mb-2">No. of Partners</p>
                    <div className="flex items-center justify-center gap-x-3">
                      <button
                        onClick={decreasePartners}
                        className={`p-2 rounded-full ${selectedType === item.type ? "bg-white text-black" : "bg-black text-white"
                          }`}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-medium">{String(partnerCount).padStart(2, "0")}</span>
                      <button
                        onClick={increasePartners}
                        className={`p-2 rounded-full ${selectedType === item.type ? "bg-white text-black" : "bg-black text-white"
                          }`}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleContinue}
                  disabled={isLoading}
                  className={`mt-4 w-full py-3 text-sm rounded-lg flex items-center justify-center ${selectedType === item.type ? "bg-white text-black" : "bg-black text-white"
                    }`}
                >
                  {isLoading ? (
                    <span className="material-symbols-outlined animate-spin text-[28px]">
                      circle
                    </span>
                  ) : (
                    "Continue"
                  )}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default EntityTypeSelection;