import { useState, useRef, useEffect } from "react"
import SyncOutlinedIcon from '@mui/icons-material/SyncOutlined';

const OTPVerification = ({
  onVerify,         // Callback when OTP is verified
  isSubmitting,     // Loading state from parent
  error,            // Error message from parent
  otpExpired,       // Flag if OTP has expired
  onRequestNewOTP   // Callback to request new OTP
}) => {
  // State for OTP digits and completion status
  const [otp, setOtp] = useState(Array(6).fill("")) // Stores OTP digits
  const inputRefs = useRef([]) // Refs for OTP input fields
  const [otpComplete, setOtpComplete] = useState(false) // Tracks if OTP is fully entered

  // Safely calls the onVerify callback
  const safelyCallOnVerify = (otpArray) => {
    if (typeof onVerify === "function" && !otpComplete) {
      setOtpComplete(true) // Prevent multiple submissions
      onVerify(otpArray)
    } else if (typeof onVerify !== "function") {
      console.warn("onVerify prop is not a function or not provided")
    }
  }

  // Reset completion state when submission ends
  useEffect(() => {
    if (!isSubmitting) {
      setOtpComplete(false)
    }
  }, [isSubmitting])

  // Focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  // Handles input change for OTP digits
  const handleChange = (e, index) => {
    const value = e.target.value
    if (!/^\d*$/.test(value)) return // Only allow numbers

    // Update OTP state
    const newOtp = [...otp]
    newOtp[index] = value.slice(-1) // Take last character (handles paste)
    setOtp(newOtp)

    // Move focus to next input if available
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }

    // If all digits entered, trigger verification
    if (newOtp.every((d) => d !== "") && !otpComplete) {
      safelyCallOnVerify(newOtp)
    }
  }

  // Handles backspace key
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus() // Move focus to previous input
    }
  }

  // Handles paste event
  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData("text/plain").trim()
    if (/^\d+$/.test(pasted)) { // Only allow numeric paste
      const digits = pasted.slice(0, 6).split("") // Take first 6 digits
      const newOtp = [...otp]

      // Update OTP state with pasted digits
      digits.forEach((digit, idx) => {
        if (idx < 6) newOtp[idx] = digit
      })
      setOtp(newOtp)

      // Move focus to appropriate input
      const nextIndex = Math.min(digits.length, 5)
      inputRefs.current[nextIndex]?.focus()

      // If full OTP pasted, trigger verification
      if (digits.length === 6 && !otpComplete) {
        safelyCallOnVerify(newOtp)
      }
    }
  }

  // Handles numpad button clicks
  const handleNumpadClick = (num) => {
    if (otpComplete || isSubmitting || otpExpired) return

    // Find first empty slot
    const index = otp.findIndex((d) => d === "")
    if (index !== -1) {
      const newOtp = [...otp]
      newOtp[index] = num.toString()
      setOtp(newOtp)

      // Move focus to next input if available
      if (index < 5) {
        inputRefs.current[index + 1]?.focus()
      }

      // If all digits entered, trigger verification
      if (newOtp.every((d) => d !== "")) {
        safelyCallOnVerify(newOtp)
      }
    }
  }

  // Clears the last entered digit
  const clearLastDigit = () => {
    if (otpComplete || isSubmitting || otpExpired) return

    // Find the last filled digit
    const filledIndices = otp.map((val, idx) => (val ? idx : -1)).filter((idx) => idx !== -1)
    const lastIndex = filledIndices.at(-1)

    if (lastIndex !== undefined) {
      const newOtp = [...otp]
      newOtp[lastIndex] = ""
      setOtp(newOtp)
      inputRefs.current[lastIndex]?.focus()
      setOtpComplete(false) // Reset completion state
    }
  }

  // Resets all OTP inputs
  const refreshInputs = () => {
    if (isSubmitting) return

    setOtp(Array(6).fill(""))
    setOtpComplete(false)
    inputRefs.current[0]?.focus() // Focus first input
  }

  return (
    <div className="flex flex-col items-center p-6 max-w-md mx-auto bg-whiteText">
      {/* Header */}
      <div className="w-full text-center mb-2">
        <h1 className="text-large font-semiBoldPlus mb-2 text-blackColor">Verify OTP</h1>
      </div>

      {/* Instructions */}
      <p className="text-blackColor font-semiBoldPlus text-[19px]">We have sent an OTP to the given email</p>

      {/* OTP Input Fields */}
      <div className="mb-8 mt-6">
        <p className="text-sm font-lightPlus text-blackColor mb-5  ">Enter Your OTP</p>
        <div className="flex justify-between gap-2 font-mediumPlus w-full">
          {otp.map((digit, index) => (
            <input
              key={index}
              type="text"
              ref={(el) => (inputRefs.current[index] = el)}
              value={digit}
              onChange={(e) => handleChange(e, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onPaste={index === 0 ? handlePaste : null} // Only allow paste on first input
              maxLength={1}
              className={`w-14 h-10 border ${isSubmitting || otpExpired ? "bg-gray-100" : "bg-transparent"} border-blackColor rounded-l-full rounded-r-full text-center text-xl`}
              disabled={isSubmitting || otpExpired}
            />
          ))}
        </div>
      </div>

      {/* OTP Expired Message */}
      {otpExpired && (
        <div className="text-[#b3261e] mb-4 text-sm font-lightPlus w-full text-center">
          OTP has expired. Please request a new one.
          <button
            onClick={onRequestNewOTP}
            className="ml-2 text-blue-600 underline"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Sending" : "Sending"}
          </button>
        </div>
      )}

      {/* Error Message (non-expiration errors) */}
      {error && !otpExpired && <div className="text-red-500 mb-4 text-sm w-full text-center">{error}</div>}

      {/* Loading Indicator */}
      {isSubmitting && (
        <div className="text-blue-600 mb-4 text-sm w-full text-center">
          Verifying OTP...
        </div>
      )}

      {/* Virtual Numpad */}
      <div className="fixed bottom-10 left-1/2 transform -translate-x-1/2 grid grid-cols-3 gap-4 w-full px-4">
        {/* Number buttons 1-9 */}
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <button
            key={num}
            onClick={() => handleNumpadClick(num)}
            className={`${isSubmitting || otpExpired ? "bg-gray-100" : "bg-whiteText"} shadow-md text-blackColor rounded-full py-2 text-[20px] font-regular`}
            disabled={isSubmitting || otpComplete || otpExpired}
          >
            {num}
          </button>
        ))}

        {/* Refresh Button */}
        <button
          onClick={refreshInputs}
          className={`${isSubmitting || otpExpired ? "bg-gray-100" : "bg-whiteText"} text-blackColor rounded-full py-3 flex justify-center items-center`}
          disabled={isSubmitting || otpExpired}
        >
          <SyncOutlinedIcon fontSize="large" className="text-gray-700" />

        </button>

        {/* Zero Button */}
        <button
          onClick={() => handleNumpadClick(0)}
          className={`${isSubmitting || otpExpired ? "bg-gray-100" : "bg-whiteText"} shadow-md text-blackColor rounded-full py-2 text-[20px] font-regular`}
          disabled={isSubmitting || otpComplete || otpExpired}
        >
          0
        </button>

        {/* Backspace Button */}
        <button
          onClick={clearLastDigit}
          className={`${isSubmitting || otpExpired ? "bg-gray-100" : "bg-whiteText"} text-blackColor rounded-full py-3 flex justify-center items-center`}
          disabled={isSubmitting || otpExpired}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="font-lightPlus" height="38px" viewBox="0 -960 960 960" width="38px" fill="#383131ff"><path d="m480-336 96-96 96 96 48-48-96-96 96-96-48-48-96 96-96-96-48 48 96 96-96 96 48 48ZM372-192q-16.85 0-31.92-7.5Q325-207 314-221L120-480l194-259q11-14 26.08-21.5Q355.15-768 372-768h420q29.7 0 50.85 21.16Q864-725.68 864-695.96v432.24Q864-234 842.85-213T792-192H372ZM210-480l162 216h420v-432H372L210-480Zm372 0Z" /></svg>
        </button>
      </div>
    </div>
  )
}

export default OTPVerification