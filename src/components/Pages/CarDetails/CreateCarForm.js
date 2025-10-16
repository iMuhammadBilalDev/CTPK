// "use client"

// import { useState } from "react"

// export default function CreateCarForm({ onCancel, onSave }) {
//   const [carDetails, setCarDetails] = useState({
//     make: "",
//     model: "",
//     year: "",
//     price: "",
//   })

//   const handleChange = (e) => {
//     const { name, value } = e.target
//     setCarDetails({ ...carDetails, [name]: value })
//   }

//   const handleSubmit = (e) => {
//     e.preventDefault()
//     onSave(carDetails)
//   }

//   return (
//     <div className="flex flex-col p-4">
//       <h2 className="text-xl font-semibold mb-4">Create Car Details</h2>
//       <form onSubmit={handleSubmit} className="flex flex-col gap-4">
//         <input
//           type="text"
//           name="make"
//           placeholder="Make"
//           value={carDetails.make}
//           onChange={handleChange}
//           className="border p-2 rounded"
//         />
//         <input
//           type="text"
//           name="model"
//           placeholder="Model"
//           value={carDetails.model}
//           onChange={handleChange}
//           className="border p-2 rounded"
//         />
//         <input
//           type="text"
//           name="year"
//           placeholder="Year"
//           value={carDetails.year}
//           onChange={handleChange}
//           className="border p-2 rounded"
//         />
//         <input
//           type="text"
//           name="price"
//           placeholder="Price"
//           value={carDetails.price}
//           onChange={handleChange}
//           className="border p-2 rounded"
//         />
//         <div className="flex justify-end gap-4">
//           <button type="button" onClick={onCancel} className="bg-gray-200 text-blackColor py-2 px-4 rounded">
//             Cancel
//           </button>
//           <button type="submit" className="bg-blackColor text-whiteText py-2 px-4 rounded">
//             Save
//           </button>
//         </div>
//       </form>
//     </div>
//   )
// }
