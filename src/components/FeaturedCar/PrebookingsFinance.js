"use client";

import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import axios from "axios";
import {
  BadgeCheck,
  File
} from "lucide-react";

const PrebookingsFinance = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;
  const navigate = useNavigate();
  const { bookingId } = useParams();
  const location = useLocation();

  const [documents, setDocuments] = useState([]);
  const [carDetails, setCarDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState(null);
  const [error, setError] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [isFinanceCase, setIsFinanceCase] = useState(false);
  const [caseId, setCaseId] = useState(null);
  // Added state for non-finance booking
  const [isNonFinanceBooking, setIsNonFinanceBooking] = useState(false);

  // Determine if this is a finance case and set the appropriate ID
  useEffect(() => {
    if (
      location.state?.financeCaseType === "FinInternal" ||
      location.state?.financeCaseType === "FinExternal"
    ) {
      setIsFinanceCase(true);
      setCaseId(location.state?.caseId || bookingId);
    } else if (location.state?.isInstallments === false) {
      setIsNonFinanceBooking(true);
    }
  }, [location.state, bookingId]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 0);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const refreshToken = useCallback(async () => {
    try {
      const refresh_token = localStorage.getItem("refresh_token");
      if (!refresh_token) {
        throw new Error("No refresh token found");
      }

      const response = await axios.post(`${apiBaseUrl}/api/auth/refresh`, {
        refresh_token: refresh_token,
      });

      if (response.data.status === "success") {
        localStorage.setItem("access_token", response.data.payload.access_token);
        return response.data.payload.access_token;
      }
      throw new Error("Token refresh failed");
    } catch (error) {
      console.error("Token refresh error:", error.message);
      setError("Authentication failed. Please log in again.");
      return null; // Let the component handle navigation
    }
  }, [apiBaseUrl]);

  const fetchFinanceCaseDetails = useCallback(
    async (token) => {
      try {
        const idToUse = caseId || bookingId;
        const caseResponse = await axios.get(
          `${apiBaseUrl}/api/finance/modify/case-status/${idToUse}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (caseResponse.data.status === "success") {
          const caseData = caseResponse.data.payload;
          const docsResponse = await axios.get(
            `${apiBaseUrl}/api/finance/${idToUse}/docs`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );

          if (docsResponse.data.status === "success") {
            return {
              caseDetails: caseData,
              documents: docsResponse.data.payload.payload.documents || [],
            };
          }
        }
        throw new Error("Failed to fetch finance case details");
      } catch (error) {
        throw error;
      }
    },
    [bookingId, apiBaseUrl, caseId]
  );

  const fetchBookingDetails = useCallback(
    async (token) => {
      try {
        const [carRes, docsRes] = await Promise.all([
          axios.get(`${apiBaseUrl}/api/carBookings/${bookingId}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(
            `${apiBaseUrl}/api/carbookings/docs/${bookingId}?documentType=FINANCE`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          ),
        ]);

        return {
          carDetails:
            carRes.data.status === "success" ? carRes.data.payload : null,
          documents:
            docsRes.data.status === "success"
              ? docsRes.data.payload.documents || []
              : [],
        };
      } catch (error) {
        throw error;
      }
    },
    [bookingId, apiBaseUrl]
  );

  // Added smart API fallback system
  const fetchBookingWithFallback = useCallback(
    async (token) => {
      const endpoints = [
        // Try based on detected type first
        ...(isFinanceCase
          ? [
            {
              name: "Finance Case",
              fetch: () => fetchFinanceCaseDetails(token),
              type: "finance",
            },
          ]
          : []),
        ...(isNonFinanceBooking
          ? [
            {
              name: "Non-Finance Booking",
              fetch: async () => {
                const [carRes, docsRes] = await Promise.all([
                  axios.get(
                    `${apiBaseUrl}/api/carbookings/non-finance/${bookingId}`,
                    {
                      headers: { Authorization: `Bearer ${token}` },
                    }
                  ),
                  axios.get(
                    `${apiBaseUrl}/api/carbookings/docs/${bookingId}?documentType=NON_FINANCE`,
                    {
                      headers: { Authorization: `Bearer ${token}` },
                    }
                  ),
                ]);
                return {
                  carDetails:
                    carRes.data.status === "success"
                      ? carRes.data.payload
                      : null,
                  documents:
                    docsRes.data.status === "success"
                      ? docsRes.data.payload.documents || []
                      : [],
                };
              },
              type: "non-finance",
            },
          ]
          : []),
        // Regular booking
        {
          name: "Regular Booking",
          fetch: () => fetchBookingDetails(token),
          type: "regular",
        },
        // Fallback: try non-finance if not already tried
        ...(!isNonFinanceBooking
          ? [
            {
              name: "Non-Finance Fallback",
              fetch: async () => {
                const [carRes, docsRes] = await Promise.all([
                  axios.get(
                    `${apiBaseUrl}/api/carbookings/non-finance/${bookingId}`,
                    {
                      headers: { Authorization: `Bearer ${token}` },
                    }
                  ),
                  axios.get(
                    `${apiBaseUrl}/api/carbookings/docs/${bookingId}?documentType=NON_FINANCE`,
                    {
                      headers: { Authorization: `Bearer ${token}` },
                    }
                  ),
                ]);
                return {
                  carDetails:
                    carRes.data.status === "success"
                      ? carRes.data.payload
                      : null,
                  documents:
                    docsRes.data.status === "success"
                      ? docsRes.data.payload.documents || []
                      : [],
                };
              },
              type: "non-finance",
            },
          ]
          : [caseId]),
      ];

      for (const endpoint of endpoints) {
        try {
          console.log(`Trying ${endpoint.name}...`);
          const data = await endpoint.fetch();
          if (data.carDetails) {
            console.log(`✅ Success with ${endpoint.name}`);
            // Update booking type based on successful endpoint
            if (endpoint.type === "non-finance") {
              setIsNonFinanceBooking(true);
              setIsFinanceCase(false);
            } else if (endpoint.type === "finance") {
              setIsFinanceCase(true);
              setIsNonFinanceBooking(false);
            } else {
              setIsFinanceCase(false);
              setIsNonFinanceBooking(false);
            }
            return { ...data, endpointType: endpoint.type };
          }
        } catch (err) {
          console.log(
            `❌ Failed with ${endpoint.name}:`,
            err.response?.data?.message || err.message
          );
          continue;
        }
      }

      throw new Error("Booking not found in any endpoint");
    },
    [
      bookingId,
      apiBaseUrl,
      isFinanceCase,
      isNonFinanceBooking,
      caseId,
      fetchFinanceCaseDetails,
      fetchBookingDetails,
    ]
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = await refreshToken();
        if (!token) return;

        let data;
        if (isFinanceCase) {
          data = await fetchFinanceCaseDetails(token);
          const caseDetails = data.caseDetails;
          setCarDetails({
            ...caseDetails,
            car_label:
              caseDetails.ad_label ||
              location.state?.externalCarVariant ||
              "Unknown Car",
            images:
              caseDetails.images &&
                caseDetails.images !== "/Uploads/defaults/favicon.png"
                ? `${apiBaseUrl}${caseDetails.images}`
                : null, // Set to null if image is invalid
            ...caseDetails.finance_case_calculations,
            formattedTenure:
              caseDetails.finance_case_calculations.tnure >= 12
                ? `${Math.floor(
                  caseDetails.finance_case_calculations.tnure / 12
                )} Years or ${caseDetails.finance_case_calculations.tnure
                } Months`
                : `${caseDetails.finance_case_calculations.tnure} Months`,
          });
        } else {
          data = await fetchBookingWithFallback(token); // Use fallback system
          if (data.carDetails) {
            if (isNonFinanceBooking || data.endpointType === "non-finance") {
              setCarDetails({
                ...data.carDetails,
                images: data.carDetails.images
                  ? `${apiBaseUrl}${data.carDetails.images}`
                  : null,
                advance_amount: data.carDetails.advance_amount,
                expected_delivery_date: data.carDetails.expected_delivery_date,
                delivery_point: data.carDetails.delivery_point,
              });
            } else {
              setCarDetails({
                ...data.carDetails,
                images: data.carDetails.images
                  ? `${apiBaseUrl}${data.carDetails.images}`
                  : null, // Set to null if no image
                ...data.carDetails.finance_case_calculations,
                formattedTenure:
                  data.carDetails.finance_case_calculations.tnure >= 12
                    ? `${Math.floor(
                      data.carDetails.finance_case_calculations.tnure / 12
                    )} Years or ${data.carDetails.finance_case_calculations.tnure
                    } Months`
                    : `${data.carDetails.finance_case_calculations.tnure} Months`,
              });
            }
          }
        }

        setDocuments(data.documents);
      } catch (err) {
        console.error("Fetch error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [
    bookingId,
    refreshToken,
    isFinanceCase,
    isNonFinanceBooking,
    fetchBookingWithFallback,
    fetchFinanceCaseDetails,
    fetchBookingDetails,
    caseId,
    location.state,
    apiBaseUrl,
  ]);

  const handleUpload = async (documentId) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/pdf, image/*";

    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      try {
        setUploadingId(documentId);
        setError(null);

        const token = await refreshToken();
        if (!token) return;

        if (isFinanceCase) {
          const formData = new FormData();
          formData.append("documentFile", file);
          formData.append("finance_case_id", caseId || bookingId);

          const uploadResponse = await axios.put(
            `${apiBaseUrl}/api/document/modify/${documentId}`,
            formData,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
              },
            }
          );

          if (uploadResponse.data.status !== "success") {
            throw new Error("File upload failed");
          }

          const idToUse = caseId || bookingId;
          const docsResponse = await axios.get(
            `${apiBaseUrl}/api/finance/${idToUse}/docs`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          setDocuments(docsResponse.data.payload.payload.documents || []);
        } else if (isNonFinanceBooking) {
          const formData = new FormData();
          formData.append("carbookingid", bookingId);
          formData.append("documentFile", file);

          const uploadResponse = await axios.put(
            `${apiBaseUrl}/api/document/update/carbooking/nonfinance/${documentId}`,
            formData,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
              },
            }
          );

          if (uploadResponse.data.status !== "success") {
            throw new Error("File upload failed");
          }

          const docsResponse = await axios.get(
            `${apiBaseUrl}/api/carbookings/docs/${bookingId}?documentType=NON_FINANCE`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          setDocuments(docsResponse.data.payload.documents || []);
        } else {
          const formData = new FormData();
          formData.append("entity_type_id", bookingId);
          formData.append("entity_type", "CAR_PRE_BOOKING");
          formData.append("documentFile", file);

          const uploadResponse = await axios.put(
            `${apiBaseUrl}/api/document/general/${documentId}`,
            formData,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
              },
            }
          );

          if (uploadResponse.data.status !== "success") {
            throw new Error("File upload failed");
          }

          const docsResponse = await axios.get(
            `${apiBaseUrl}/api/carbookings/docs/${bookingId}?documentType=FINANCE`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          setDocuments(docsResponse.data.payload.documents || []);
        }
      } catch (err) {
        console.error("Upload error:", err);
        setError(`File upload failed: ${err.message}`);
      } finally {
        setUploadingId(null);
      }
    };

    input.click();
  };

  const handleBack = () => navigate(-1);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <span className="material-symbols-outlined animate-spin text-blackColor text-[30px]">
          circle
        </span>
      </div>
    );
  }

  console.log("error", error);

  return (
    <div className="min-h-screen bg-whiteText flex flex-col">
      {/* <header
        className={`fixed top-0 w-full z-10 transition-all duration-300 transform ${scrolled ? "translate-y-0 bg-blackColor text-whiteText" : "-translate-y-full"
          }`}
      >
        <div className="max-w-md mx-auto space-x-8 p-4 flex items-center">
          <button onClick={handleBack} className="mr-4 text-2xl">
            <ArrowLeft
              className={`${scrolled ? "text-whiteText" : "text-black"}`}
            />
          </button>
          <h1 className="text-large font-mediumPlus flex-1 truncate">
            {carDetails?.car_label || carDetails?.ad_label || "Details"}
          </h1>
          <button className={`${scrolled ? "bg-blackColor text-whiteText" : "text-black"}`}>
            <Heart />
          </button>
        </div>
      </header> */}

      <header
        className={`fixed top-0 w-full z-10 transition-all duration-300 transform
    ${scrolled ? "bg-blackColor text-whiteText" : "bg-transparent text-whiteText"}`}
      >
        <div className="max-w-md mx-auto space-x-8 p-4 flex items-center">
          <span
            className="material-symbols-outlined text-[24px] text-white cursor-pointer"
            onClick={handleBack}
          >
            arrow_back
          </span>
          <h1 className="text-large font-mediumPlus flex-1 truncate">
            {carDetails?.car_label || carDetails?.ad_label || "Details"}
          </h1>
          <button className="text-inherit">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="20px"
              viewBox="0 -960 960 960"
              width="20px"
              fill="#FFFFFF"
              className="w-7 h-7 text-red-500"
            >
              <path d="m480-144-50-45q-100-89-165-152.5t-102.5-113Q125-504 110.5-545T96-629q0-89 61-150t150-61q49 0 95 21t78 59q32-38 78-59t95-21q89 0 150 61t61 150q0 43-14 83t-51.5 89q-37.5 49-103 113.5T528-187l-48 43Z" />
            </svg>
          </button>
        </div>
      </header>

      <div
        className={` max-w-md w-full ${isNonFinanceBooking ? "pb-24" : ""
          }`}
      >
        {carDetails && (
          <div className="w-full mb-6">
            <div className="mb-4 overflow-hidden">
              {carDetails.images ? (
                <img
                  src={carDetails.images}
                  alt={carDetails.car_label || carDetails.ad_label}
                  className="w-full h-72 object-cover"
                />
              ) : (
                <div className="w-full h-72 bg-black" />
              )}
            </div>

            <div className="flex flex-col gap-1 mt-6 mb-0 mx-4">
              <div className="flex items-center gap-1 px-2 py-0.5 border border-green-600 rounded-full w-fit">
                <BadgeCheck className="w-3 h-3 text-green-600" />
                <span className="text-green-600 text-small font-medium">
                  Verified
                </span>
              </div>

              <h2 className="text-lg font-semiBoldPlus text-blackColor mb-4">
                {carDetails.car_label || carDetails.ad_label}
              </h2>
            </div>

            <div className=" mx-4">
              {/* Added non-finance booking information */}
              {isNonFinanceBooking && (
                <>
                  <div className="flex flex-col">
                    <span className="text-blackColor font-lightPlus text-sm">
                      Advance Amount
                    </span>
                    <span className="font-mediumPlus text-lg text-blackColor">
                      PKR {carDetails.advance_amount?.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex flex-col">
                    <span className="text-blackColor text-sm font-lightPlus">
                      Expected Delivery Date
                    </span>
                    <span className="font-mediumPlus text-lg text-blackColor">
                      {carDetails.expected_delivery_date
                        ? (() => {
                          const date = new Date(carDetails.expected_delivery_date);
                          const day = String(date.getDate()).padStart(2, "0");
                          const month = String(date.getMonth() + 1).padStart(2, "0");
                          const year = date.getFullYear();
                          return `${day}-${month}-${year}`;
                        })()
                        : "N/A"}
                    </span>

                  </div>

                  {carDetails.delivery_point && (
                    <div className=" flex flex-col">
                      <span className="text-blackColor font-lightPlus text-sm ">
                        Points
                      </span>
                      <span className="font-lightPlus w-fit  text-[11px] border border-black rounded-full px-2 text-blackColor">
                        {Array.isArray(carDetails.delivery_point)
                          ? carDetails.delivery_point.join(", ")
                          : carDetails.delivery_point}
                      </span>
                    </div>
                  )}
                </>
              )}

              {/* Original finance-related details */}
              {!isNonFinanceBooking && (
                <>
                  <div className="flex flex-col">
                    <span className="text-blackColor font-lightPlus text-sm">
                      Principal Amount
                    </span>
                    <span className="font-mediumPlus text-lg text-blackColor">
                      PKR {carDetails.principal_amount?.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex flex-col">
                    <div className="flex justify-between items-center">
                      <span className="text-blackColor font-lightPlus text-sm">
                        Down Amount
                      </span>
                      <span className="text-md font-mediumPlus text-blackColor">
                        {carDetails.down_payment_in_percentage}%
                      </span>
                    </div>
                    <span className="font-mediumPlus text-lg text-blackColor">
                      PKR {carDetails.down_payment?.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex flex-col">
                    <span className="text-blackColor font-lightPlus text-sm">Tenure</span>
                    <span className="font-mediumPlus text-blackColor">
                      {carDetails.formattedTenure}
                    </span>
                  </div>

                  <div className="flex flex-col">
                    <div className="flex justify-between items-center">
                      <span className="text-blackColor font-lightPlus text-sm">
                        Insurance
                      </span>
                      <span className="text-sm font-regularPlus text-blackColor">
                        {carDetails.insurance_rate_per_anum}% per Annum
                      </span>
                    </div>
                    <span className="font-mediumPlus text-lg mb-4 text-blackColor">
                      PKR{" "}
                      {carDetails.insurance_amount_per_anum?.toLocaleString()}
                    </span>
                  </div>
                  <div className="bg-black text-white py-2 px-3 rounded-2xl text-center">
                    <div className="flex flex-col items-center">
                      <span className="text-whiteText font-regular text-medium">
                        Monthly Installment
                      </span>
                      <span className="font-mediumPlus text-large">
                        PKR{" "}
                        {Math.round(
                          carDetails.one_installment_amount
                        )?.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        <h2 className="text-large text-blackColor font-mediumPlus mb-2 mx-4">
          Document Checklist
        </h2>

        <div className="space-y-4 mb-8 mx-4">
          {documents.map((doc) => (
            <div
              key={doc._id}
              className={`border rounded-lg p-4 ${doc.is_uploaded ? "border-green-600" : "border-red-600"
                }`}
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3
                    className={`text-sm font-mediumPlus ${doc.is_uploaded ? "text-green-600" : "text-[#f44437]"
                      }`}
                  >
                    {doc.label}
                  </h3>
                  <p
                    className={`text-xs mt-3 w-full font-lightPlus ${doc.is_uploaded ? "text-green-600" : "text-[#f44437]"
                      }`}
                  >
                    The meaning of ID CARD is a card bearing identifying
                    <br />
                    data (such as age or organizational membership)
                  </p>
                </div>
                {!doc.is_uploaded && (
                  <button
                    onClick={() => handleUpload(doc._id)}
                    disabled={uploadingId === doc._id}
                    className="p-2.5 rounded-lg text-[#f44437] -mt-8 border bg-[#dfdfdf]"
                  >
                    {uploadingId === doc._id ? (
                      <span className="material-symbols-outlined animate-spin text-blackColor text-w-5 h-5">
                        circle
                      </span>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                    )}
                  </button>
                )}
              </div>
              <div className="mt-3 text-right">
                <span
                  className={`inline-flex items-center gap-1 text-small px-1.5 font-lightPlus py-0.5   rounded-full ${doc.is_uploaded
                    ? "text-green-600 border border-green-600"
                    : "text-[#f44437] border border-red-600"
                    }`}
                >
                  <File className="w-3 h-3" />
                  {doc.is_uploaded ? "file uploaded" : "file not uploaded"}
                </span>
              </div>

            </div>
          ))}
        </div>

        {/* Added bottom navigation for non-finance bookings */}
        {isNonFinanceBooking && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-gray-300 py-3 px-4 flex justify-between items-center z-50">
            <span className="text-black text-[15px] font-regularPlus">Contact Us</span>
            <div className="flex space-x-8">
              <a
                href="tel:+1234567890"
                className="text-black hover:text-gray-700"
              >
                <svg xmlns="http://www.w3.org/2000/svg" height="22px" viewBox="0 -960 960 960" width="22px" fill="#666666"><path d="M763-145q-121-9-229.5-59.5T339-341q-86-86-136-194.5T144-765q-2-21 12.5-36.5T192-817h136q17 0 29.5 10.5T374-780l24 107q2 13-1.5 25T385-628l-97 98q20 38 46 73t58 66q30 30 64 55.5t72 45.5l99-96q8-8 20-11.5t25-1.5l107 23q17 5 27 17.5t10 29.5v136q0 21-16 35.5T763-145Z" /></svg>              </a>
              <a
                href="https://wa.me/+923218870220"
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-600 hover:text-green-700"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  className="fill-green-500"
                >
                  <path d="M12 2C6.486 2 2 6.486 2 12c0 2.065.623 3.977 1.688 5.573L2 22l4.561-1.661C8.029 21.374 9.954 22 12 22c5.514 0 10-4.486 10-10S17.514 2 12 2zm.001 18c-1.72 0-3.312-.499-4.656-1.354l-.334-.213-2.708.989.968-2.64-.22-.341C4.507 15.163 4 13.633 4 12c0-4.411 3.589-8 8.001-8C16.411 4 20 7.589 20 12s-3.589 8-7.999 8zm4.227-5.803c-.25-.125-1.471-.725-1.699-.807-.228-.083-.395-.125-.563.126-.167.25-.647.806-.793.973-.145.167-.292.188-.542.062-.25-.125-1.056-.388-2.011-1.238-.743-.663-1.245-1.483-1.391-1.732-.145-.25-.015-.386.11-.511.112-.112.25-.292.375-.437.125-.145.167-.25.25-.417.083-.167.042-.313-.021-.438-.063-.125-.562-1.354-.771-1.854-.204-.492-.41-.425-.563-.433l-.48-.009c-.167 0-.437.063-.666.292-.229.229-.875.855-.875 2.084s.896 2.419 1.021 2.585c.125.167 1.763 2.687 4.273 3.77.597.257 1.063.411 1.426.525.599.19 1.146.163 1.579.099.481-.072 1.471-.601 1.678-1.182.208-.583.208-1.083.146-1.183-.062-.1-.229-.167-.479-.292z" />
                </svg>



              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PrebookingsFinance;
