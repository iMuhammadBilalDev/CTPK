// "use client"

// import { useState, useEffect } from "react"
// import { useNavigate, useParams, useLocation } from "react-router-dom"
// import { ArrowLeft, Loader2, BadgeCheck } from "lucide-react"
// import axios from "axios"

// const PrebookingDetailScreen = () => {
//   const apiBaseUrl = process.env.REACT_APP_API_URL
//   const { bookingId } = useParams()
//   const location = useLocation()
//   const navigate = useNavigate()

//   const [bookingDetails, setBookingDetails] = useState(null)
//   const [documents, setDocuments] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [error, setError] = useState(null)
//   const [uploadingId, setUploadingId] = useState(null)
//   const [scrolled, setScrolled] = useState(false)

//   // Check if this is a finance case
//   const isFinanceCase =
//     location.state?.financeCaseType === "FinInternal" || location.state?.financeCaseType === "FinExternal"
//   const caseId = location.state?.caseId || bookingId

//   useEffect(() => {
//     const handleScroll = () => setScrolled(window.scrollY > 10)
//     window.addEventListener("scroll", handleScroll)
//     return () => window.removeEventListener("scroll", handleScroll)
//   }, [])

//   const refreshToken = async () => {
//     try {
//       const refreshToken = localStorage.getItem("refresh_token")
//       if (!refreshToken) {
//         navigate("/login")
//         return null
//       }

//       const response = await axios.post(`${apiBaseUrl}/api/auth/refresh`, {
//         refresh_token: refreshToken,
//       })

//       if (response.data.status === "success") {
//         localStorage.setItem("access_token", response.data.payload.access_token)
//         return response.data.payload.access_token
//       }
//       throw new Error("Token refresh failed")
//     } catch (error) {
//       console.error("Token refresh error:", error)
//       localStorage.removeItem("access_token")
//       localStorage.removeItem("refresh_token")
//       navigate("/login")
//       return null
//     }
//   }

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         setLoading(true)
//         setError(null)

//         let token = localStorage.getItem("access_token")
//         if (!token) {
//           token = await refreshToken()
//           if (!token) return
//         }

//         if (!token.startsWith("Bearer ")) {
//           token = `Bearer ${token}`
//         }

//         // Fetch booking details
//         let bookingResponse
//         if (isFinanceCase) {
//           bookingResponse = await axios.get(`${apiBaseUrl}/api/finance/modify/case-status/${caseId}`, {
//             headers: { Authorization: token },
//           })
//         } else {
//           bookingResponse = await axios.get(`${apiBaseUrl}/api/carbookings/non-finance/${bookingId}`, {
//             headers: { Authorization: token },
//           })
//         }

//         if (bookingResponse.data.status === "success") {
//           const data = bookingResponse.data.payload

//           // Format image path
//           let imagePath = null
//           if (data.images) {
//             if (typeof data.images === "string") {
//               // Handle string path - remove leading slashes and add base URL
//               const cleanPath = data.images.replace(/^\/+/, "")
//               imagePath = data.images.startsWith("//") ? `${apiBaseUrl}${data.images}` : `${apiBaseUrl}/${cleanPath}`
//             } else if (data.images.img_path) {
//               // Handle object with img_path
//               imagePath = `${apiBaseUrl}/${data.images.img_path.replace(/^\/+/, "")}`
//             }
//           }

//           setBookingDetails({
//             ...data,
//             formattedImage: imagePath,
//           })
//         } else {
//           throw new Error("Failed to fetch booking details")
//         }

//         // Fetch documents
//         let docsResponse
//         if (isFinanceCase) {
//           docsResponse = await axios.get(`${apiBaseUrl}/api/finance/${caseId}/docs`, {
//             headers: { Authorization: token },
//           })

//           if (docsResponse.data.status === "success") {
//             setDocuments(docsResponse.data.payload.payload.documents || [])
//           }
//         } else {
//           docsResponse = await axios.get(`${apiBaseUrl}/api/carbookings/docs/${bookingId}?documentType=NON_FINANCE`, {
//             headers: { Authorization: token },
//           })

//           if (docsResponse.data.status === "success") {
//             setDocuments(docsResponse.data.payload.documents || [])
//           }
//         }
//       } catch (err) {
//         console.error("Error fetching data:", err)
//         setError(err.message || "Failed to load booking details")
//       } finally {
//         setLoading(false)
//       }
//     }

//     fetchData()
//   }, [bookingId, caseId, isFinanceCase, apiBaseUrl, navigate])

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

//         let token = localStorage.getItem("access_token")
//         if (!token) {
//           token = await refreshToken()
//           if (!token) return
//         }

//         if (!token.startsWith("Bearer ")) {
//           token = `Bearer ${token}`
//         }

//         const formData = new FormData()

//         if (isFinanceCase) {
//           formData.append("documentFile", file)
//           formData.append("finance_case_id", caseId)

//           await axios.put(`${apiBaseUrl}/api/document/modify/${documentId}`, formData, {
//             headers: {
//               Authorization: token,
//               "Content-Type": "multipart/form-data",
//             },
//           })

//           // Refresh documents
//           const docsResponse = await axios.get(`${apiBaseUrl}/api/finance/${caseId}/docs`, {
//             headers: { Authorization: token },
//           })

//           if (docsResponse.data.status === "success") {
//             setDocuments(docsResponse.data.payload.payload.documents || [])
//           }
//         } else {
//           // Use the correct API endpoint for non-finance document upload
//           formData.append("carbookingid", bookingId)
//           formData.append("documentFile", file)

//           await axios.put(`${apiBaseUrl}/api/document/update/carbooking/nonfinance/${documentId}`, formData, {
//             headers: {
//               Authorization: token,
//               "Content-Type": "multipart/form-data",
//             },
//           })

//           // Refresh documents using the correct endpoint
//           const docsResponse = await axios.get(
//             `${apiBaseUrl}/api/carbookings/docs/${bookingId}?documentType=NON_FINANCE`,
//             {
//               headers: { Authorization: token },
//             },
//           )

//           if (docsResponse.data.status === "success") {
//             setDocuments(docsResponse.data.payload.documents || [])
//           }
//         }
//       } catch (err) {
//         console.error("Upload error:", err)
//         setError("File upload failed: " + (err.message || "Unknown error"))
//       } finally {
//         setUploadingId(null)
//       }
//     }

//     input.click()
//   }

//   const handleBack = () => navigate(-1)

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-white flex items-center justify-center">
//         <Loader2 className="h-8 w-8 animate-spin text-black" />
//       </div>
//     )
//   }

//   if (error) {
//     return (
//       <div className="min-h-screen bg-white p-4 flex flex-col items-center justify-center">
//         <p className="text-red-500 mb-4">{error}</p>
//         <button onClick={handleBack} className="px-4 py-2 bg-black text-white rounded-lg">
//           Go Back
//         </button>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-white flex flex-col">
//       <header
//         className={`fixed top-0 w-full z-10 transition-all ${scrolled ? "bg-black text-white" : "bg-white text-black"}`}
//       >
//         <div className="max-w-md mx-auto p-4 flex items-center">
//           <button onClick={handleBack} className="mr-4">
//             <ArrowLeft className={`${scrolled ? "text-white" : "text-black"}`} />
//           </button>
//           <h1 className="text-xl font-medium flex-1 truncate">{bookingDetails?.car_label || "Booking Details"}</h1>
//         </div>
//       </header>

//       <div className="pt-16 max-w-md mx-auto w-full">
//         {bookingDetails && (
//           <div className="w-full mb-6">
//             <div className="mb-4 overflow-hidden">
//               {bookingDetails.formattedImage ? (
//                 <img
//                   src={bookingDetails.formattedImage || "/placeholder.svg"}
//                   alt={bookingDetails.car_label}
//                   className="w-full h-72 object-cover"
//                   onError={(e) => {
//                     e.target.src = "/placeholder.svg?height=300&width=400"
//                   }}
//                 />
//               ) : (
//                 <div className="w-full h-72 bg-gray-200 flex items-center justify-center">
//                   <span className="text-gray-500">No image available</span>
//                 </div>
//               )}
//             </div>

//             <div className="flex flex-col gap-1 mt-6 mb-0 mx-4">
//               <div className="flex items-center gap-1 px-2 py-0.5 border border-green-600 rounded-full w-fit">
//                 <BadgeCheck className="w-3 h-3 text-green-600" />
//                 <span className="text-green-600 text-sm font-medium">{bookingDetails.case_status || "Verified"}</span>
//               </div>

//               <h2 className="text-lg font-semibold text-black mb-4">{bookingDetails.car_label}</h2>
//             </div>

//             <div className="space-y-4 mx-4">
//               {!isFinanceCase && (
//                 <>
//                   <div className="flex flex-col">
//                     <span className="text-black text-sm">Advance Amount</span>
//                     <span className="font-semibold text-lg text-black">
//                       PKR {bookingDetails.advance_amount?.toLocaleString()}
//                     </span>
//                   </div>

//                   <div className="flex flex-col">
//                     <span className="text-black text-sm">Expected Delivery Date</span>
//                     <span className="font-semibold text-lg text-black">
//                       {bookingDetails.expected_delivery_date
//                         ? new Date(bookingDetails.expected_delivery_date).toLocaleDateString()
//                         : "N/A"}
//                     </span>
//                   </div>

//                   {bookingDetails.delivery_point && (
//                     <div className="flex flex-col">
//                       <span className="text-black text-sm">Delivery Point</span>
//                       <span className="font-semibold text-lg text-black">
//                         {Array.isArray(bookingDetails.delivery_point)
//                           ? bookingDetails.delivery_point.join(", ")
//                           : bookingDetails.delivery_point}
//                       </span>
//                     </div>
//                   )}
//                 </>
//               )}

//               {isFinanceCase && (
//                 <>
//                   <div className="flex flex-col">
//                     <span className="text-black text-sm">Principal Amount</span>
//                     <span className="font-semibold text-lg text-black">
//                       PKR {bookingDetails.principal_amount?.toLocaleString()}
//                     </span>
//                   </div>

//                   <div className="flex flex-col">
//                     <div className="flex justify-between items-center">
//                       <span className="text-black text-base">Down Amount</span>
//                       <span className="text-sm font-medium text-black">
//                         {bookingDetails.down_payment_in_percentage}%
//                       </span>
//                     </div>
//                     <span className="font-semibold text-lg text-black">
//                       PKR {bookingDetails.down_payment?.toLocaleString()}
//                     </span>
//                   </div>

//                   <div className="flex flex-col">
//                     <span className="text-black text-base">Tenure</span>
//                     <span className="font-semibold text-black">{bookingDetails.tnure} Months</span>
//                   </div>

//                   <div className="bg-black text-white py-2 px-3 rounded-2xl text-center">
//                     <div className="flex flex-col items-center">
//                       <span className="text-white text-medium">Monthly Installment</span>
//                       <span className="font-medium text-large">
//                         PKR {Math.round(bookingDetails.one_installment_amount)?.toLocaleString()}
//                       </span>
//                     </div>
//                   </div>
//                 </>
//               )}
//             </div>
//           </div>
//         )}

//         <h2 className="text-lg text-black font-medium mb-4 mx-4">Document Checklist</h2>

//         <div className="space-y-4 mb-8 mx-4">
//           {documents.length > 0 ? (
//             documents.map((doc) => (
//               <div
//                 key={doc._id}
//                 className={`border rounded-lg p-4 ${doc.is_uploaded ? "border-green-600" : "border-red-600"}`}
//               >
//                 <div className="flex justify-between items-center">
//                   <div>
//                     <h3 className={`text-sm font-medium ${doc.is_uploaded ? "text-green-600" : "text-[#f44437]"}`}>
//                       {doc.label}
//                     </h3>
//                     <p className={`text-xs mt-3 ${doc.is_uploaded ? "text-green-600" : "text-[#f44437]"}`}>
//                       {doc.description || "Upload the required document for verification"}
//                     </p>
//                   </div>
//                   {!doc.is_uploaded && (
//                     <button
//                       onClick={() => handleUpload(doc._id)}
//                       disabled={uploadingId === doc._id}
//                       className="p-2 rounded-lg text-[#f44437] border bg-[#dfdfdf]"
//                     >
//                       {uploadingId === doc._id ? (
//                         <Loader2 className="h-5 w-5 animate-spin" />
//                       ) : (
//                         <svg
//                           xmlns="http://www.w3.org/2000/svg"
//                           width="20"
//                           height="20"
//                           viewBox="0 0 24 24"
//                           fill="none"
//                           stroke="currentColor"
//                           strokeWidth="2"
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                         >
//                           <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
//                           <polyline points="17 8 12 3 7 8" />
//                           <line x1="12" y1="3" x2="12" y2="15" />
//                         </svg>
//                       )}
//                     </button>
//                   )}
//                 </div>
//                 <div className="mt-3 text-right">
//                   <span
//                     className={`text-xs px-2 py-0.5 rounded-full ${
//                       doc.is_uploaded
//                         ? "text-green-600 border border-green-600"
//                         : "text-[#f44437] border border-red-600"
//                     }`}
//                   >
//                     {doc.is_uploaded ? "file uploaded" : "file not uploaded"}
//                   </span>
//                 </div>
//               </div>
//             ))
//           ) : (
//             <div className="text-center py-4">
//               <p className="text-gray-500">No documents required</p>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   )
// }

// export default PrebookingDetailScreen
