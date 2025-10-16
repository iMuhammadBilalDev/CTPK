"use client"

import { useState } from "react"
import {  FaEye, FaEyeSlash } from "react-icons/fa"
import { useNavigate } from "react-router";

import axios from "axios"

// const API_BASE_URL = "https://vps.cartraderpk.com"
export default function UpdateProfilePassword() {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const [oldPassword, setOldPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showOldPassword, setShowOldPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [message, setMessage] = useState({ type: "", text: "" })
  const [isLoading, setIsLoading] = useState(false)


  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate(-1); // This will go back to the previous page in history
    // OR use navigate('/profile') if you specifically want to go to the profile page
  };

  const handleSubmit = async (e) => {
    e.preventDefault()



    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match!" })
      return
    }

    setIsLoading(true)
    setMessage({ type: "", text: "" })

    try {
      const response = await await axios.post(`${apiBaseUrl}/api/auth/update-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Add authorization header if needed
          // "Authorization": `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          old_password: oldPassword,
          new_password: newPassword,
          new_password_confirmation: confirmPassword,
        }),
      })

      // First check if the response is JSON
      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text()
        throw new Error(text || "Invalid response from server")
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.payload?.message || "Failed to update password")
      }

      if (data.status === "success") {
        setMessage({ type: "success", text: data.payload.message })
        // Reset form on success
        setOldPassword("")
        setNewPassword("")
        setConfirmPassword("")
      } else {
        setMessage({ type: "error", text: data.payload?.message || "Failed to update password" })
      }
    } catch (error) {
      let errorMessage = "An error occurred. Please try again."
      if (error instanceof Error) {
        // Handle cases where the error might be HTML
        if (error.message.startsWith("<!DOCTYPE")) {
          errorMessage = "Server error occurred. Please try again later."
        } else {
          errorMessage = error.message
        }
      }
      setMessage({ type: "error", text: errorMessage })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <div className="flex items-center mb-6 space-x-6">
        <span
          className="material-symbols-outlined text-blackColor text-[24px] cursor-pointer"
          onClick={handleGoBack}
        >
          arrow_back
        </span>

        <h1 className="text-[19px] font-semiBoldPlus text-blackColor">Update Profile Password</h1>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Old Password Input */}
        <div className="relative mb-3">
          <input
            type={showOldPassword ? "text" : "password"}
            id="oldPassword"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            className="peer bg-transparent font-lightPlus h-12 w-full pl-12 pr-12 rounded-lg text-blackColor border border-blackColor placeholder-transparent focus:ring-blackColor focus:outline-none focus:border-blackColor transition-all"
            placeholder="Old Password"
          />
          <label
            htmlFor="oldPassword"
            className="absolute left-12 -top-3 font-lightPlus text-sm text-blackColor bg-whiteText px-1 transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-blackColor peer-focus:-top-3 peer-focus:text-sm peer-focus:text-blackColor"
          >
            Old Password
          </label>
          <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-600">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5 text-gray-500"
              viewBox="0 -960 960 960"
              fill="currentColor"
            >
              <path d="M288-360q50 0 85-35t35-85q0-50-35-85t-85-35q-50 0-85 35t-35 85q0 50 35 85t85 35Zm0 120q-100 0-170-70T48-480q0-100 70-170t170-70q78 0 140.5 46.5T516-552h324l72 72-132 159-84-87-72 72-72-72h-36q-24 75-86.93 121.5Q366.15-240 288-240Z" />
            </svg>
          </span>
          <button
            type="button"
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-600"
            onClick={() => setShowOldPassword(!showOldPassword)}
          >
            {showOldPassword ? <FaEye size={14} /> : <FaEyeSlash size={14} />}
          </button>
        </div>

        {/* New Password Input */}
        <div className="relative mb-3">
          <input
            type={showNewPassword ? "text" : "password"}
            id="newPassword"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="peer bg-transparent font-lightPlus h-12 w-full pl-12 pr-12 rounded-lg text-black border border-blackColor placeholder-transparent focus:ring-blackColor focus:outline-none focus:border-blackColor transition-all"
            placeholder="New Password"

          />
          <label
            htmlFor="newPassword"
            className="absolute left-12 -top-3 font-lightPlus text-sm text-blackColor bg-whiteText px-1 transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-blackColor peer-focus:-top-3 peer-focus:text-sm peer-focus:text-blackColor"
          >
            New Password
          </label>
          <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-600">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5 text-gray-500"
              viewBox="0 -960 960 960"
              fill="currentColor"
            >
              <path d="M288-360q50 0 85-35t35-85q0-50-35-85t-85-35q-50 0-85 35t-35 85q0 50 35 85t85 35Zm0 120q-100 0-170-70T48-480q0-100 70-170t170-70q78 0 140.5 46.5T516-552h324l72 72-132 159-84-87-72 72-72-72h-36q-24 75-86.93 121.5Q366.15-240 288-240Z" />
            </svg>

          </span>
          <button
            type="button"
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-600"
            onClick={() => setShowNewPassword(!showNewPassword)}
          >
            {showNewPassword ? <FaEye size={14} /> : <FaEyeSlash size={14} />}
          </button>
        </div>

        {/* Confirm Password Input */}
        <div className="relative mb-4">
          <input
            type={showConfirmPassword ? "text" : "password"}
            id="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="peer bg-transparent font-lightPlus h-12 w-full pl-12 pr-12 rounded-lg text-blackColor border border-blackColor placeholder-transparent focus:ring-blackColor focus:outline-none focus:border-blackColor transition-all"
            placeholder="Confirm Password"

          />
          <label
            htmlFor="confirmPassword"
            className="absolute left-12 -top-3 text-sm font-lightPlus text-blackColor bg-whiteText px-1 transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-blackColor peer-focus:-top-3 peer-focus:text-sm peer-focus:text-blackColor"
          >
            Confirm Password
          </label>
          <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-600">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5 text-gray-500"
              viewBox="0 -960 960 960"
              fill="currentColor"
            >
              <path d="M288-360q50 0 85-35t35-85q0-50-35-85t-85-35q-50 0-85 35t-35 85q0 50 35 85t85 35Zm0 120q-100 0-170-70T48-480q0-100 70-170t170-70q78 0 140.5 46.5T516-552h324l72 72-132 159-84-87-72 72-72-72h-36q-24 75-86.93 121.5Q366.15-240 288-240Z" />
            </svg>

          </span>
          <button
            type="button"
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-600"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? <FaEye size={14} /> : <FaEyeSlash size={14} />}
          </button>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blackColor text-whiteText py-4 font-lightPlus rounded-full text-sm transition-all"
        >
          {isLoading ? "Processing..." : "Confirm"}
        </button>
      </form>

      {/* Message Display */}
      {message.text && (
        <div
          className={`fixed bottom-5 left-0 right-0 mx-auto w-fit max-w-[90%] p-3 rounded-lg text-white text-center z-50 ${message.type === "success" ? "bg-black" : "bg-blackColor"
            }`}
        >
          {message.text}
        </div>
      )}


    </div>
  )
}