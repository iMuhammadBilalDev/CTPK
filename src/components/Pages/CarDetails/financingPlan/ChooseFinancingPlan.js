"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronRight, Loader2 } from "lucide-react";

const ChooseFinancingPlan = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const { principalAmount } = useParams();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const slugUrl = queryParams.get("slugUrl");
  const externalCarVariant = queryParams.get("externalCarVariant");
  const navigate = useNavigate();

  const [amount, setAmount] = useState("");
  const [downPayment, setDownPayment] = useState("");
  const [years, setYears] = useState("");
  const [error, setError] = useState("");
  const [openPlanDetails, setOpenPlanDetails] = useState(null);
  const [apiResponse, setApiResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [calculatedInstallments, setCalculatedInstallments] = useState({});
  const [isSelectingPlan, setIsSelectingPlan] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Determine if this is an external financing case
  const isExternalFinancing =
    location.pathname.includes("FinExternal") ||
    location.state?.type === "FinExternal" ||
    queryParams.has("externalCarVariant");

  // Added state for non-finance option
  const [isNonFinanceSelected, setIsNonFinanceSelected] = useState(false);

  // Assume carId and carPriceId are available (e.g., from props or context)
  // Replace these with actual values or fetch them using slugUrl if needed
  const carId = location.state?.carId || "12345"; // Default or from state
  const carPriceId = location.state?.carPriceId || "31000000"; // Default or from state

  useEffect(() => {
    if (principalAmount) {
      setAmount(Number.parseInt(principalAmount).toString());
    }
  }, [principalAmount]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleInputChange = (e) => {
    const value = e.target.value;
    if (value === "" || parseInt(value) <= 120) {
      setYears(value);
      setError("");
    } else {
      setYears(value);
      setError("Maximum 120 Months are Allowed");
    }
  };

  const calculateMonthlyInstallment = useCallback(
    async (principal, downPercentage, tenureYears) => {
      const cacheKey = tenureYears * 100 + downPercentage;
      if (calculatedInstallments[cacheKey]) {
        return calculatedInstallments[cacheKey];
      }

      try {
        setIsLoading(true);
        const payload = {
          principal_amount: Number.parseInt(principal),
          down_payment_in_percentage: Number.parseInt(downPercentage),
          tnure: Number.parseInt(tenureYears) * 12,
        };

        const response = await fetch(
          `${apiBaseUrl}/api/finance/finance-calculator`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );

        const data = await response.json();
        if (data.status === "success") {
          setCalculatedInstallments((prev) => ({
            ...prev,
            [cacheKey]: data.payload.one_installment_amount,
          }));
          return data.payload.one_installment_amount;
        }
        throw new Error(data.message || "Calculation failed");
      } catch (error) {
        console.error("API Error:", error);
        return 0;
      } finally {
        setIsLoading(false);
      }
    },
    [calculatedInstallments, apiBaseUrl]
  );

  const fetchFinancingDetails = async (principal, down, tenureYears) => {
    const payload = {
      principal_amount: parseInt(principal),
      down_payment_in_percentage: parseInt(down),
      tnure: parseInt(tenureYears) * 12,
    };

    const response = await fetch(
      `${apiBaseUrl}/api/finance/finance-calculator`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json();
    if (data.status === "success") return data.payload;
    throw new Error(data.message || "Failed to fetch details");
  };

  const handleGetFinancingDetails = async () => {
    if (!amount || !downPayment || !years) {
      return;
    }

    try {
      setIsLoading(true);
      const data = await fetchFinancingDetails(amount, downPayment, years);
      setApiResponse(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const togglePlanDetails = async (index) => {
    if (openPlanDetails === index) {
      setOpenPlanDetails(null);
    } else {
      setOpenPlanDetails(index);
      const plan = predefinedPlans[index];
      if (plan.isNonFinance) {
        // For non-finance plan, no installment calculation needed
        setIsNonFinanceSelected(true);
      } else {
        setIsNonFinanceSelected(false);
        if (amount) {
          await calculateMonthlyInstallment(
            amount,
            plan.downPercentage,
            plan.tenure
          );
        }
      }
    }
  };

  const selectPlan = async (plan) => {
    setIsSelectingPlan(true);
    if (plan.isNonFinance) {
      setIsNonFinanceSelected(true);
      setDownPayment("100"); // Full payment for non-finance
      setYears("0"); // No tenure for non-finance
      setApiResponse(null); // Clear financing details for non-finance
      setIsSelectingPlan(false);
    } else {
      setIsNonFinanceSelected(false);
      setDownPayment(plan.downPercentage.toString());
      setYears(plan.tenure.toString());

      await new Promise((resolve) => setTimeout(resolve, 2000));

      try {
        const data = await fetchFinancingDetails(
          amount,
          plan.downPercentage,
          plan.tenure
        );
        setApiResponse(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsSelectingPlan(false);
      }
    }
  };

  const predefinedPlans = [
    { downPercentage: 50, tenure: 1, name: "50% Down 1 year Installment" },
    { downPercentage: 50, tenure: 2, name: "50% Down 2 year Installment" },
    { downPercentage: 40, tenure: 1, name: "40% Down 1 year Installment" },
    { downPercentage: 40, tenure: 2, name: "40% Down 2 year Installment" },
    { downPercentage: 30, tenure: 3, name: "30% Down 3 year Installment" },
    // { downPercentage: 100, tenure: 0, name: "Full Payment (Non-Financing)", isNonFinance: true },
  ];

  const formatCurrency = (value) => {
    if (value === undefined || value === null) return "0";
    return new Intl.NumberFormat("en-PK").format(value);
  };

  // Function to handle navigation when clicking on Monthly Installment
  const handleMonthlyInstallmentClick = () => {
    if (!apiResponse) return;

    if (isExternalFinancing) {
      // For external financing, navigate to the entity type selection with specific URL format
      navigate(
        `/choose-prebooking-user-entity-type/${carId}/${amount}/${apiResponse.down_payment_in_percentage
        }/${Math.floor(
          apiResponse.tnure / 12
        )}/FinExternal?slugUrl=null&externalCarVariant=${encodeURIComponent(
          externalCarVariant || ""
        )}`,
        {
          state: {
            principalAmount: amount,
            downPayment: apiResponse.down_payment_in_percentage,
            tenure: apiResponse.tnure,
            financeCaseType: "FinExternal",
            externalCarVariant:
              externalCarVariant || location.state?.variantName,
          },
        }
      );
    } else {
      // For internal financing, use the existing logic
      navigate(
        `/choose-prebooking-user-entity-type/${carId}/${carPriceId}/${Math.floor(apiResponse.tnure / 12) * 100 +
        apiResponse.down_payment_in_percentage
        }`,
        {
          state: {
            principalAmount: amount,
            downPayment: apiResponse.down_payment_in_percentage,
            tenure: apiResponse.tnure,
            slugUrl: slugUrl,
            financeCaseType: "FinInternal",
            carLabel:
              location.state?.carLabel ||
              "Mercedes-Benz E-Class E 180 Exclusive 2020",
          },
        }
      );
    }
  };

  // Added function for non-finance navigation
  const handleNonFinanceNavigation = () => {
    navigate(
      `/choose-prebooking-user-entity-type/${carId}/${carPriceId}/non-finance`,
      {
        state: {
          principalAmount: amount,
          downPayment: 100,
          tenure: 0,
          slugUrl: slugUrl,
          financeCaseType: "NonFinance",
          isInstallments: false,
          carLabel:
            location.state?.carLabel ||
            "Mercedes-Benz E-Class E 180 Exclusive 2020",
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-whiteText px-4 py-6">
      <div
        className={`fixed top-0 left-0 right-0 z-10 py-3 transition-all duration-300 ${isScrolled ? "bg-[#f3f1f8]" : "bg-transparent"
          }`}
      >
        <div className="flex mt-3 ml-3 space-x-8">
          <button onClick={() => navigate(-1)} className="mr-4">
            <ArrowLeft className="w-6 h-6 text-black" />
          </button>
          <h1 className="text-[17px] text-blackColor font-regularPlus">
            Choose Financing Plan
          </h1>
        </div>
      </div>
      <div>
        <h2 className="font-regular text-medium text-blackColor -mb-2 mt-12">
          Create Financing Plan
        </h2>
        <div className="relative mt-4">
          <input
            type="text"
            value={formatCurrency(amount)}
            disabled
            className="peer bg-whiteText h-12 w-full pl-4 pr-4 font-regular text-gray-300 border border-gray-300 rounded-lg"
          />
          <label className="absolute left-2 -top-2.5 text-xs font-regular px-1 bg-whiteText">
            Total Amount
          </label>
        </div>
        <div className="relative mt-4 text-sm">
          <input
            type="number"
            value={downPayment}
            onChange={(e) => {
              const value = e.target.value;
              if (value.length <= 2) {
                setDownPayment(value);
              }
            }}
            className="peer bg-transparent font-regular h-12 w-full pl-4 pr-10 border border-blackColor rounded-lg placeholder-transparent focus:ring-1 focus:ring-blackColor focus:border-blackColor focus:outline-none"
            placeholder="Down Payment"
          />
          <span className="absolute inset-y-0 -mt-3 font-lightPlus right-4 flex items-center">
            %
          </span>
          <label
            className={`absolute left-4 px-1 bg-whiteText transition-all
              ${downPayment
                ? "-top-3 text-sm font-lightPlus text-blackColork"
                : "top-3 text-base font-lightPlus  text-blackColor"
              }
              peer-focus:-top-3 peer-focus:text-sm peer-focus:text-black`}
          >
            Down Payment
          </label>
          <p className="text-blackColor text-small font-lightPlus  mt-1 px-1">
            Down Payment PKR{" "}
            {formatCurrency(
              (Number.parseInt(amount || "0") *
                Number.parseInt(downPayment || "0")) /
              100
            )}
          </p>
        </div>
        <div className="relative mt-4">
          <input
            type="number"
            value={years}
            onChange={handleInputChange}
            className="peer bg-transparent h-12 w-full pl-4 pr-10 border border-blackColor rounded-lg placeholder-transparent focus:ring-1 focus:ring-blackColor focus:border-blackColor focus:outline-none"
            placeholder="No. of Years"
          />
          <span className="absolute inset-y-0 right-4 font-lightPlus  flex items-center">
            Years
          </span>
          <label
            className={`absolute left-4 px-1 bg-whiteText transition-all
              ${years
                ? "-top-3 text-sm font-lightPlus  text-blackColor"
                : "top-3 text-base font-lightPlus  text-blackColor"
              }
              peer-focus:-top-3 peer-focus:text-sm peer-focus:text-blackColor`}
          >
            No. of Years
          </label>
          {error && <p className="text-red-500 text-xs mt-1 px-1">{error}</p>}
        </div>
        <button
          className="w-full bg-blackColor text-whiteText py-4 text-sm font-regular rounded-lg mt-6 shadow-[0_4px_8px_rgba(0,0,0,0.25)]"
          onClick={handleGetFinancingDetails}
          disabled={isLoading}
        >
          {isLoading ? (
            <div className="flex justify-center items-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-white" />
            </div>
          ) : (
            "Get Financing Details"
          )}
        </button>
      </div>
      {apiResponse && !isNonFinanceSelected && (
        <div className="mt-6 bg-blackColor text-whiteText rounded-lg p-4">
          <div className="space-y-1">
            <div>
              <div className="text-sm font-regular">Principal Amount</div>
              <div className="font-regularPlus ">
                PKR {formatCurrency(apiResponse.principal_amount)}
              </div>
            </div>
            <div className="flex justify-between items-start">
              <div>
                <div className="text-sm font-regular">Down Amount</div>
                <div className="font-regularPlus ">
                  PKR{" "}
                  {formatCurrency(
                    apiResponse.down_payment_in_percentage_amount
                  )}
                </div>
              </div>
              <div className="font-regularPlus mt-6">
                {apiResponse.down_payment_in_percentage}%
              </div>
            </div>
            <div>
              <div className="text-sm font-regular">Tenure</div>
              <div className="font-regularPlus ">
                {Math.floor(apiResponse.tnure / 12)}{" "}
                {Math.floor(apiResponse.tnure / 12) === 1 ? "Year" : "Years"} or{" "}
                {apiResponse.tnure} Months
              </div>
            </div>
            <div className="flex justify-between items-start">
              <div>
                <div className="text-sm font-regular">Insurance</div>
                <div className="font-regularPlus ">
                  PKR {formatCurrency(apiResponse.insurance_amount_per_anum)}
                </div>
              </div>
              <div className="font-regularPlus mt-6">
                {apiResponse.insurance_rate}% per Annum
              </div>
            </div>
          </div>
          <div
            className="mt-2 bg-white text-black rounded-xl py-2 px-2 flex justify-between items-center cursor-pointer"
            onClick={handleMonthlyInstallmentClick}
          >
            <div>
              <div className="font-medium font-regular">Monthly Installment</div>
              <div className="font-mediumPlus text-[15px]">
                PKR {formatCurrency(apiResponse.one_installment_amount)}
              </div>
            </div>
            <ChevronRight className="cursor-pointer w-12 h-12" />
          </div>
        </div>
      )}
      <div className="mt-6">
        <h2 className="font-regularPlus text-[15px] text-blackColor mb-3">
          Choose Pre-Defined Plan
        </h2>
        <div className="mt-2 space-y-3">
          {predefinedPlans.map((plan, index) => (
            <div
              key={index}
              className="border border-blackColor rounded-lg overflow-hidden"
            >
              {openPlanDetails === index ? (
                <div className="bg-black text-white p-4">
                  <div
                    className="flex justify-between items-center cursor-pointer mb-2"
                    onClick={() => togglePlanDetails(index)}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      fill="currentColor"
                      viewBox="0 0 16 16"
                      className="text-gray-500"
                    >
                      <path fillRule="evenodd" d="M1.5 10.5l6-6 6 6h-12z" />
                    </svg>


                  </div>
                  <div className="space-y-1">
                    <div>
                      <div className=" text-sm font-regular text-whiteText">
                        Principal Amount
                      </div>
                      <div className="font-regularPlus  ">
                        PKR {formatCurrency(amount)}
                      </div>
                    </div>
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="text-sm font-regular text-whiteText">
                          Down Amount
                        </div>
                        <div className="font-regularPlus">
                          PKR{" "}
                          {formatCurrency(
                            (Number.parseInt(amount) * plan.downPercentage) /
                            100
                          )}
                        </div>
                      </div>
                      <div className="font-regularPlus text-whiteText mt-6">
                        {plan.downPercentage}%
                      </div>
                    </div>
                    {!plan.isNonFinance && (
                      <>
                        <div>
                          <div className="text-sm font-regular text-whiteText">Tenure</div>
                          <div className="font-regularPlus">
                            {plan.tenure} {plan.tenure === 1 ? "Year" : "Years"} or{" "}
                            {plan.tenure * 12} Months
                          </div>
                        </div>
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="text-sm font-regular text-whiteText">Insurance</div>
                            <div className="font-regularPlus">
                              PKR {formatCurrency(Number.parseInt(amount) * 0.016)}
                            </div>
                          </div>
                          <div className="font-regularPlus text-whiteText text-sm mt-6">
                            1.6% per Annum
                          </div>
                        </div>
                      </>
                    )}
                    <div
                      className="bg-whiteText text-blackColor rounded-xl mt-4 py-2 px-2 flex justify-between items-center cursor-pointer"
                      onClick={() => {
                        if (plan.isNonFinance) {
                          handleNonFinanceNavigation();
                        } else if (isExternalFinancing) {
                          // For external financing
                          navigate(
                            `/choose-prebooking-user-entity-type/${carId}/${amount}/${plan.downPercentage
                            }/${plan.tenure
                            }/FinExternal?slugUrl=null&externalCarVariant=${encodeURIComponent(
                              externalCarVariant || ""
                            )}`,
                            {
                              state: {
                                principalAmount: amount,
                                downPayment: plan.downPercentage,
                                tenure: plan.tenure * 12,
                                financeCaseType: "FinExternal",
                                externalCarVariant:
                                  externalCarVariant ||
                                  location.state?.variantName,
                              },
                            }
                          );
                        } else {
                          // For internal financing (existing logic)
                          navigate(
                            `/choose-prebooking-user-entity-type/${carId}/${carPriceId}/${plan.tenure * 100 + plan.downPercentage
                            }`,
                            {
                              state: {
                                principalAmount: amount,
                                downPayment: plan.downPercentage,
                                tenure: plan.tenure * 12,
                                slugUrl: slugUrl,
                                financeCaseType: "FinInternal",
                                carLabel:
                                  location.state?.carLabel ||
                                  "Mercedes-Benz E-Class E 180 Exclusive 2020",
                              },
                            }
                          );
                        }
                      }}
                    >
                      <div>
                        {plan.isNonFinance ? (
                          <>
                            <div className="text-medium text-blackColor">
                              Full Payment
                            </div>
                            <div className="font-semibold text-lg">
                              PKR {formatCurrency(amount)}
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="text-medium font-regular text-blackColor">
                              Monthly Installment
                            </div>
                            <div className="font-mediumPlus">
                              PKR{" "}
                              {formatCurrency(
                                calculatedInstallments[
                                plan.tenure * 100 + plan.downPercentage
                                ] || 0
                              )}
                            </div>
                          </>
                        )}
                      </div>
                      <ChevronRight
                        className="w-14 h-14"
                        onClick={(e) => {
                          e.stopPropagation();
                          selectPlan(plan);
                        }}
                      />
                      {isSelectingPlan && (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => togglePlanDetails(index)}
                  className="w-full flex justify-between items-center p-4 text-sm font-regular"
                >
                  <span>{plan.name}</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                    className="text-gray-500"
                  >
                    <path fillRule="evenodd" d="M1.5 5.5l6 6 6-6h-12z" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ChooseFinancingPlan;