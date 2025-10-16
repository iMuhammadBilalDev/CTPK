// "use client"

// import { useState } from "react"
// import ForgotScreen from "./ForgotPassword"
// import OTPVerification from "../../Pages/Otp"
// import ResetScreen from "./PasswordReset"

// export default function PasswordResetFlow() {
//   const [currentScreen, setCurrentScreen] = useState("forgot")
//   const [otpData, setOtpData] = useState(null)
//   const [email, setEmail] = useState("")

//   const handleOtpSent = (data) => {
//     setOtpData(data)
//     setEmail(data.email)
//     setCurrentScreen("otp")
//   }

//   const handleOtpVerified = () => {
//     setCurrentScreen("reset")
//   }

//   const handleResetComplete = () => {
//     setCurrentScreen("forgot")
//     setOtpData(null)
//     setEmail("")
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
//       {currentScreen === "forgot" && (
//         <ForgotScreen 
//           onOtpSent={handleOtpSent} 
//           initialEmail={email}
//         />
//       )}
//       {currentScreen === "otp" && (
//         <OTPVerification
//           onVerify={handleOtpVerified}
//           otpValue={otpData?.otp}
//           email={otpData?.email}
//           onBack={() => setCurrentScreen("forgot")}
//         />
//       )}
//       {currentScreen === "reset" && (
//         <ResetScreen 
//           otpData={otpData} 
//           onComplete={handleResetComplete}
//           onBack={() => setCurrentScreen("otp")}
//         />
//       )}
//     </div>
//   )
// }