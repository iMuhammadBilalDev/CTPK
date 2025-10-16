"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router"
import { FaUser, FaPhone } from "react-icons/fa"
import { ArrowLeft } from "lucide-react"
import axios from "axios"
import { useAuth } from "../../components/Protected/UseAuth"

const SignupGoogle = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL
  const [username, setUsername] = useState("")
  const [phone, setPhone] = useState("")
  const [errors, setErrors] = useState({
    username: "",
    phone: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [apiError, setApiError] = useState("")
  const [userEmail, setUserEmail] = useState("")
  const [location, setLocation] = useState({
    latitude: "",
    longitude: ""
  })

  const navigate = useNavigate()
  const { login } = useAuth()

  useEffect(() => {
    const email = localStorage.getItem("googleUserEmail")
    const name = localStorage.getItem("googleUserName")
    const idToken = localStorage.getItem("googleIdToken")
    const accessToken = localStorage.getItem("googleAccessToken")

    if (!idToken || !accessToken) {
      navigate("/login")
      return
    }

    if (email) setUserEmail(email)
    if (name) {
      setUsername(name)
    } else if (email) {
      setUsername(email.split("@")[0])
    }

    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString()
          })
        },
        () => {
          setLocation({
            latitude: "31.5523072", // Default coordinates (Lahore)
            longitude: "74.4095744"
          })
        }
      )
    } else {
      setLocation({
        latitude: "31.5523072",
        longitude: "74.4095744"
      })
    }
  }, [navigate])

  const handleBack = () => {
    // Clear stored Google auth data
    localStorage.removeItem("googleIdToken")
    localStorage.removeItem("googleAccessToken")
    localStorage.removeItem("googleUserEmail")
    localStorage.removeItem("googleUserName")
    localStorage.removeItem("userType")
    navigate("/login")
  }

  const validatePhone = (phone) => {
    const regex = /^[0-9]{10,15}$/
    return regex.test(phone)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setApiError("")

    // Validate inputs
    const newErrors = {
      username: !username.trim() ? "Username is required" :
        username.length < 3 ? "Username must be at least 3 characters" : "",
      phone: !phone.trim() ? "Phone number is required" :
        !validatePhone(phone) ? "Please enter a valid phone number (10-15 digits)" : ""
    }

    setErrors(newErrors)

    if (newErrors.username || newErrors.phone) {
      return
    }

    setIsSubmitting(true)

    try {
      // Get tokens from localStorage
      const idToken = localStorage.getItem("googleIdToken")
      const accessToken = localStorage.getItem("googleAccessToken")

      if (!idToken || !accessToken) {
        throw new Error("Authentication tokens missing. Please try signing in again.")
      }

      // Prepare payload according to API requirements
      const payload = {
        username: username.trim(),
        phone_number: phone.trim(),
        is_g_auth: true,
        latitude: location.latitude,
        longitude: location.longitude,
        id_token: "default",
        oauth_access_token: accessToken,
        oauth_refresh_token: accessToken, // Using same token as refresh token
        refType: "Individual",
      }

      const response = await axios.post(
        `${apiBaseUrl}/api/auth/google/register`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      )

      if (response.data.status === "success") {
        const { access_token, refresh_token, refType } = response.data.payload

        // Login user and store tokens
        login(access_token, refresh_token)
        localStorage.setItem("accessToken", access_token)
        localStorage.setItem("refreshToken", refresh_token)
        localStorage.setItem("userType", refType)

        // Clear Google auth data
        localStorage.removeItem("googleIdToken")
        localStorage.removeItem("googleAccessToken")
        localStorage.removeItem("googleUserEmail")
        localStorage.removeItem("googleUserName")

        // Redirect to home
        navigate("/")
      } else {
        throw new Error(response.data.message || "Registration failed")
      }
    } catch (error) {
      console.error("Registration error:", error)

      let errorMessage = "Registration failed. Please try again."

      if (error.response?.data) {
        const errorData = error.response.data

        if (errorData.message?.includes("already exists")) {
          errorMessage = `An account with ${userEmail} already exists. Please login.`
        } else if (errorData.message?.includes("phone_number")) {
          errorMessage = "Please enter a valid phone number."
          setErrors(prev => ({ ...prev, phone: "Invalid phone number format" }))
        } else if (errorData.message) {
          errorMessage = errorData.message
        }
      } else if (error.message) {
        errorMessage = error.message
      }

      setApiError(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white px-6 py-5 font-sans">
      <div className="w-full max-w-md mx-auto">
        <button
          className="flex items-center font-semibold text-blackColor mb-4 gap-x-6"
          onClick={handleBack}
        >
          <ArrowLeft className="text-blackColor" />
          <span className="text-[20px] text-semibold text-blackColor">Individual Account</span>
        </button>

        <h1 className="text-[22px] font-mediumPlus text-blackColor leading-snug mb-3  py-4">
          Create an Individual Account for Car Trader PK.
        </h1>
        <p
          className="text-[14px] text-blackColor font-normal mt-1"
          style={{ wordSpacing: "2px" }}
        >
          Welcome! Please enter your details.
        </p>

        {apiError && (
          <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            <p className="text-sm">{apiError}</p>
            {apiError.includes("already exists") && (
              <button
                onClick={() => navigate("/login")}
                className="mt-2 text-blue-600 hover:underline text-sm font-medium"
              >
                Go to Login Page
              </button>
            )}
          </div>
        )}

        <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
          <div className="relative">
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={`peer bg-transparent h-12 w-full pl-12 pr-4 rounded-lg text-blackColor placeholder-transparent ring-1 focus:ring-2 ${errors.username
                ? "border-[#b3261e] ring-[#b3261e] focus:ring-[#b3261e]"
                : "ring-blackColor focus:ring-blackColor"
                } focus:outline-none transition-all`}
              placeholder="Enter your username"
            />
            <label
              htmlFor="username"
              className="absolute left-10 -top-3 text-sm text-black bg-whiteText px-1 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-placeholderColor peer-focus:-top-3 peer-focus:text-sm peer-focus:text-blackColor"
            >
              Username
            </label>
            <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-iconColor">
              <FaUser size={14} />
            </span>
            {errors.username && (
              <p className="absolute -bottom-5 left-0 text-[#b3261e] text-xs pl-3">{errors.username}</p>
            )}
          </div>

          <div className="relative">
            <input
              type="tel"
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              className={`peer bg-transparent h-12 w-full pl-12 pr-4 rounded-lg text-blackColor placeholder-transparent ring-1 focus:ring-2 ${errors.phone
                ? "border-[#b3261e] ring-[#b3261e] focus:ring-[#b3261e]"
                : "ring-blackColor focus:ring-blackColor"
                } focus:outline-none transition-all`}
              placeholder="Enter your phone number"
              maxLength="15"
            />
            <label
              htmlFor="phone"
              className="absolute left-10 -top-3 text-sm text-blackColor bg-whiteText px-1 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-placeholderColor peer-focus:-top-3 peer-focus:text-sm peer-focus:text-black"
            >
              Phone Number
            </label>
            <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-iconColor">
              <FaPhone size={14} className="mr-3" style={{ transform: "rotate(90deg)" }} />
            </span>
            {errors.phone && (
              <p className="absolute -bottom-5 left-0 text-[#b3261e] text-xs pl-3">{errors.phone}</p>
            )}
          </div>

          <div className="mt-12">
            <button
              type="submit"
              className="w-full bg-blackColor text-whiteText text-sm py-4 rounded-full transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Sign Up" : "Sign Up"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default SignupGoogle