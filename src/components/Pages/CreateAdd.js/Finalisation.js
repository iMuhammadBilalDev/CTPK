"use client";

import { useState, useEffect } from "react";
import { Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DatePickerModal from "./Date-picker-modal";
import TimePickerModal from "./TimePicckerModal";

const Finalisation = ({
  selectedImages,
  coverImage,
  location,
  model,
  color,
  registeredYear,
  kmsDriven,
  features,
  price,
  description,
  condition,
  transmission,
  fuelType,
  onSubmit,
}) => {
  const navigate = useNavigate();
  const [openIndex, setOpenIndex] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [activeCalendar, setActiveCalendar] = useState(null);

  const [startDate, setStartDate] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [endTime, setEndTime] = useState(null);

  const [showError, setShowError] = useState(false);

  useEffect(() => {
    let timer;
    if (showError) {
      timer = setTimeout(() => {
        setShowError(false);
      }, 3000);
    }
    return () => clearTimeout(timer);
  }, [showError]);

  const toggleAccordion = (index) => {
    setOpenIndex(openIndex === index ? null : index);
    setShowError(false);
  };

  const handleCalendarClick = (type) => {
    setActiveCalendar(type);
    setShowDatePicker(true);
  };

  const handleDateSelect = (date) => {
    if (activeCalendar === "start") {
      setStartDate(date);
    } else if (activeCalendar === "end") {
      setEndDate(date);
    }
    setSelectedDate(date);
    setShowDatePicker(false);
    setShowTimePicker(true);
  };

  const handleTimeSelect = (time) => {
    if (activeCalendar === "start") {
      setStartTime(time);
    } else if (activeCalendar === "end") {
      setEndTime(time);
    }
    setSelectedTime(time);
    setShowTimePicker(false);
  };

  const areTimesSelected = () => {
    return startDate && startTime && endDate && endTime;
  };

  const formatDate = (date) => {
    if (!date) return "";
    const options = { weekday: "short", month: "short", day: "numeric" };
    return date.toLocaleDateString("en-US", options);
  };

  const formatTime = (time) => {
    if (!time) return "";
    return `${time.hours}:${time.minutes.toString().padStart(2, "0")} ${time.period}`;
  };

  const handleSubmit = () => {
    if (openIndex === 0 || openIndex === 1) {
      if (!features || !price || !description) {
        setShowError(true);
        return;
      }
    } else if (openIndex === 2) {
      if (!areTimesSelected() || !features || !price || !description) {
        setShowError(true);
        return;
      }
    } else {
      setShowError(true);
      return;
    }

    setShowError(false);

    const submissionData = {
      financingType: financingTypes[openIndex].title,
      startDateTime:
        openIndex === 2
          ? {
              date: startDate,
              time: startTime,
            }
          : null,
      endDateTime:
        openIndex === 2
          ? {
              date: endDate,
              time: endTime,
            }
          : null,
      features,
      price,
      description,
      selectedImages,
      coverImage,
      location,
      model,
      color,
      registeredYear,
      kmsDriven,
      condition,
      transmission,
      fuelType,
    };

    try {
      if (onSubmit) {
        onSubmit(submissionData);
      }
      navigate("/add-preview", { state: submissionData });
    } catch (err) {
      setShowError(true);
    }
  };

  console.log("selectedDate", selectedDate);
  console.log("selectedTime", selectedTime);

  const financingTypes = [
    {
      title: "Listing",
      description:
        "This Ad will first get approved before actually getting listed and will be live on the Car Trader Pk Until you mark the Ads as sold.",
      button: "Continue",
    },
    {
      title: "Untimed Offers",
      description:
        "This Ad will first get approved before actually getting listed and will be live on the Car Trader Pk Until you mark the Ads as sold.",
      button: "Continue",
    },
    {
      title: "Timed Offers",
      description:
        "This Ad will first get approved before actually getting listed and will be live on the Car Trader Pk until you mark the Ad as sold",
      button: "Continue",
      hasTiming: true,
    },
  ];

  return (
    <div className="mt-4 space-y-4 relative">
      <div className="space-y-3 text-blackColor">
        {financingTypes.map((item, index) => (
          <div key={index} className="border border-blackColor rounded-lg">
            <button
              onClick={() => toggleAccordion(index)}
              className={`w-full flex items-center py-4 px-3 text-[15px] font-regularPlus transition-all rounded-t-md ${
                openIndex === index ? "bg-blackColor text-whiteText" : "text-blackColor"
              }`}
            >
              {openIndex === index && <span className="mr-2">✓</span>}
              {item.title}
            </button>
            {openIndex === index && (
              <div className="py-2 px-4 border-t border-blackColor bg-blackColor">
                <p className="text-whiteText text-[14px] font-regular">{item.description}</p>
                {item.hasTiming && (
                  <div className="mt-2 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-whiteText text-sm font-regular">Starting Time</span>
                      <div className="flex items-center">
                        {startDate && (
                          <span className="text-whiteText mr-2 text-xs font-regular">
                            {formatDate(startDate)} {startTime ? formatTime(startTime) : ""}
                          </span>
                        )}
                        <button
                          className="p-2 bg-[#333333] text-whiteText rounded-full"
                          onClick={() => handleCalendarClick("start")}
                        >
                          <Calendar className="text-whiteText " size={18} />
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-whiteText text-sm font-regular">Ending Time</span>
                      <div className="flex items-center">
                        {endDate && (
                          <span className="text-whiteText font-regular mr-2">
                            {formatDate(endDate)} {endTime ? formatTime(endTime) : ""}
                          </span>
                        )}
                        <button
                          className="p-2 mb-2 bg-[#333333] text-whiteText rounded-full"
                          onClick={() => handleCalendarClick("end")}
                        >
                          <Calendar className="text-whiteText" size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                <button
                  className="mt-1 mb-2 w-full bg-whiteText text-blackColor py-2.5 text-sm font-regular rounded-full transition"
                  onClick={handleSubmit}
                >
                  {item.button}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {showDatePicker && <DatePickerModal onSelect={handleDateSelect} onCancel={() => setShowDatePicker(false)} />}
      {showTimePicker && <TimePickerModal onSelect={handleTimeSelect} onCancel={() => setShowTimePicker(false)} />}

      {showError && (
        <div className="fixed bottom-0 left-0 right-0 bg-blackColor text-whiteText p-4 z-50 animate-slideUp">
          <div>
            <p className="text-lg font-medium">Error During Ad Creation</p>
            <p className="text-base">Make Sure You Have Filled Every Field</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Finalisation;