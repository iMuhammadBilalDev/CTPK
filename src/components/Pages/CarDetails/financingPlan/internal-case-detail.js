// "use client"

// import { useState, useEffect, useCallback } from "react"
// import { useNavigate, useParams, useLocation } from "react-router-dom"
// import axios from "axios"
// import { ArrowLeft, Loader2, Heart, BadgeCheck } from "lucide-react"

// const InternalCaseDetail = () => {
//   const apiBaseUrl = process.env.REACT_APP_API_URL

//   const navigate = useNavigate()
//   const { caseId } = useParams()
//   const location = useLocation()

//   const [documents, setDocuments] = useState([])
//   const [caseDetails, setCaseDetails] = useState(null)
//   const [loading, setLoading] = useState(true)
//   const [uploadingId, setUploadingId] = useState(null)
//   const [error, setError] = useState(null)
//   const [scrolled, setScrolled] = useState(false)

//   useEffect(() => {
//     const handleScroll = () => setScrolled(window.scrollY > 10)
//     window.addEventListener("scroll", handleScroll)
//     return () => window.removeEventListener("scroll", handleScroll)
//   }, [])

//   const refreshToken = useCallback(async () => {
//     try {
//       const refreshToken = localStorage.getItem("refreshToken")
//       if (!refreshToken) {
//         navigate("/login")
//         return null
//       }

//       const response = await axios.post(`${apiBaseUrl}/api/auth/refresh`, {
//         refresh_token: refreshToken,
//       })

//       if (response.data.status === "success") {
//         localStorage.setItem("accessToken", response.data.payload.access_token)
//         return response.data.payload.access_token
//       }
//       throw new Error("Token refresh failed")
//     } catch (error) {
//       localStorage.removeItem("accessToken")
//       localStorage.removeItem("refreshToken")
//       navigate("/login")
//       return null
//     }
//   }, [navigate, apiBaseUrl])

//   const fetchFinanceCaseDetails = useCallback(
//     async (token) => {
//       try {
//         const caseResponse = await axios.get(`${apiBaseUrl}/api/finance/modify/case-status/${caseId}`, {
//           headers: { Authorization: `Bearer ${token}` },
//         })

//         if (caseResponse.data.status === "success") {
//           const caseData = caseResponse.data.payload
//           const docsResponse = await axios.get(`${apiBaseUrl}/api/finance/${caseId}/docs`, {
//             headers: { Authorization: `Bearer ${token}` },
//           })

//           if (docsResponse.data.status === "success") {
//             return {
//               caseDetails: caseData,
//               documents: docsResponse.data.payload.payload.documents || [],
//             }
//           }
//         }
//         throw new Error("Failed to fetch finance case details")
//       } catch (error) {
//         throw error
//       }
//     },
//     [caseId, apiBaseUrl],
//   )

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const token = await refreshToken()
//         if (!token) return

//         const data = await fetchFinanceCaseDetails(token)

//         setCaseDetails({
//           ...data.caseDetails,
//           ...data.caseDetails.finance_case_calculations,
//           formattedTenure:
//             data.caseDetails.finance_case_calculations.tnure >= 12
//               ? `${(data.caseDetails.finance_case_calculations.tnure / 12).toFixed(1)} Years or ${
//                   data.caseDetails.finance_case_calculations.tnure
//                 } Months`
//               : `${data.caseDetails.finance_case_calculations.tnure} Months`,
//         })

//         setDocuments(data.documents)
//       } catch (err) {
//         setError(err.message)
//       } finally {
//         setLoading(false)
//       }
//     }

//     fetchData()
//   }, [caseId, refreshToken, fetchFinanceCaseDetails])

//   const handleUpload = async (documentId) => {
//     const input = document.createElement("input")
//     input.type = "file"
//     input.accept = "application/pdf, image/*"

//     input.onchange = async (e) => {
//       const file = e.target.files[0]
//       if (!file) return

//       try {
//         setUploadingId(documentId)
//         setError(null)

//         const token = await refreshToken()
//         if (!token) return

//         const formData = new FormData()
//         formData.append("documentFile", file)
//         // Add the finance case ID to the form data to establish ownership
//         formData.append("finance_case_id", caseId)

//         const uploadResponse = await axios.put(`${apiBaseUrl}/api/document/modify/${documentId}`, formData, {
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "multipart/form-data",
//           },
//         })

//         if (uploadResponse.data.status !== "success") {
//           throw new Error("File upload failed")
//         }

//         // Refresh documents
//         const docsResponse = await axios.get(`${apiBaseUrl}/api/finance/${caseId}/docs`, {
//           headers: { Authorization: `Bearer ${token}` },
//         })
//         setDocuments(docsResponse.data.payload.payload.documents || [])
//       } catch (err) {
//         console.error("Upload error:", err)
//         setError(`File upload failed: ${err.message}`)
//       } finally {
//         setUploadingId(null)
//       }
//     }

//     input.click()
//   }

//   const handleBack = () => navigate(-1)

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center">
//         <Loader2 className="h-8 w-8 animate-spin text-black" />
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-whiteText flex flex-col">
//       <header className={`fixed top-0 w-full z-10 transition-all ${scrolled ? "bg-blackColor text-whiteText " : ""}`}>
//         <div className="max-w-md mx-auto p-4 flex items-center">
//           <button onClick={handleBack} className="mr-4 text-2xl  ">
//             <ArrowLeft className={`${scrolled ? "text-whiteText" : ""}`} />
//           </button>
//           <h1 className="text-2xl font-medium flex-1 truncate">
//             {caseDetails?.car_label || caseDetails?.ad_label || "Finance Case Details"}
//           </h1>

//           <button className={`${scrolled ? "bg-blackColor text-whiteText" : ""}`}>
//             <Heart />
//           </button>
//         </div>
//       </header>

//       <div className="pt-16 p-4 max-w-md mx-auto w-full">
//         {caseDetails && (
//           <div className=" w-full mb-6">
//             {caseDetails.images && (
//               <div className=" mb-4 overflow-hidden">
//                 <img
//                   src={`${apiBaseUrl}${caseDetails.images}`}
//                   alt={caseDetails.car_label || caseDetails.ad_label}
//                   className="w-full h-48 object-cover"
//                 />
//               </div>
//             )}

//             <div className="flex flex-col gap-1 mt-10 mb-0">
//               <div className="flex items-center gap-1 px-2 py-0.5 border border-green-600 rounded-full w-fit">
//                 <BadgeCheck className="w-3 h-3 text-green-600" />
//                 <span className="text-green-600 text-small font-medium">Verified</span>
//               </div>

//               <h2 className="text-lg font-semibold text-blackColor mb-4">
//                 {caseDetails.car_label || caseDetails.ad_label}
//               </h2>
//             </div>

//             <div className="space-y-2">
//               <div className="flex flex-col">
//                 <span className="text-blackColor text-sm">Principal Amount</span>
//                 <span className="font-semibold text-lg text-blackColor">
//                   PKR {caseDetails.principal_amount?.toLocaleString()}
//                 </span>
//               </div>

//               <div className="flex flex-col">
//                 <div className="flex justify-between items-center">
//                   <span className="text-blackColor text-base">Down Amount</span>
//                   <span className="text-sm font-medium text-blackColor">{caseDetails.down_payment_in_percentage}%</span>
//                 </div>
//                 <span className="font-semibold text-lg text-blackColor">
//                   PKR {caseDetails.down_payment_in_percentage_amount?.toLocaleString()}
//                 </span>
//               </div>

//               <div className="flex flex-col">
//                 <span className="text-blackColor text-base">Tenure</span>
//                 <span className="font-semibold text-blackColor">{caseDetails.formattedTenure}</span>
//               </div>

//               <div className="flex flex-col">
//                 <div className="flex justify-between items-center">
//                   <span className="text-blackColor text-base">Insurance</span>
//                   <span className="text-sm font-medium text-blackColor">{caseDetails.insurance_rate}% per Annum</span>
//                 </div>
//                 <span className="font-semibold text-lg text-blackColor">
//                   PKR {caseDetails.insurance_amount_per_anum?.toLocaleString()}
//                 </span>
//               </div>
//               <div className="bg-black text-white py-1.5 px-3 rounded-2xl text-center">
//                 <div className="flex flex-col items-center">
//                   <span className="text-whiteText text-xs">Monthly Installment</span>
//                   <span className="font-medium text-large">
//                     PKR {Math.round(caseDetails.one_installment_amount)?.toLocaleString()}
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         <h2 className="text-lg text-blackColor font-medium mb-4">Document Checklist</h2>

//         <div className="space-y-4 mb-8">
//           {documents.map((doc) => (
//             <div
//               key={doc._id}
//               className={`border rounded-lg p-4 ${doc.is_uploaded ? "border-green-600 " : "border-red-600"}`}
//             >
//               <div className="flex justify-between items-center">
//                 <div>
//                   <h3 className={`text-sm font-medium ${doc.is_uploaded ? "text-green-600" : "text-[#f44437]"}`}>
//                     {doc.label}
//                   </h3>
//                   <p className={`text-small mt-1 ${doc.is_uploaded ? "text-green-600" : "text-[#f44437]"}`}>
//                     {doc.description || "Please upload the required document."}
//                   </p>
//                 </div>
//                 {!doc.is_uploaded && (
//                   <button
//                     onClick={() => handleUpload(doc._id)}
//                     disabled={uploadingId === doc._id}
//                     className="p-2 rounded-lg text-[#f44437] border bg-[#dfdfdf]"
//                   >
//                     {uploadingId === doc._id ? (
//                       <Loader2 className="h-5 w-5 animate-spin" />
//                     ) : (
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         width="20"
//                         height="20"
//                         viewBox="0 0 24 24"
//                         fill="none"
//                         stroke="currentColor"
//                         strokeWidth="2"
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                       >
//                         <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
//                         <polyline points="17 8 12 3 7 8" />
//                         <line x1="12" y1="3" x2="12" y2="15" />
//                       </svg>
//                     )}
//                   </button>
//                 )}
//               </div>
//               <div className="mt-3 text-right">
//                 <span
//                   className={`text-xs px-2 py-0.5 rounded-full ${
//                     doc.is_uploaded ? " text-green-600 border border-green-600" : "text-[#f44437] border border-red-600"
//                   }`}
//                 >
//                   {doc.is_uploaded ? "file uploaded" : "file not uploaded"}
//                 </span>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   )
// }

// export default InternalCaseDetail
