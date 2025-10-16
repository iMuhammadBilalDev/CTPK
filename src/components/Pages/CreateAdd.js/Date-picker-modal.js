
import React, { useState } from "react"
import { Pencil } from "lucide-react"

const DatePickerModal = ({ onSelect, onCancel }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())

  const daysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate()
  }

  const firstDayOfMonth = (year, month) => {
    return new Date(year, month, 1).getDay()
  }

  const monthName = currentMonth.toLocaleString("default", { month: "long" })
  const year = currentMonth.getFullYear()

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(year, currentMonth.getMonth() - 1, 1))
  }

  const handleNextMonth = () => {
    setCurrentMonth(new Date(year, currentMonth.getMonth() + 1, 1))
  }

  const handleDateClick = (day) => {
    const newDate = new Date(year, currentMonth.getMonth(), day)
    setSelectedDate(newDate)
  }

  const handleConfirm = () => {
    onSelect(selectedDate)
  }

  const renderCalendarDays = () => {
    const days = []
    const totalDays = daysInMonth(year, currentMonth.getMonth())
    const firstDayOfWeek = firstDayOfMonth(year, currentMonth.getMonth())

    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push(<div key={`empty-${i}`} className="h-10 w-10 flex items-center justify-center text-gray-300"></div>)
    }

    for (let day = 1; day <= totalDays; day++) {
      const date = new Date(year, currentMonth.getMonth(), day)
      const isSelected =
        selectedDate &&
        date.getDate() === selectedDate.getDate() &&
        date.getMonth() === selectedDate.getMonth() &&
        date.getFullYear() === selectedDate.getFullYear()

      days.push(
        <button
          key={day}
          onClick={() => handleDateClick(day)}
          className={`h-10 w-10 flex items-center justify-center rounded-full ${isSelected ? "bg-black text-white" : "hover:bg-gray-100 text-gray-700"
            }`}
        >
          {day}
        </button>
      )
    }

    return days
  }

  const dayOfWeek = selectedDate.toLocaleString("default", { weekday: "short" })
  const monthOfYear = selectedDate.toLocaleString("default", { month: "short" })
  const dayOfMonth = selectedDate.getDate()

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-3xl w-full max-w-sm mx-8">
        <div className="p-4">
          <h2 className="text-sm font-regularPlus mb-4">Select date</h2>

          <div className="flex items-center justify-between mb-4 border-b border-black pb-4">
            <div className="text-3xl font-regularPlus">
              {dayOfWeek}, {monthOfYear} {dayOfMonth}
            </div>
            <button className="p-2">
              <Pencil size={20} />
            </button>
          </div>

          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center text-sm font-regular gap-2">
              <span>
                {monthName} {year}
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="12"
                height="12"
                fill="currentColor"
                viewBox="0 0 16 16"
                className="ml-auto text-gray-500"
              >
                <path fillRule="evenodd" d="M1.5 5.5l6 6 6-6h-12z" />
              </svg>
            </div>
            <div className="flex gap-4">
              <button onClick={handlePrevMonth} className="p-4">
                &lt;
              </button>
              <button onClick={handleNextMonth} className="p-4">
                &gt;
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-4 font-regular text-[15px]">
            <div className="h-10 flex items-center justify-center font-medium">S</div>
            <div className="h-10 flex items-center justify-center font-medium">M</div>
            <div className="h-10 flex items-center justify-center font-medium">T</div>
            <div className="h-10 flex items-center justify-center font-medium">W</div>
            <div className="h-10 flex items-center justify-center font-medium">T</div>
            <div className="h-10 flex items-center justify-center font-medium">F</div>
            <div className="h-10 flex items-center justify-center font-medium">S</div>
            {renderCalendarDays()}
          </div>

          <div className="flex justify-end pt-2 ">
            <button onClick={onCancel} className="px-4 py-2 text-black  text-sm font-regular">
              Cancel
            </button>
            <button onClick={handleConfirm} className="px-4 py-2 text-black text-sm font-regular">
              OK
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DatePickerModal