// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useParams } from "react-router-dom";
// import { Helmet } from "react-helmet";

// const SingleAd = () => {
//   const [singleAd, setSingleAd] = useState(null);
//   const { id } = useParams();

//   useEffect(() => {
//     axios
//       .get(`${import.meta.env.VITE_API}/ad/${id}`)
//       .then((res) => {
//         console.log("Fetched Ad:", res.data.ad);
//         setSingleAd(res.data.ad);
//       })
//       .catch((err) => {
//         console.error("Error fetching ad:", err);
//       });
//   }, [id]);

//   return (
//     <>
//       {/* Helmet for title and meta */}
//       <Helmet>
//         <title>{singleAd?.title || "Loading Ad..."}</title>
//         <meta
//           name="description"
//           content={
//             singleAd?.title
//               ? `Buy ${singleAd.title} | ${singleAd.year} | ${singleAd.km} km | Demand: PKR ${singleAd.demand}`
//               : "Explore vehicle details, price, and more."
//           }
//         />
//       </Helmet>

//       <div className="min-h-screen p-4">
//         {singleAd ? (
//           <div className="max-w-md mx-auto bg-white shadow-md rounded-lg overflow-hidden">
//             <img src={singleAd.images[0]} alt={singleAd.title} className="w-full h-64 object-cover" />
//             <div className="p-4">
//               <h1 className="text-xl font-semibold">{singleAd.title}</h1>
//               <p className="text-gray-600 mt-1">Ad ID: {singleAd._id}</p>
//               <p className="mt-2">Price: <strong>PKR {singleAd.demand.toLocaleString()}</strong></p>
//               <p className="text-sm text-gray-500 mt-1">Year: {singleAd.year} | KM Driven: {singleAd.km}</p>
//             </div>
//           </div>
//         ) : (
//           <p className="text-center text-gray-500">Loading ad details...</p>
//         )}
//       </div>
//     </>
//   );
// };

// export default SingleAd;git checkout -b meta-tags-seo

