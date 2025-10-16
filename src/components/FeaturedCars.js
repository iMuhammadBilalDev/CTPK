"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router"
import {
  cacheData,
  getCachedData,
  getImageData,
  resizeAndCacheImage,
  getPlaceholderImage,
} from "../services/cacheService"
import useOnlineStatus from "../hooks/useOnlineStatus"

const FeaturedCar = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL
  const [bannerData, setBannerData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [imageSrc, setImageSrc] = useState(null)
  const [imageLoading, setImageLoading] = useState(true)
  const navigate = useNavigate()
  const isOnline = useOnlineStatus()

  useEffect(() => {
    const fetchBannerData = async () => {
      try {
        // Get placeholder image
        const placeholder = getPlaceholderImage()
        setImageSrc(placeholder)

        // Try to get cached data first
        const cachedBanner = getCachedData("featured_car_banner")
        const cachedImageData = getImageData("featured_car_image_data")

        if (cachedBanner) {
          setBannerData(cachedBanner)

          if (cachedImageData) {
            setImageSrc(cachedImageData)
            setImageLoading(false)
          }

          setLoading(false)
        }

        // Only fetch fresh data if online
        if (isOnline) {
          try {
            const response = await fetch(`${apiBaseUrl}/api/prebookings-banner/live`)
            const data = await response.json()

            if (data.status === "success") {
              setBannerData(data.payload)
              cacheData("featured_car_banner", data.payload)

              // Cache the image as base64
              if (data.payload.img_path) {
                const imageUrl = `${apiBaseUrl}${data.payload.img_path}`

                // Resize and cache the image
                const dataUrl = await resizeAndCacheImage(imageUrl, "featured_car_image_data")
                if (dataUrl) {
                  setImageSrc(dataUrl)
                }
              }
            } else {
              if (!cachedBanner) {
                setError("Failed to fetch banner data")
              }
            }
          } catch (fetchError) {
            console.error("Error fetching banner data:", fetchError)
            if (!cachedBanner) {
              setError("Error fetching banner data")
            }
          }
        }
      } catch (err) {
        console.error("Error in fetchBannerData:", err)
        if (!getCachedData("featured_car_banner")) {
          setError("Error loading banner data")
        }
      } finally {
        setLoading(false)
        setImageLoading(false)
      }
    }

    fetchBannerData()
  }, [apiBaseUrl, isOnline])

  if (loading) {
    return (
     <div className="flex justify-center items-center text-center py-4 bg-gray-200">
  <span className="material-symbols-outlined animate-spin text-blackColor text-[24px]">
    circle
  </span>
</div>

    )
  }

  if (error && !bannerData) {
    return <div className="text-center py-4 text-red-500">{error}</div>
  }

  if (!bannerData) {
    return null
  }

  const handleClick = () => {
    navigate("/choosePrebookingCars")
  }

  return (
    <div
      className="bg-whiteText rounded-xl shadow-sm overflow-hidden flex max-w-lg mx-auto cursor-pointer"
      onClick={handleClick}
    >
      <div className="w-2/4 min-h-[100px] bg-gray-100 rounded-l-2xl">
        {imageLoading ? (
          <div className="w-full h-full flex items-center justify-center bg-gray-200 rounded-l-xl">
            <div className="w-full h-full flex items-center justify-center bg-gray-200">
              <span className="material-symbols-outlined animate-spin text-blackColor text-[24px]">
                circle
              </span>
            </div>
          </div>
        ) : (
          <img
            src={imageSrc || getPlaceholderImage()}
            alt={bannerData.title}
            className="w-full h-full object-cover rounded-l-2xl"
            onError={(e) => {
              e.target.onerror = null
              e.target.src = getPlaceholderImage()
            }}
          />
        )}
      </div>

      <div className="w-2/4 p-4 flex flex-col justify-center px-2">
        <h2 className="text-[#f44336] font-mediumPlus text-large -mt-2">{bannerData.title}</h2>
        <p className="text-[#000000] font-poppins text-sm whitespace-pre-wrap">{bannerData.description}</p>
        <p className="text-iconColor text-xs mt-2">Book Now before Offer Ends</p>

        <button className="mt-3 bg-blackColor text-whiteText px-5 py-3 rounded-full text-xs">Book Now!</button>

        <p className="text-blackColor text-xs text-center mt-2">Terms & Condition Apply*</p>
      </div>
    </div>
  )
}

export default FeaturedCar
