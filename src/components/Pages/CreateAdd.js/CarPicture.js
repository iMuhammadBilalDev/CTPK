
import { useState } from "react"
import { Trash2 } from "lucide-react"
import { FiCamera, FiRefreshCw } from "react-icons/fi"
import CameraSharpIcon from '@mui/icons-material/CameraSharp';
const CarPictures = ({ selectedImages, handleImageUpload, removeImage, setCoverImage }) => {
  const [isPopupOpen, setIsPopupOpen] = useState(false)
  const [imageOptionsPopup, setImageOptionsPopup] = useState(false)
  const [activeImageIndex, setActiveImageIndex] = useState(null)

  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      console.log("Camera opened", stream)
      alert("Camera feature is triggered! (Needs full implementation)")
      setIsPopupOpen(false)
    } catch (error) {
      console.error("Camera access denied", error)
    }
  }

  const openImageOptions = (index) => {
    setActiveImageIndex(index)
    setImageOptionsPopup(true)
  }

  const handleReplaceImage = (event) => {
    if (event.target.files.length > 0 && activeImageIndex !== null) {
      const newImage = event.target.files[0]

      // Instead of calling handleImageUpload, we'll directly call a new replaceImage function
      if (typeof removeImage === "function") {
        // First, remove the old image
        removeImage(activeImageIndex)

        // Then add the new image (we'll handle this in the parent)
        handleImageUpload({ target: { files: [newImage] } }, activeImageIndex)
      } else {
        console.error("removeImage is not a function")
      }

      setImageOptionsPopup(false)
    }
  }

  const handleSetCoverImage = (image) => {
    if (typeof setCoverImage === "function") {
      setCoverImage(image)
    } else {
      console.error("setCoverImage is not a function")
    }
    setImageOptionsPopup(false)
  }

  return (
    <div className="mt-4 pt-4">
      <div className="flex justify-between items-center">
        <h2 className="font-regularPlus text-[15px] text-blackColor">Add Car Pictures</h2>

      </div>
      <p className="text-medium font-lightPlus text-blackColor w-[60%] mt-2 break-words whitespace-normal">
        Select multiple clear photos for your advertisement
      </p>
      <button
        className="flex items-center justify-center border-[1px] border-blackColor rounded-full transition absolute right-4 px-12 -mt-8 py-3"
        onClick={() => setIsPopupOpen(true)}
      >
        <FiCamera size={16} className="text-black" />
      </button>
      <h1 className="text-[14px] font-regularPlus text-blackColor mt-3">Select Cover Photo</h1>



      {selectedImages.length > 0 ? (
        <div className="mt-4 grid grid-cols-3 gap-2">
          {selectedImages.map((image, index) => (
            <div key={index} className="relative">
              <img
                src={URL.createObjectURL(image) || "/placeholder.svg"}
                alt={`Car ${index + 1}`}
                className="w-full h-24 object-cover rounded-lg cursor-pointer"
                onClick={() => openImageOptions(index)}
              />
              <button
                className="absolute top-2 right-1 bg-[#545f71] p-0.5 text-xs shadow-sm"
                onClick={(e) => {
                  e.stopPropagation()
                  handleSetCoverImage(image)
                }}
              >
                <span className="text-whiteText">Cover</span>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center font-lightPlus text-blackColor mt-40 text-[15px]">You haven't selected any images yet</p>
      )}

      {/* Image Upload Popup */}
      {isPopupOpen && (
        <>
          <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={() => setIsPopupOpen(false)}></div>

          <div
            className="fixed bottom-0 left-0 right-0 bg-whiteText rounded-t-2xl p-5 shadow-lg transition-transform duration-300 z-50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <p className="text-[20px] text-blackColor font-regularPlus">Choose an option</p>
            </div>

            <label className="flex justify-between items-center w-full px-4 text-blackColor font-regularPlus text-[15px] rounded-lg transition mt-3 cursor-pointer">
              <span>Gallery</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="26px"
                viewBox="0 -960 960 960"
                width="26px"
                className="text-gray-700"
                fill="currentColor"
              >
                <path d="M216-144q-30 0-51-21.5T144-216v-528q0-29 21-50.5t51-21.5h528q30 0 51 21.5t21 50.5v528q0 29-21 50.5T744-144H216Zm48-144h432L552-480 444-336l-72-96-108 144Z" />
              </svg>
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
            </label>
            <button
              onClick={() => {
                setIsPopupOpen(false)
                openCamera()
              }}
              className="flex justify-between items-center w-full py-3 px-4 text-blackColor font-regularPlus text-[15px] rounded-lg transition mt-3"
            >
              <span>Camera</span>
              <CameraSharpIcon size={22} className="text-gray-700" />
            </button>
          </div>
        </>
      )}

      {/* Image Options Popup */}
      {imageOptionsPopup && (
        <>
          <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={() => setImageOptionsPopup(false)}></div>

          <div
            className="fixed bottom-0 left-0 right-0 bg-whiteText rounded-t-2xl p-5 shadow-lg transition-transform duration-300 z-50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <h1 className="text-large font-semibold text-blackColor">Choose an option</h1>
            </div>

            <label className="flex justify-between items-center w-full py-3 px-4 text-blackColor font-medium rounded-lg transition mt-3 cursor-pointer">
              <span>Replace Image</span>
              <FiRefreshCw size={22} className="text-blackColor" />
              <input type="file" accept="image/*" className="hidden" onChange={handleReplaceImage} />
            </label>

            {activeImageIndex !== null && (
              <button
                onClick={() => {
                  removeImage(activeImageIndex)
                  setImageOptionsPopup(false)
                }}
                className="flex justify-between items-center w-full py-3 px-4 text-blackColor font-medium rounded-lg transition mt-3"
              >
                <span>Discard</span>
                <Trash2 size={22} className="text-blackColor" />
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default CarPictures

