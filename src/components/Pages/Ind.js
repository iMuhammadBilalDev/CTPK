"use client"

import { useState } from "react"
import { useNavigate } from "react-router"
import { FaEye, FaEyeSlash, FaSync } from "react-icons/fa"
import PersonIcon from '@mui/icons-material/Person';
import OTPVerification from "../../components/Pages/Otp";
import logo from "../../assets/images/ctwhitebg.png";

// Base API URL

const Individual = () => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  // Form state
  const [profileImage, setProfileImage] = useState(null)
  const [profileImageFile, setProfileImageFile] = useState(null)
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [phone, setPhone] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({
    username: "",
    email: "",
    password: "",
    phone: "",
  })

  // OTP flow state
  const [otpData, setOtpData] = useState(null)
  const [showOtpVerification, setShowOtpVerification] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [registrationError, setRegistrationError] = useState("")

  const navigate = useNavigate()

  const handleImageChange = (event) => {
    const file = event.target.files[0]
    if (file) {
      setProfileImage(URL.createObjectURL(file))
      setProfileImageFile(file)
    }
  }

  const handleBack = () => {
    if (showOtpVerification) {
      setShowOtpVerification(false)
    } else {
      navigate("/signup")
    }
  }

  const sendOtp = async () => {
    try {
      console.log("Sending OTP to:", email)

      const response = await fetch(`${apiBaseUrl}/api/auth/send/otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          username: username,
          phone_number: phone,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error("OTP send error response:", errorText)
        throw new Error(`Failed to send OTP: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      console.log("OTP send response:", data)

      if (data.status === "success") {
        setOtpData({
          ctp_id: data.payload.otp_id,
          email: email,
          username: username,
          phone_number: phone,
        })
        setShowOtpVerification(true)
      } else {
        throw new Error(data.message || "Failed to send OTP")
      }
    } catch (error) {
      console.error("Error sending OTP:", error)
      setRegistrationError(error.message)
    }
  }

  const handleOtpVerification = async (otp) => {
    setIsSubmitting(true)
    setRegistrationError("")

    try {
      console.log("Starting registration with OTP:", otp.join(""))

      // Create form data for registration
      const formData = new FormData()

      // IMPORTANT: Always append a default empty file if no profile image is selected
      // This prevents the server from trying to read properties of null
      if (profileImageFile) {
        console.log("Adding profile image to form data:", profileImageFile.name)
        formData.append("profile_image", profileImageFile)
      } else {
        // Create an empty blob as a placeholder
        const emptyBlob = new Blob([""], { type: "application/octet-stream" })
        formData.append("profile_image", emptyBlob, "empty.txt")
        console.log("Added empty placeholder for profile_image")
      }

      // Append all required fields
      formData.append("username", username)
      formData.append("email", email)
      formData.append("password", password)
      formData.append("phone_number", phone)
      formData.append("refType", "Individual")
      formData.append("otp", otp.join(""))
      formData.append("otp_id", otpData.ctp_id)
      formData.append("reference_data", "-74.0060") // Add this as it was in your original payload

      // Use geolocation if available, otherwise use default values
      if (navigator.geolocation) {
        try {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              timeout: 5000, // 5 second timeout
              maximumAge: 0, // Don't use cached position
            })
          })
          formData.append("latitude", position.coords.latitude.toString())
          formData.append("longitude", position.coords.longitude.toString())
        } catch (geoError) {
          console.warn("Geolocation error:", geoError)
          formData.append("latitude", "31.5114086")
          formData.append("longitude", "74.290487")
        }
      } else {
        formData.append("latitude", "31.5114086")
        formData.append("longitude", "74.290487")
      }

      // Log the form data being sent (excluding binary data)
      console.log("Registration form data:", {
        username,
        email,
        phone_number: phone,
        otp: otp.join(""),
        otp_id: otpData.ctp_id,
        refType: "Individual",
        has_profile_image: !!profileImageFile,
      })

      // Make registration request
      const registerResponse = await fetch(`${apiBaseUrl}/api/auth/register`, {
        method: "POST",
        body: formData,
      })

      // Handle non-JSON responses (like HTML error pages)
      const contentType = registerResponse.headers.get("content-type")
      if (contentType && contentType.includes("application/json")) {
        const registerData = await registerResponse.json()
        console.log("Registration response:", registerData)

        if (registerData.status === "success") {
          // Store tokens and redirect
          localStorage.setItem("access_token", registerData.payload.access_token)
          localStorage.setItem("refresh_token", registerData.payload.refresh_token)

          console.log("Registration successful, navigating to home page")
          navigate("/") // Navigate to home after successful registration
        } else {
          throw new Error(registerData.message || "Registration failed")
        }
      } else {
        // Handle non-JSON response
        const errorText = await registerResponse.text()
        console.error("Non-JSON error response:", errorText)
        throw new Error(`Registration failed: ${registerResponse.status} ${registerResponse.statusText}`)
      }
    } catch (error) {
      console.error("Registration error:", error)
      setRegistrationError(error.message || "Registration failed. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const newErrors = {
      username: !username ? "Username is required" : "",
      email: !email ? "Email is required" : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Invalid email format" : "",
      password: !password
        ? "Password is required"
        : password.length < 6
          ? "Password must be at least 6 characters"
          : "",
      phone: !phone
        ? "Phone number is required"
        : !/^03\d{9}$/.test(phone)
          ? "Invalid Pakistani phone number format"
          : "",
    }

    setErrors(newErrors)

    if (Object.values(newErrors).every((error) => !error)) {
      setIsSubmitting(true)
      setRegistrationError("")
      try {
        await sendOtp()
      } catch (error) {
        setRegistrationError(error.message)
      } finally {
        setIsSubmitting(false)
      }
    }
  }

  if (showOtpVerification) {
    return (
      <OTPVerification
        email={otpData.email}
        onVerify={handleOtpVerification}
        onBack={handleBack}
        isSubmitting={isSubmitting}
        error={registrationError}
        retryDelay={30}
      />
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-whiteText px-6 py-8 font-poppins">
      <div className="w-full max-w-md mx-auto gap-8">
        <button className="flex items-center font-regularPlus text-blackColor mb-4 -mt-4 gap-x-8" onClick={handleBack}>
          <span
            className="material-symbols-outlined text-black text-[24px] "
            onClick={handleBack}
          >
            arrow_back
          </span>
          <span className="text-large font-semiBoldPlus text-blackColor">Individual Account</span>
        </button>

        <h1 className="text-[20px]  font-semiBoldPlus text-blackColor py-5">
          Create an Individual Account for Car Trader Pk.
        </h1>
        <p className="text-blackColor font-lightPlus text-sm mt-1 -mb-3 tracking-wide">Welcome! Please enter your details.</p>

        {registrationError && (
          <div className="text-red-500 mb-4 text-sm">
            {registrationError.includes("already exists")
              ? "This username or email is already registered"
              : registrationError}
          </div>
        )}

        <label className="w-full border border-blackColor rounded-2xl p-4 flex items-center justify-between cursor-pointer mt-6">
          <div className="py-4">
            <span className=" font-semiBoldPlus text-blackColor text-[19px]">Add a profile image.</span>
            <p className="text-[15px] font-lightPlus text-blackColor">It's completely optional.</p>
          </div>
          <div className="relative w-20 h-20 rounded-lg shadow-lg border border-gray-200">
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <img
                src={logo}
                alt="Logo"
                className="w-full h-full object-cover rounded-lg"
              />
            )}

            {/* Corner floating button */}
            <div className="absolute bottom-1 right-1 w-5 h-5 bg-black rounded-full flex items-center justify-center shadow-md">
              <FaSync className="text-white w-3 h-3" />
            </div>

            {/* File input overlay */}
            <input
              type="file"
              accept="image/*"
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={handleImageChange}
            />
          </div>


        </label>

        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <div className="relative">
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={`peer bg-transparent h-12 w-full pl-12 pr-4 font-lightPlus rounded-lg text-blackColor placeholder-transparent ring-1 focus:ring-2 ${errors.username
                ? "border-[#b3261e] ring-[#b3261e] focus:ring-[#b3261e]"
                : "ring-blackColor focus:ring-blackColor"
                } focus:outline-none transition-all`}
              placeholder="Enter your username"
            />
            <label
              htmlFor="username"
              className="absolute left-12 -top-3 text-sm font-lightPlus text-black bg-whiteText px-1 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-placeholderColor peer-focus:-top-3 peer-focus:text-sm peer-focus:text-blackColor"
            >
              Username
            </label>
            <span className="absolute left-4 top-1/2 transform -translate-y-1/2">
              <PersonIcon sx={{ fontSize: 18, color: '#6B7280' }} />
            </span>


            {errors.username && (
              <p className="absolute -bottom-5 left-0 text-[#b3261e] text-xs pl-3">{errors.username}</p>
            )}
          </div>

          <div className="relative">
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`peer bg-transparent h-12 w-full font-lightPlus pl-12 pr-4 rounded-lg text-blackColor placeholder-transparent ring-1 focus:ring-2 ${errors.email
                ? "border-[#b3261e] ring-[#b3261e] focus:ring-[#b3261e]"
                : "ring-blackColor focus:ring-blackColor"
                } focus:outline-none transition-all`}
              placeholder="Enter your email"
            />
            <label
              htmlFor="email"
              className="absolute left-12 -top-3 font-lightPlus text-sm text-blackColor bg-whiteText px-1 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-placeholderColor peer-focus:-top-3 peer-focus:text-sm peer-focus:text-blackColor"
            >
              Email
            </label>
            <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-iconColor">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 -960 960 960" fill="#6B7280">
                <path d="M168-192q-29 0-50.5-21.5T96-264v-432q0-29 21.5-50.5T168-768h624q30 0 51 21.5t21 50.5v432q0 29-21 50.5T792-192H168Zm312-240 312-179v-85L480-517 168-696v85l312 179Z" />
              </svg>

            </span>
            {errors.email && <p className="absolute -bottom-5 left-0 text-[#b3261e] text-xs pl-3">{errors.email}</p>}
          </div>

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`peer bg-transparent h-12 w-full pl-12 font-lightPlus pr-4 rounded-lg text-blackColor placeholder-transparent ring-1 focus:ring-2 ${errors.password
                ? "border-[#b3261e] ring-[#b3261e] focus:ring-[#b3261e]"
                : "ring-blackColor focus:ring-blackColor"
                } focus:outline-none transition-all`}
              placeholder="Enter your password"
            />
            <label
              htmlFor="password"
              className="absolute left-12 -top-3 font-lightPlus text-sm text-blackColor bg-whiteText px-2 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-placeholderColor peer-focus:-top-3 peer-focus:text-sm peer-focus:text-black"
            >
              Password
            </label>
            <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-iconColor">
              <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 -960 960 960" width="18px" fill="#6B7280">
                <path d="M96-240v-72h768v72H96Zm43-236-62-36 29-50H48v-72h58l-29-50 62-36 29 50 29-50 62 36-29 50h58v72h-58l29 50-62 36-29-50-29 50Zm312 0-62-36 29-50h-58v-72h58l-29-50 62-36 29 50 29-50 62 36-29 50h58v72h-58l29 50-62 36-29-50-29 50Zm312 0-62-36 29-50h-58v-72h58l-29-50 62-36 29 50 29-50 62 36-29 50h58v72h-58l29 50-62 36-29-50-29 50Z" />
              </svg>

            </span>
            <span
              className={`absolute inset-y-0 right-4 flex items-center cursor-pointer ${errors.password ? "text-[#b3261e]" : "text-iconColor"
                }`}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEye />  : <FaEyeSlash />}
            </span>
            {errors.password && (
              <p className="absolute -bottom-5 left-0 text-[#b3261e] text-xs pl-3">{errors.password}</p>
            )}
          </div>

          <div className="relative">
            <input
              type="tel"
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={`peer bg-transparent h-12 w-full font-lightPlus pl-12 pr-4 rounded-lg text-blackColor placeholder-transparent ring-1 focus:ring-2 ${errors.phone
                ? "border-[#b3261e] ring-[#b3261e] focus:ring-[#b3261e]"
                : "ring-blackColor focus:ring-blackColor"
                } focus:outline-none transition-all`}
              placeholder="Enter your phone number"
            />
            <label
              htmlFor="phone"
              className="absolute left-12 -top-3 font-lightPlus text-sm text-blackColor bg-whiteText px-1 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-placeholderColor peer-focus:-top-3 peer-focus:text-sm peer-focus:text-black"
            >
              Phone Number
            </label>
            <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-iconColor">
              <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 -960 960 960" width="18px" fill="#6B7280">
                <path d="M763-145q-121-9-229.5-59.5T339-341q-86-86-136-194.5T144-765q-2-21 12.5-36.5T192-817h136q17 0 29.5 10.5T374-780l24 107q2 13-1.5 25T385-628l-97 98q20 38 46 73t58 66q30 30 64 55.5t72 45.5l99-96q8-8 20-11.5t25-1.5l107 23q17 5 27 17.5t10 29.5v136q0 21-16 35.5T763-145Z" />
              </svg>

            </span>
            {errors.phone && <p className="absolute -bottom-5 left-0 text-[#b3261e] text-xs pl-3">{errors.phone}</p>}
          </div>

          <div className="">
            <button
              type="submit"
              className="w-full bg-black text-white text-sm mt-2 font-lightPlus  py-4 -mt-2 rounded-full transition-all"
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

export default Individual
