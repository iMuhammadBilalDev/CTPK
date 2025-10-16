
import { useState, useRef, useEffect } from "react"
import { Keyboard } from "lucide-react"
import KeyboardInputModal from "./Keyboard-input-modal"

const TimePickerModal = ({ onSelect, onCancel }) => {
  const [hours, setHours] = useState(3)
  const [minutes, setMinutes] = useState(0)
  const [period, setPeriod] = useState("PM")
  const [mode, setMode] = useState("hours") // 'hours' or 'minutes'
  const [showKeyboard, setShowKeyboard] = useState(false)
  const clockRef = useRef(null)

  // Switch to minutes mode after selecting hours
  useEffect(() => {
    if (mode === "hours") {
      const timer = setTimeout(() => {
        // Automatically switch to minutes after selecting hours
        // This is commented out to allow manual switching
        // setMode('minutes');
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [hours, mode])

  const handleConfirm = () => {
    onSelect({ hours, minutes, period })
  }

  const handlePeriodChange = (newPeriod) => {
    setPeriod(newPeriod)
  }

  const handleClockClick = (e) => {
    if (!clockRef.current) return

    const rect = clockRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2

    // Calculate angle from center to click point
    const x = e.clientX - centerX
    const y = e.clientY - centerY

    // Calculate angle in degrees (0 at top, clockwise)
    let angle = Math.atan2(y, x) * (180 / Math.PI) + 90
    if (angle < 0) angle += 360

    if (mode === "hours") {
      // Convert angle to hour (12 at top, clockwise)
      let hour = Math.round(angle / 30) % 12
      if (hour === 0) hour = 12
      setHours(hour)
    } else {
      // Convert angle to minute (0 at top, clockwise)
      const minute = Math.round(angle / 6) % 60
      setMinutes(minute)
    }
  }

  // Clock numbers positioning
  const getClockNumbers = () => {
    if (mode === "hours") {
      return [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
    } else {
      // For minutes, show 0, 5, 10, ..., 55
      return [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]
    }
  }

  // Calculate position for each number on the clock
  const getNumberPosition = (number, radius = 120) => {
    // For hours: 12 at top, clockwise
    // For minutes: 0 at top, clockwise
    let index
    if (mode === "hours") {
      index = number === 12 ? 0 : number
    } else {
      index = number / 5
    }

    // Calculate angle in radians (0 at top, clockwise)
    const angle = (Math.PI / 6) * index - Math.PI / 2

    // Calculate x and y coordinates
    const x = radius * Math.cos(angle)
    const y = radius * Math.sin(angle)

    return { x, y }
  }

  // Calculate hand angle
  const getHandAngle = () => {
    if (mode === "hours") {
      // Convert hour to angle (30 degrees per hour)
      return (hours % 12) * 30 - 90
    } else {
      // Convert minute to angle (6 degrees per minute)
      return minutes * 6 - 90
    }
  }

  const handleKeyboardInput = ({ hours: newHours, minutes: newMinutes, period: newPeriod }) => {
    setHours(newHours)
    setMinutes(newMinutes)
    setPeriod(newPeriod)
    setShowKeyboard(false)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      {showKeyboard ? (
        <KeyboardInputModal
          initialHours={hours}
          initialMinutes={minutes}
          initialPeriod={period}
          onSelect={handleKeyboardInput}
          onCancel={() => setShowKeyboard(false)}
        />
      ) : (
        <div className="bg-white rounded-xl w-full max-w-md mx-4">
          <div className="p-4">
            <h2 className="text-sm font-lightPlus mb-4">Select time</h2>

            <div className="flex justify-center items-center mb-8">
              <div className="flex items-center text-4xl">
                <div
                  className={`cursor-pointer px-8 py-4 rounded-lg ${mode === "hours" ? "bg-black text-white" : ""}`}
                  onClick={() => setMode("hours")}
                >
                  {hours === 0 ? 12 : hours}
                </div>
                <div>:</div>
                <div
                  className={`cursor-pointer px-4 ${mode === "minutes" ? "bg-black text-white" : ""}`}
                  onClick={() => setMode("minutes")}
                >
                  {minutes.toString().padStart(2, "0")}
                </div>
              </div>

              <div className="ml-6 flex flex-col">
                <button
                  onClick={() => handlePeriodChange("AM")}
                  className={`w-12 py-2 text-sm font-regular border border-black rounded-t-md ${period === "AM" ? "bg-teal-400 text-black" : "bg-white text-black"
                    }`}
                >
                  AM
                </button>
                <button
                  onClick={() => handlePeriodChange("PM")}
                  className={`w-12 py-2 text-sm font-regular border border-black rounded-b-md ${period === "PM" ? "bg-teal-400 text-black" : "bg-white text-black"
                    }`}
                >
                  PM
                </button>
              </div>

            </div>

            <div ref={clockRef} className="relative w-64 h-64 mx-auto mb-8 cursor-pointer" onClick={handleClockClick}>
              {/* Clock face */}
              <div className="absolute inset-0 rounded-full border-2 border-gray-200"></div>

              {/* Clock center */}
              <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-black"></div>

              {/* Clock hand */}
              <div
                className="absolute left-1/2 top-1/2 w-1 h-32 bg-black origin-top"
                style={{
                  transform: `translateX(-50%) rotate(${getHandAngle()}deg)`,
                }}
              ></div>

              {/* Selected indicator */}
              <div
                className="absolute w-12 h-12 rounded-full bg-black flex items-center justify-center text-white"
                style={{
                  left: `calc(50% + ${getNumberPosition(mode === "hours" ? hours : minutes).x}px)`,
                  top: `calc(50% + ${getNumberPosition(mode === "hours" ? hours : minutes).y}px)`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                {mode === "hours" ? (hours === 0 ? 12 : hours) : minutes}
              </div>

              {/* Clock numbers */}
              {getClockNumbers().map((number) => {
                const { x, y } = getNumberPosition(number)
                return (
                  <div
                    key={number}
                    className="absolute w-8 h-8 flex items-center justify-center text-lg"
                    style={{
                      left: `calc(50% + ${x}px)`,
                      top: `calc(50% + ${y}px)`,
                      transform: "translate(-50%, -50%)",
                    }}
                  >
                    {mode === "hours" ? number : number.toString().padStart(2, "0")}
                  </div>
                )
              })}
            </div>

            <div className="flex justify-between items-center pt-2">
              <button className="p-2  text-black" onClick={() => setShowKeyboard(true)}>
                <Keyboard size={24} />
              </button>

              <div>
                <button onClick={onCancel} className="px-4 py-2 text-black text-sm font-regular">
                  Cancel
                </button>
                <button onClick={handleConfirm} className="px-4 py-2 text-black text-sm font-regular">
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TimePickerModal

