"use client"

import { useState } from "react"

const KeyboardInputModal = ({ onSelect, onCancel, initialHours, initialMinutes, initialPeriod }) => {
  const [hours, setHours] = useState(initialHours.toString())
  const [minutes, setMinutes] = useState(initialMinutes.toString().padStart(2, "0"))
  const [period, setPeriod] = useState(initialPeriod)
  const [activeInput, setActiveInput] = useState("hours") // 'hours' or 'minutes'

  const handleHoursChange = (value) => {
    const numValue = Number.parseInt(value)
    if (numValue >= 0 && numValue <= 12) {
      setHours(value)
    }
  }

  const handleMinutesChange = (value) => {
    const numValue = Number.parseInt(value)
    if (numValue >= 0 && numValue <= 59) {
      setMinutes(value.padStart(2, "0"))
    }
  }

  const handleConfirm = () => {
    const hoursNum = Number.parseInt(hours) || 0
    const minutesNum = Number.parseInt(minutes) || 0
    onSelect({ hours: hoursNum, minutes: minutesNum, period })
  }




  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-xs mx-4">
        <div className="p-6">
          <p className="text-gray-200 text-sm font-lightPlus">Enter time </p>
          <div className="flex justify-center items-center space-x-4 mb-6">
            <div className="flex flex-col items-center">
              {/* Time Inputs */}
              <div className="flex items-center text-black font-regular text-5xl">
                <input
                  type="text"
                  value={hours}
                  onChange={(e) => handleHoursChange(e.target.value)}
                  onClick={() => setActiveInput("hours")}
                  className={`w-16 text-center outline-none ${activeInput === "hours" ? "" : ""}`}
                  maxLength={2}
                />
                <span className="px-2">:</span>
                <input
                  type="text"
                  value={minutes}
                  onChange={(e) => handleMinutesChange(e.target.value)}
                  onClick={() => setActiveInput("minutes")}
                  className={`w-16 text-center outline-none ${activeInput === "minutes" ? "" : ""}`}
                  maxLength={2}
                />
              </div>

              {/* Labels */}
              <div className="flex justify-between w-full mt-2 px-6 text-xs text-gray-400 font-lightPlus tracking-wide">
                <span className="w-16  text-center">Hour</span>
                <span className="w-16 text-center">Minute</span>
              </div>
            </div>


            <div className="flex flex-col ">
              <button
                onClick={() => setPeriod("AM")}
                className={`px-4 py-2 rounded-t-md border border-black text-sm font-regular ${period === "AM" ? "bg-teal-400 text-white" : "bg-white text-black"
                  }`}
              >
                AM
              </button>
              <button
                onClick={() => setPeriod("PM")}
                className={`px-4 py-2 rounded-b-md border border-black text-sm font-regular ${period === "PM" ? "bg-teal-400 text-white" : "bg-white text-black"
                  }`}
              >
                PM
              </button>
            </div>

          </div>

          <div className="flex items-center justify-between pt-4">
  {/* Clock Icon on the Left */}
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="w-5 h-5 text-black"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>

  {/* Buttons on the Right */}
  <div className="flex gap-2">
    <button onClick={onCancel} className="px-4 py-2 text-black text-sm font-lightPlus">
      Cancel
    </button>
    <button onClick={handleConfirm} className="px-4 py-2 text-black text-sm font-lightPlus">
      OK
    </button>
  </div>
</div>

        </div>
      </div>
    </div>
  )
}

export default KeyboardInputModal

