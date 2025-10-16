// import React, { useState } from "react";
// import CarPictures from "./";

// const ParentComponent = () => {
//   const [selectedImages, setSelectedImages] = useState([]);

//   const handleImageUpload = (images) => {
//     setSelectedImages(images); // Update the state with the new array of images
//   };

//   const removeImage = (index) => {
//     const updatedImages = selectedImages.filter((_, i) => i !== index);
//     setSelectedImages(updatedImages);
//   };

//   const setCoverImage = (image) => {
//     // Logic to set the cover image
//     console.log("Cover image set:", image);
//   };

//   return (
//     <div>
//       <CarPictures
//         selectedImages={selectedImages}
//         handleImageUpload={handleImageUpload}
//         removeImage={removeImage}
//         setCoverImage={setCoverImage}
//       />
//     </div>
//   );
// };

// export default ParentComponent;