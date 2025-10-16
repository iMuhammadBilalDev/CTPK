"use client"

import { useState, useEffect, useRef, useCallback } from "react"

/**
 * DualRangeSlider - A customizable dual handle range slider component
 *
 * @param {Object} props
 * @param {number} props.min - Minimum value of the slider
 * @param {number} props.max - Maximum value of the slider
 * @param {number} [props.step=1] - Step increment value
 * @param {Array<number>} props.values - Array containing [minValue, maxValue]
 * @param {Function} props.onChange - Callback function when values change: (values) => void
 * @param {Function} [props.formatValue] - Optional function to format displayed values
 * @param {string} [props.trackColor="#E5E7EB"] - Color of the inactive track
 * @param {string} [props.activeTrackColor="#000000"] - Color of the active track
 * @param {string} [props.thumbColor="#000000"] - Color of the thumb handles
 * @returns {JSX.Element}
 */
export function DualRangeSlider({
  min,
  max,
  step = 1,
  values,
  onChange,
  formatValue = (value) => value.toString(),
  trackColor = "#E5E7EB",
  activeTrackColor = "#000000",
  thumbColor = "#000000",
}) {
  const [minVal, setMinVal] = useState(values[0])
  const [maxVal, setMaxVal] = useState(values[1])
  const minValRef = useRef(null)
  const maxValRef = useRef(null)
  const range = useRef(null)

  // Convert to percentage
  const getPercent = useCallback((value) => {
    return Math.round(((value - min) / (max - min)) * 100)
  }, [min, max])

  // Set width of the range to decrease from the left side
  useEffect(() => {
    if (maxValRef.current) {
      const minPercent = getPercent(minVal)
      const maxPercent = getPercent(maxVal)

      if (range.current) {
        range.current.style.left = `${minPercent}%`
        range.current.style.width = `${maxPercent - minPercent}%`
      }
    }
  }, [minVal, maxVal, getPercent])

  // Get min and max values when their state changes
  useEffect(() => {
    onChange([minVal, maxVal])
  }, [minVal, maxVal, onChange])

  return (
    <div className="relative h-16">
      <div className="flex justify-center items-center gap-16 mb-2 text-sm font-lightPlus text-blackColor">
        <span>{formatValue(minVal)}</span>
        <span className="text-gray-700">to</span>
        <span>{formatValue(maxVal)}</span>
      </div>

      <div className="relative mt-2">
        {/* Background track */}
        <div className="absolute w-full font-regular h-0.5 rounded-lg top-4" style={{ backgroundColor: trackColor }}></div>

        {/* Active track */}
        <div ref={range} className="absolute h-0.5 rounded-lg top-4" style={{ backgroundColor: activeTrackColor }}></div>

        {/* Min thumb */}
        <input
          type="range"
          ref={minValRef}
          min={min}
          max={max}
          step={step}
          value={minVal}
          onChange={(event) => {
            const value = Math.min(Number(event.target.value), maxVal - step)
            setMinVal(value)
          }}
          className="absolute w-full h-0.5 -top-1 appearance-none bg-transparent pointer-events-none z-30"
          style={{ height: "8px", marginTop: "15px" }}
        />

        {/* Max thumb */}
        <input
          type="range"
          ref={maxValRef}
          min={min}
          max={max}
          step={step}
          value={maxVal}
          onChange={(event) => {
            const value = Math.max(Number(event.target.value), minVal + step)
            setMaxVal(value)
          }}
          className="absolute w-full h-1 -top-1 appearance-none bg-transparent pointer-events-none z-40"
          style={{ height: "10px", marginTop: "15px" }}
        />
      </div>

      <style jsx>{`
        input[type="range"] {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 2px;
          background: transparent;
          outline: none;
        }

        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 25px;
          height: 25px;
          border-radius: 50%;
          background: ${thumbColor};
          cursor: pointer;
          pointer-events: auto;
        }

        input[type="range"]::-moz-range-thumb {
          width: 25px;
          height: 25px;
          border-radius: 50%;
          background: ${thumbColor};
          cursor: pointer;
          border: none;
          pointer-events: auto;
        }

        /* Fix for Firefox to ensure the thumb is visible */
        input[type="range"]::-moz-range-track {
          background: transparent;
        }
      `}</style>
    </div>
  )
}