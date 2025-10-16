"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, ChevronRight, Loader2 } from "lucide-react";
import { useNavigate, useLocation } from "react-router";

const CarFinancing = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const location = useLocation();
  const [amount, setAmount] = useState("");
  const [downPayment, setDownPayment] = useState("");
  const [years, setYears] = useState("");
  const [openIndex, setOpenIndex] = useState(null);
  const [error, setError] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const [financingDetails, setFinancingDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Set amount from location state if available
  useEffect(() => {
    if (location.state && location.state.amount) {
      setAmount(location.state.amount);
    }
  }, [location.state]);

  // Add scroll event listener to detect scrolling
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setYears(value);

    if (value > 10) {
      setError("Maximum 10 years (120 months) are allowed.");
    } else {
      setError("");
    }
  };

  const handleback = () => {
    navigate("/");
  };

  const toggleAccordion = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const financingTypes = [
    {
      title: "Internal Car Financing",
      description:
        "Get financing on cars which are available on Car Trader PK.",
      button: "View Ads",
      action: () =>
        navigate("/searchadds?isSearch=true&financeCaseType=FinInternal"),
    },
    {
      title: "External Car Financing",
      description:
        "Get financing on cars which are not available on Car Trader PK.",
      button: "Enter Details",
      action: () => navigate("/external-car-financing"),
    },
    {
      title: "Brand New Car Financing",
      description: "Get financing on zero meter (brand new car)",
      button: "Choose Car",
      action: () =>
        navigate("/brandnewcar", { state: { fromFinancing: true } }),
    },
  ];

  const getFinancingDetails = async () => {
    if (!amount || !downPayment || !years) {
      setError("Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${apiBaseUrl}/api/finance/finance-calculator`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            principal_amount: Number.parseFloat(amount),
            down_payment_in_percentage: Number.parseFloat(downPayment),
            tnure: Number.parseFloat(years) * 12, // Convert years to months
          }),
        }
      );

      const data = await response.json();

      if (data.status === "success") {
        setFinancingDetails(data.payload);
      } else {
        setError("Failed to get financing details");
      }
    } catch (error) {
      console.error("Error fetching financing details:", error);
      setError("An error occurred while fetching financing details");
    } finally {
      setLoading(false);
    }
  };

  // Calculate down payment amount based on percentage
  const downPaymentAmount =
    amount && downPayment
      ? (Number.parseFloat(amount) * Number.parseFloat(downPayment)) / 100
      : 0;

  return (
    <div className="min-h-screen bg-whiteText">
      {/* Fixed header with conditional styling based on scroll */}
      <div
        className={`fixed top-0 left-0 right-0 z-10 transition-all duration-300 ${isScrolled ? "bg-[#f3f1f8]" : "bg-transparent"
          }`}
      >
        <div className="flex items-center space-x-8 p-4">
          <ArrowLeft
            className="text-blackColor cursor-pointer"
            onClick={handleback}
          />
          <h1 className="text-large text-blackColor font-mediumPlus">
            Car Financing
          </h1>
        </div>
      </div>

      {/* Content with padding to account for fixed header */}
      <div className="px-4 py-6 pt-16">
        <h2 className="font-regularPlus text-medium text-blackColor -mb-2">
          Create Financing Plan
        </h2>

        <div className="relative mt-4">
          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="peer bg-transparent h-12 w-full pl-4 pr-4 border border-blackColor rounded-xl text-blackColor placeholder-transparent focus:ring-1 focus:ring-black focus:border-blackColor focus:outline-none"
            placeholder="Total Amount"
          />
          <label className="absolute left-3 -top-3  font-lightPlus text-sm px-1 text-blackColor bg-whiteText peer-placeholder-shown:text-base peer-placeholder-shown:text-placeholderColor peer-placeholder-shown:top-3 peer-focus:-top-3  peer-focus:text-sm transition-all">
            Total Amount
          </label>
          <p className="text-black text-[11px] font-lightPlus mt-1 px-1">
            {amount === "" ? "Zero PKR" : `PKR ${amount}`}
          </p>
        </div>

        <div className="relative mt-2">
          <input
            type="number"
            value={downPayment}
            onChange={(e) => setDownPayment(e.target.value)}
            className="peer bg-transparent h-12 w-full pl-4 pr-10 border border-blackColor rounded-xl text-blackColor placeholder-transparent focus:ring-1 focus:ring-blackColor focus:border-blackColor focus:outline-none"
            placeholder="Down Payment"
          />
          <span className="absolute inset-y-0 right-4 font-lightPlus flex items-center text-blackColor -mt-4">
            %
          </span>
          <label className="absolute left-3 -top-3 font-lightPlus text-sm px-1 text-blackColor bg-whiteText peer-placeholder-shown:text-base peer-placeholder-shown:text-placeholderColor peer-placeholder-shown:top-3 peer-focus:-top-3 peer-focus:text-sm transition-all">
            Down Payment
          </label>
          <p className="text-black text-xs mt-1 px-1">
            {downPayment === ""
              ? "Down Payment PKR 0"
              : `Down Payment PKR ${downPaymentAmount.toFixed(0)}`}
          </p>
        </div>

        <div className="relative mt-4">
          <input
            type="number"
            value={years}
            onChange={handleInputChange}
            className="peer bg-transparent h-12 w-full pl-4 pr-10 border border-blackColor rounded-xl text-blackColor placeholder-transparent focus:ring-1 focus:ring-blackColor focus:border-blackColor focus:outline-none"
            placeholder="No. of Years"
          />
          <span className="absolute text-sm font-lightPlus inset-y-0 right-4 flex items-center text-blackColor">
            Year
          </span>
          <label className="absolute font-lightPlus left-4 -top-3 text-sm px-1 text-blackColor bg-whiteText peer-placeholder-shown:text-base peer-placeholder-shown:text-placeholderColor peer-placeholder-shown:top-3 peer-focus:-top-3 peer-focus:text-black peer-focus:text-sm transition-all">
            No. of Years
          </label>
          <div className="absolute px-1 ">
            {error && <span className="text-[#b3261e] text-xs ">{error}</span>}
          </div>
        </div>

        <button
          className={`w-full bg-blackColor text-whiteText py-4 text-sm font-regular rounded-xl mt-6 shadow-[0_4px_8px_rgba(0,0,0,0.25)] flex items-center justify-center gap-2 ${loading ? "opacity-70 cursor-not-allowed" : ""
            }`}
          onClick={getFinancingDetails}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin flex justify-center items-center text-white" />
              Loading...
            </>
          ) : (
            "Get Financing Details"
          )}
        </button>

        {/* Financing Details Card */}
        {financingDetails && (
          <div className="mt-6 bg-blackColor text-whiteText rounded-lg p-4">
            {/* <ChevronUp className="cursor-pointer flex justify-end" size={20} /> */}

            <div className="mb-3">
              <h3 className=" text-medium">Principal Amount</h3>
              <p className="text-sm font-semibold">
                PKR {financingDetails.principal_amount.toLocaleString()}
              </p>
            </div>

            <div className="flex justify-between mb-3">
              <div>
                <h3 className="text-medium">Down Payment</h3>
                <p className="text-sm font-semibold">
                  PKR{" "}
                  {financingDetails.down_payment_in_percentage_amount.toLocaleString()}
                </p>
              </div>
              <p className="text-medium self-end">
                {financingDetails.down_payment_in_percentage}%
              </p>
            </div>

            <div className="mb-3">
              <h3 className="text-medium">Tenure</h3>
              <p className="text-sm font-semibold">
                {years} Years or {financingDetails.tnure} Months
              </p>
            </div>

            <div className="flex justify-between mb-3">
              <div>
                <h3 className="font-sm">Insurance</h3>
                <p className="text-sm font-semibold">
                  PKR{" "}
                  {financingDetails.insurance_amount_per_anum.toLocaleString()}
                </p>
              </div>
              <p className="text-xs self-end">
                {financingDetails.insurance_rate}% per Annum
              </p>
            </div>

            <div className="bg-whiteText rounded-lg text-black px-2 py-2 mt-4 pt-3 flex items-center justify-between">
              <div>
                <h3 className="text-medium -mt-2">Monthly Installment</h3>
                <p className="font-semibold text-sm">
                  PKR{" "}
                  {Math.round(
                    financingDetails.one_installment_amount
                  ).toLocaleString()}
                </p>
              </div>
              <ChevronRight className="cursor-pointer" size={36} />
            </div>
          </div>
        )}

        <div className="mt-6">
          <h2 className=" text-[14px] font-regularPlus text-blackColor">
            Choose Financing Type
          </h2>
          <div className="mt-2 space-y-3 text-blackColor">
            {financingTypes.map((item, index) => (
              <div key={index} className="border border-blackColor rounded-xl">
                <button
                  onClick={() => toggleAccordion(index)}
                  className={`w-full flex justify-between text-sm font-lightPlus items-center p-4 font-medium transition-all rounded-t-md relative ${openIndex === index
                    ? "bg-blackColor text-whiteText"
                    : " text-blackColor"
                    }`}
                >
                  {item.title}
                  {openIndex === index ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      fill="currentColor"
                      viewBox="0 0 16 16"
                      className="transform transition-transform text-gray=-500"
                    >
                      <path fillRule="evenodd" d="M1.5 10.5l6-6 6 6h-12z" />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      fill="currentColor"
                      viewBox="0 0 16 16"
                      className="transform transition-transform text-gray-500"
                    >
                      <path fillRule="evenodd" d="M1.5 5.5l6 6 6-6h-12z" />
                    </svg>
                  )}
                </button>
                {openIndex === index && (
                  <div className="px-2 py-4 border-t border-blackColor bg-blackColor">
                    <p className="text-white font-normal text-sm mb-8 max-w-[240px] leading-normal">
                      {item.description}
                    </p>

                    <button
                      className="mt-3 w-full bg-whiteText text-blackColor text-sm font-regular py-3 rounded-lg transition"
                      onClick={item.action}
                    >
                      {item.button}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarFinancing;
