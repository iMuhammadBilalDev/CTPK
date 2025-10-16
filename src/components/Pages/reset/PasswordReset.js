import { useState, useEffect } from "react"
import { useNavigate } from "react-router"
import logo from "../../../assets/images/ctwhitebg.png"


export default function PasswordReset() {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  // State for form inputs and UI
  const [email, setEmail] = useState("") // Stores user's email input
  const [isSubmitting, setIsSubmitting] = useState(false) // Tracks form submission state
  const [error, setError] = useState("") // Stores error messages
  const [showError, setShowError] = useState(false) // Controls error message visibility
  const navigate = useNavigate() // Navigation hook

  // Effect to auto-hide error messages after 3 seconds
  useEffect(() => {
    let timer;
    if (error) {
      setShowError(true)
      timer = setTimeout(() => {
        setShowError(false)
        setError("")
      }, 3000)
    }

    return () => {
      if (timer) clearTimeout(timer)
    }
  }, [error])

  // Handles form submission
  const handleSubmit = async (e) => {
    e.preventDefault()

    // Basic validation
    if (!email) {
      setError(
        `DioException: This exception was thrown because the response has a status code of 409 and RequestOptions.validateStatus was configured to throw for this status code.
The status code of 409 has the following meaning: "Client error - the request contains bad syntax or cannot be fulfilled."
In order to resolve this exception you typically have either to verify and fix your request code or you have to fix the server code.`
      )
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address")
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      // API call to request password reset OTP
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
        throw new Error(data.message || "Failed to send reset OTP")
      }

      // On success, navigate to password reset screen with OTP data
      if (data.status === "success") {
        navigate("/forgot", {
          state: {
            otpData: {
              email: email,
              otp_id: data.payload?.otp_id || data.otp_id, // Handle both response formats
              latitude: "31.4441728", // Default coordinates
              longitude: "74.2916096", // Default coordinates
              timestamp: Date.now() // Record when OTP was generated
            }
          }
        })
      } else {
        throw new Error(data.message || "Failed to send OTP")
      }
    } catch (err) {
      setError(err.message || "An error occurred. Please try again.")
      console.error("Password reset error:", err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center w-full  bg-whiteText px-4 rounded-lg min-h-screen">
      {/* Logo Display */}
      <div className="">
        <div className="flex items-center justify-center">
          <img src={logo} alt="CAR TRADER logo" className="w-64 h-64" />
        </div>
      </div>

      {/* Email Input Form */}
      <form onSubmit={handleSubmit} className="w-full space-y-3 flex flex-col items-center">
        <div className="w-full">
          <div className="flex items-center  w-full">
            <div className="relative w-full">
              {/* Email Input Field */}
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`peer bg-transparent font-lightPlus h-12 w-full pl-12 pr-4 rounded-lg text-blackColor placeholder-transparent ring-1 ${email ? "ring-blackColor" : "ring-blackColor"} focus:ring-2 focus:ring-blackColor focus:outline-none transition-all`}
                placeholder="Enter your email"
              />
              {/* Floating Label */}
              <label
                htmlFor="email"
                className="absolute left-12 -top-3 text-sm font-lightPlus text-black bg-whiteText px-1 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-blackColor peer-focus:-top-3 peer-focus:text-sm peer-focus:text-blackColor"
              >
                Email
              </label>
              {/* Email Icon */}
              <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-iconColor">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 -960 960 960"
                  className="size-4"
                  style={{ color: "var(--icon-color)", fill: "currentColor" }}
                >
                  <path d="M168-192q-29 0-50.5-21.5T96-264v-432q0-29 21.5-50.5T168-768h624q30 0 51 21.5t21 50.5v432q0 29-21 50.5T792-192H168Zm312-240 312-179v-85L480-517 168-696v85l312 179Z" />
                </svg>

              </span>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full py-4 text-sm font-lightPlus bg-blackColor text-whiteText rounded-full hover:bg-blackColor transition-colors"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Send Password Reset Link" : "Send Password Reset Link"}
        </button>

        {/* Error Message Display */}
        {showError && error && (
          <div className=" w-full bg-blackColor text-whiteText p-4 rounded-md shadow-md text-sm">
            <strong>Error Reset Password:</strong><br />
            {error}
          </div>
        )}
      </form>
    </div>
  )
}