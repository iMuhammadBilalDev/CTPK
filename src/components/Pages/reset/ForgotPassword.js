"use client"

import { useState, useEffect } from "react"
import { useNavigate, useLocation } from "react-router"
import logo from "../../../assets/images/ctwhitebg.png"
import OTPVerification from "../../Pages/Otp"

const OTP_EXPIRY_MINUTES = 5 // OTP validity duration in minutes

export default function ForgotScreen() {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  // Router hooks and state initialization
  const location = useLocation()
  const navigate = useNavigate()

  // State management
  const [otpData, setOtpData] = useState(location.state?.otpData || {}) // Stores OTP data from previous screen
  const [email] = useState(otpData.email || "") // User's email (read-only)
  const [password, setPassword] = useState("") // New password input
  const [showOTPScreen, setShowOTPScreen] = useState(false) // Controls which screen to show
  const [isSubmitting, setIsSubmitting] = useState(false) // Form submission state
  const [error, setError] = useState("") // Error messages
  const [otpExpired, setOtpExpired] = useState(false) // Tracks OTP expiration

  // Effect to check OTP expiration on component mount
  useEffect(() => {
    if (otpData.timestamp) {
      const now = Date.now()
      const expiryTime = otpData.timestamp + (OTP_EXPIRY_MINUTES * 60 * 1000)
      if (now > expiryTime) {
        setOtpExpired(true)
        setError("OTP session expired. Please request a new OTP.")
      }
    }
  }, [otpData])

  // Handles the actual password reset API call
  const handlePasswordReset = async (otpCode) => {
    if (otpExpired) {
      setError("OTP session expired. Please request a new OTP.")
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      // Convert OTP array to string and then to number
      const otpString = otpCode.join("")
      const otpNumber = Number(otpString)

      // Validate OTP format
      if (!/^\d{6}$/.test(otpString)) {
        throw new Error("OTP must be exactly 6 digits")
      }

      // Check if OTP session is still valid
      if (!otpData.otp_id) {
        throw new Error("OTP session expired. Please request a new OTP.")
      }

      // Validate password is entered
      if (!password) {
        throw new Error("Please enter a new password")
      }

      // Prepare API request payload
      const requestPayload = {
        email: email,
        password: password,
        otp: otpNumber,
        otp_id: otpData.otp_id,
        latitude: otpData.latitude || "0", // Default if not provided
        longitude: otpData.longitude || "0", // Default if not provided
      }

      // Make API call to forgot password
      const resetResponse = await fetch(`${apiBaseUrl}/api/auth/forgetpassword`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestPayload),
      })

      const resetData = await resetResponse.json()

      // Handle API errors
      if (!resetResponse.ok) {
        throw new Error(resetData.message || resetData.payload?.message || "Password reset failed")
      }

      // On success, navigate to login with success message
      if (resetData.status === "success") {
        navigate("/login", {
          state: {
            message: resetData.payload?.message || "Password reset successful. Please login with your new password.",
          },
        })
      } else {
        throw new Error(resetData.message || "Password reset failed")
      }
    } catch (err) {
      // Handle specific OTP-related errors
      if (err.message.includes("expired") || err.message.includes("invalid")) {
        setOtpExpired(true)
      }
      setError(err.message || "An error occurred. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Wrapper function for OTP verification
  const handleOTPVerification = (otp) => {
    handlePasswordReset(otp)
  }

  // Handles form submission before showing OTP screen
  const handleSubmit = (e) => {
    e.preventDefault()

    if (otpExpired) {
      setError("OTP session expired. Please request a new OTP.")
      return
    }

    if (!password) {
      setError("Please enter a new password")
      return
    }

    // Proceed to OTP screen if validation passes
    setShowOTPScreen(true)
  }

  // Handles requesting a new OTP
  const handleRequestNewOTP = async () => {
    setIsSubmitting(true)
    setError("")

    try {
      // API call to request new OTP
      const response = await fetch(`${apiBaseUrl}/api/auth/resetpassword/otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      // Handle API errors
      if (!response.ok) {
        throw new Error(data.message || "Failed to send new OTP")
      }

      // Update OTP data with new OTP information
      if (data.status === "success") {
        setOtpData({
          email: email,
          otp_id: data.payload?.otp_id || data.otp_id,
          latitude: otpData.latitude,
          longitude: otpData.longitude,
          timestamp: Date.now() // Reset expiration timer
        })
        setOtpExpired(false)
        setError("")
      }
    } catch (err) {
      setError(err.message || "Failed to request new OTP")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Render OTP screen if showOTPScreen is true
  if (showOTPScreen) {
    return (
      <OTPVerification
        onVerify={handleOTPVerification}
        isSubmitting={isSubmitting}
        error={error}
        otpExpired={otpExpired}
        onRequestNewOTP={handleRequestNewOTP}
      />
    )
  }

  // Main password reset form
  return (
    <div className="flex flex-col items-center justify-center w-full max-w-md mx-auto bg-whiteText p-6 rounded-lg min-h-screen">
      {/* Header with logo */}
      <div className="">
        <div className="flex items-center justify-center ">
          <img src={logo || "/placeholder.svg"} alt="CAR TRADER logo" className="w-64 h-64" />
        </div>
      </div>

      {/* Password Reset Form */}
      <form onSubmit={handleSubmit} className="w-full space-y-4 flex flex-col items-center">
        <div className="w-full">
          {/* Email Display (read-only) */}
          <div className="relative mb-4">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="20px"
                viewBox="0 -960 960 960"
                width="18px"
                fill="currentColor"
                className="text-gray-500 font-lightPlus"
              >
                <path d="M168-192q-29 0-50.5-21.5T96-264v-432q0-29 21.5-50.5T168-768h624q30 0 51 21.5t21 50.5v432q0 29-21 50.5T792-192H168Zm312-240 312-179v-85L480-517 168-696v85l312 179Z" />
              </svg>
            </div>
            <input
              type="email"
              value={email}
              className="peer bg-transparent h-12 w-full font-lightPlus pl-12 pr-4 rounded-lg text-blackColor ring-1 focus:ring-2 ring-blackColor focus:ring-blackColor focus:outline-none disabled:bg-gray-50 disabled:cursor-not-allowed transition-all"
              placeholder="Enter your email"
              disabled
            />
            <label className="absolute left-10 top-0 font-lightPlus -translate-y-1/2 bg-whiteText px-1 text-xs text-blackColor transition-all peer-placeholder-shown:top-6 peer-placeholder-shown:text-sm peer-placeholder-shown:text-blackColor peer-focus:top-0 peer-focus:text-xs peer-focus:text-blackColor">
              Email
            </label>
          </div>

          {/* New Password Input */}
          <div className="relative mb-2">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="20px"
                viewBox="0 -960 960 960"
                width="18px"
                fill="currentColor"
                className="text-gray-500 font-lightPlus"
              >
                <path d="M96-240v-72h768v72H96Zm43-236-62-36 29-50H48v-72h58l-29-50 62-36 29 50 29-50 62 36-29 50h58v72h-58l29 50-62 36-29-50-29 50Zm312 0-62-36 29-50h-58v-72h58l-29-50 62-36 29 50 29-50 62 36-29 50h58v72h-58l29 50-62 36-29-50-29 50Zm312 0-62-36 29-50h-58v-72h58l-29-50 62-36 29 50 29-50 62 36-29 50h58v72h-58l29 50-62 36-29-50-29 50Z" />
              </svg>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="peer bg-transparent h-12 w-full font-lightPlus pl-12 pr-4 rounded-lg text-blackColor ring-1 focus:ring-2 ring-blackColor focus:ring-blackColor focus:outline-none transition-all"
              placeholder=" "
              disabled={isSubmitting}
            />
            <label className="absolute left-12 top-0 -translate-y-1/2 font-lightPlus bg-whiteText px-1 text-xs text-blackColor transition-all peer-placeholder-shown:top-6 peer-placeholder-shown:text-sm peer-placeholder-shown:text-blackColor peer-focus:top-0 peer-focus:text-xs peer-focus:text-blackColor">
              New Password
            </label>
          </div>
        </div>

        {/* Error Message Display */}
        {/* {error && <div className="text-[#b3261e] text-sm w-full text-center">{error}</div>} */}

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full py-4  bg-blackColor text-whiteText rounded-full  text-sm font-lightPlus transition-colors"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Verify Now" : "Verify Now"}
        </button>
      </form>
    </div>
  )
}