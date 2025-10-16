"use client"

import { useState, useEffect, useCallback } from "react"
import { ArrowLeft } from "lucide-react"
import logo from "../../../assets/images/ctwhitebg.png"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import CameraSharpIcon from "@mui/icons-material/CameraSharp"

export default function ProfileUpdateScreen() {
  const apiBaseUrl = process.env.REACT_APP_API_URL
  const [username, setUsername] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [profileImage, setProfileImage] = useState(null)
  const [originalImage, setOriginalImage] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [isPopupOpen, setIsPopupOpen] = useState(false)
  const [previewImage, setPreviewImage] = useState(null)
  const navigate = useNavigate()

  // Token refresh function
  const refreshAccessToken = useCallback(async () => {
    const refreshToken = localStorage.getItem("refresh_token")
    if (!refreshToken) {
      return null
    }

    try {
      const response = await axios.post(`${apiBaseUrl}/api/auth/refresh`, {
        refreshToken: refreshToken,
      })

      if (response.data.status === "success") {
        const newAccessToken = response.data.payload.access_token
        localStorage.setItem("access_token", newAccessToken)
        return newAccessToken
      }
    } catch (error) {
      console.error("Token refresh failed:", error)
      return null
    }
    return null
  }, [apiBaseUrl])

  const handleLogout = useCallback(() => {
    localStorage.removeItem("access_token")
    localStorage.removeItem("refresh_token")
    localStorage.removeItem("userType")
    navigate("/login")
  }, [navigate])

  // API call with automatic token refresh
  const makeAuthenticatedRequest = useCallback(
    async (config) => {
      const accessToken = localStorage.getItem("access_token")

      if (!accessToken) {
        navigate("/login")
        return null
      }

      try {
        // First attempt with current token
        const response = await axios({
          ...config,
          headers: {
            ...config.headers,
            Authorization: `Bearer ${accessToken}`,
          },
        })
        return response
      } catch (error) {
        // If token expired, try to refresh
        if (error.response?.status === 401 || error.response?.status === 403) {
          console.log("Token expired, attempting refresh...")
          const newToken = await refreshAccessToken()

          if (newToken) {
            // Retry with new token
            try {
              const retryResponse = await axios({
                ...config,
                headers: {
                  ...config.headers,
                  Authorization: `Bearer ${newToken}`,
                },
              })
              return retryResponse
            } catch (retryError) {
              console.error("Request failed even after token refresh:", retryError)
              // Only logout if refresh also fails
              handleLogout()
              throw retryError
            }
          } else {
            // Refresh failed, logout
            handleLogout()
            throw error
          }
        } else {
          // Other errors, don't logout
          throw error
        }
      }
    },
    [navigate, refreshAccessToken, handleLogout],
  )

  useEffect(() => {
    const fetchUserProfile = async () => {
      const accessToken = localStorage.getItem("accessToken")

      // Check if token exists before making request
      if (!accessToken) {
        navigate("/login")
        return
      }

      try {
        setIsLoading(true)
        setError(null)

        const response = await makeAuthenticatedRequest({
          method: "GET",
          url: `${apiBaseUrl}/api/auth/profile`,
        })

        if (response && response.data.status === "success") {
          const userData = response.data.payload
          setUsername(userData.username || "")
          setPhoneNumber(userData.phone_number || "")
          if (userData.photo && userData.photo.img_path) {
            const imgUrl = userData.photo.img_path.startsWith("http")
              ? userData.photo.img_path
              : `${apiBaseUrl}${userData.photo.img_path}`
            setOriginalImage(imgUrl)
          }
        }
      } catch (error) {
        console.error("Error fetching profile:", error)
        // Only show error, don't logout unless it's auth related
        if (error.response?.status !== 401 && error.response?.status !== 403) {
          setError("Failed to load profile data")
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserProfile()
  }, [navigate, apiBaseUrl, makeAuthenticatedRequest])

  const handleImageSelect = (e) => {
    const file = e.target.files && e.target.files[0]
    if (file) {
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onload = (event) => {
        setPreviewImage(event.target.result)
        setProfileImage(event.target.result)
      }
      reader.readAsDataURL(file)
      setIsPopupOpen(false)
    }
  }

  const handleCameraCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      })

      const video = document.createElement("video")
      video.srcObject = stream
      video.play()

      const canvas = document.createElement("canvas")
      const context = canvas.getContext("2d")

      video.onloadedmetadata = () => {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight

        const cameraModal = document.createElement("div")
        cameraModal.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: black;
          z-index: 9999;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        `

        video.style.cssText = `
          max-width: 100%;
          max-height: 70vh;
          border-radius: 10px;
        `

        const captureBtn = document.createElement("button")
        captureBtn.textContent = "Capture"
        captureBtn.style.cssText = `
          margin-top: 20px;
          padding: 10px 20px;
          background: white;
          border: none;
          border-radius: 5px;
          font-size: 16px;
          cursor: pointer;
        `

        const closeBtn = document.createElement("button")
        closeBtn.textContent = "Close"
        closeBtn.style.cssText = `
          margin-top: 10px;
          padding: 10px 20px;
          background: #ff4444;
          color: white;
          border: none;
          border-radius: 5px;
          font-size: 16px;
          cursor: pointer;
        `

        captureBtn.onclick = () => {
          context.drawImage(video, 0, 0)
          canvas.toBlob(
            (blob) => {
              const file = new File([blob], "camera-capture.jpg", { type: "image/jpeg" })
              setSelectedFile(file)

              const reader = new FileReader()
              reader.onload = (event) => {
                setPreviewImage(event.target.result)
                setProfileImage(event.target.result)
              }
              reader.readAsDataURL(file)

              stream.getTracks().forEach((track) => track.stop())
              document.body.removeChild(cameraModal)
              setIsPopupOpen(false)
            },
            "image/jpeg",
            0.8,
          )
        }

        closeBtn.onclick = () => {
          stream.getTracks().forEach((track) => track.stop())
          document.body.removeChild(cameraModal)
          setIsPopupOpen(false)
        }

        cameraModal.appendChild(video)
        cameraModal.appendChild(captureBtn)
        cameraModal.appendChild(closeBtn)
        document.body.appendChild(cameraModal)
      }
    } catch (error) {
      console.error("Error accessing camera:", error)
      alert("Unable to access camera. Please check permissions or use gallery instead.")
      setIsPopupOpen(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const accessToken = localStorage.getItem("accessToken")
    if (!accessToken) {
      navigate("/login")
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      setSuccess(false)

      const formData = new FormData()
      formData.append("username", username)
      formData.append("phone_number", phoneNumber)
      if (selectedFile) formData.append("profileImage", selectedFile)

      const response = await makeAuthenticatedRequest({
        method: "PUT",
        url: `${apiBaseUrl}/api/auth/profile/update`,
        data: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })

      if (response && response.data.status === "success") {
        setSuccess(true)
        if (profileImage) setOriginalImage(profileImage)

        // Clear selected file after successful upload
        setSelectedFile(null)

        // Auto-hide success message after 3 seconds
        setTimeout(() => {
          setSuccess(false)
        }, 3000)
      }
    } catch (error) {
      console.error("Error updating profile:", error)
      if (error.response?.status !== 401 && error.response?.status !== 403) {
        setError(error.response?.data?.message || "Failed to update profile")
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoBack = () => navigate(-1)

  const handleImageClick = (e) => {
    e.preventDefault()
    setIsPopupOpen(true)
  }

  console.log("previewImage", previewImage)

  return (
    <div className="max-w-md mx-auto bg-whiteText p-4">
      <div className="flex items-center mb-6 space-x-8">
        <ArrowLeft className="w-6 h-6 mr-4 text-blackColor cursor-pointer" onClick={handleGoBack} />
        <h1 className="text-[19px] font-semiBoldPlus text-blackColor">Update Profile Details</h1>
      </div>

      <p className="text-blackColor text-medium font-regularPlus">
        Here you can update your public profile details on Car Trader Pk.
      </p>

      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          Profile updated successfully!
        </div>
      )}

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div
          className="w-full border border-blackColor rounded-xl p-4 flex items-center justify-between cursor-pointer mt-6"
          onClick={handleImageClick}
        >
          <div className="flex-1 min-w-0">
            <span className="font-poppins font-semiBoldPlus text-blackColor text-large">
              Update Your Profile Picture
            </span>
            <p className="text-sm font-lightPlus text-blackColor">
              Remember: Profile Picture on Car Trader PK is displayed publicly
            </p>
          </div>
          <div className="relative w-16 h-16 rounded-lg overflow-hidden shadow-2xl border-[1px] border-gray-200">
            {profileImage ? (
              <img src={profileImage || "/placeholder.svg"} alt="Profile" className="w-full h-full object-cover" />
            ) : originalImage ? (
              <img src={originalImage || "/placeholder.svg"} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="relative w-16 h-16 ml-auto">
                <img
                  src={logo || "/placeholder.svg"}
                  alt="Logo"
                  className="w-full h-full object-cover shadow-2xl rounded-lg"
                />
              </div>
            )}
            <span className="material-symbols-outlined absolute bottom-1 right-1 text-whiteText bg-blackColor rounded-full w-5 h-5 flex items-center justify-center text-[18px]">
              autorenew
            </span>
          </div>
        </div>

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

              {/* Gallery Option */}
              <label className="flex justify-between items-center w-full py-3 px-4 text-blackColor font-regularPlus text-[15px] rounded-lg transition mt-3 cursor-pointer hover:bg-gray-50">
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
                <input type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />
              </label>

              {/* Camera Option */}
              <button
                type="button"
                onClick={handleCameraCapture}
                className="flex justify-between items-center w-full py-3 px-4 text-blackColor font-regularPlus text-[15px] rounded-lg transition mt-3 hover:bg-gray-50"
              >
                <span>Camera</span>
                <CameraSharpIcon className="text-gray-700" style={{ fontSize: 26 }} />
              </button>

              {/* Cancel Option */}
              {/* <button
                type="button"
                onClick={() => setIsPopupOpen(false)}
                className="flex justify-center items-center w-full py-3 px-4 text-red-600 font-regularPlus text-[15px] rounded-lg transition mt-3 hover:bg-red-50"
              >
                Cancel
              </button> */}
            </div>
          </>
        )}

        <div className="relative mb-6 mt-6">
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="peer bg-transparent h-12 w-full pl-12 font-lightPlus pr-4 rounded-lg text-blackColor border border-blackColor placeholder-transparent focus:ring-blackColor focus:outline-none transition-all"
            placeholder="Enter your username"
            required
          />
          <label
            htmlFor="username"
            className="absolute left-10 -top-3 text-sm font-lightPlus text-blackColor bg-whiteText px-1 transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-blackColor peer-focus:-top-3 peer-focus:text-sm peer-focus:text-blackColor"
          >
            Username
          </label>
          <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="22px"
              viewBox="0 -960 960 960"
              width="22px"
              fill="currentColor"
              className="text-gray-500"
            >
              <path d="M480-480q-60 0-102-42t-42-102q0-60 42-102t102-42q60 0 102 42t42 102q0 60-42 102t-102 42ZM192-192v-96q0-23 12.5-43.5T239-366q55-32 116.29-49 61.29-17 124.5-17t124.71 17Q666-398 721-366q22 13 34.5 34t12.5 44v96H192Zm72-72h432v-24q0-5.18-3.03-9.41-3.02-4.24-7.97-6.59-46-28-98-42t-107-14q-55 0-107 14t-98 42q-5 4-8 7.72-3 3.73-3 8.28v24Zm216.21-288Q510-552 531-573.21t21-51Q552-654 530.79-675t-51-21Q450-696 429-674.79t-21 51Q408-594 429.21-573t51 21Zm-.21-72Zm0 360Z" />
            </svg>
          </span>
        </div>

        <div className="relative mb-6">
          <input
            type="tel"
            id="phone_number"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="peer bg-transparent h-12 w-full pl-12 pr-4 font-lightPlus rounded-lg text-blackColor border border-blackColor placeholder-transparent focus:ring-blackColor focus:outline-none transition-all"
            placeholder="Enter your phone number"
            required
          />
          <label
            htmlFor="phone_number"
            className="absolute left-10 -top-3 text-sm font-lightPlus text-blackColor bg-whiteText px-1 transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-blackColor peer-focus:-top-3 peer-focus:text-sm peer-focus:text-blackColor"
          >
            Phone Number
          </label>
          <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="20px"
              width="20px"
              viewBox="0 -960 960 960"
              fill="currentColor"
              className="text-gray-500"
            >
              <path d="M763-145q-121-9-229.5-59.5T339-341q-86-86-135.5-194T144-764q-2-21 12.29-36.5Q170.57-816 192-816h136q17 0 29.5 10.5T374-779l24 106q2 13-1.5 25T385-628l-97 98q20 38 46 73t57.97 65.98Q422-361 456-335.5q34 25.5 72 45.5l99-96q8-8 20-11.5t25-1.5l107 23q17 5 27 17.5t10 29.5v136q0 21.43-16 35.71Q784-143 763-145ZM255-600l70-70-17.16-74H218q5 38 14 73.5t23 70.5Zm344 344q35.1 14.24 71.55 22.62Q707-225 744-220v-90l-75-16-70 70ZM255-600Zm344 344Z" />
            </svg>
          </span>
        </div>

        <button
          type="submit"
          className={`w-full py-4 text-sm font-lightPlus rounded-full ${
            isLoading ? "bg-gray-100 text-white cursor-not-allowed" : "bg-black text-whiteText"
          }`}
          disabled={isLoading}
        >
          {isLoading ? "Update" : "Update"}
        </button>
      </form>
    </div>
  )
}
