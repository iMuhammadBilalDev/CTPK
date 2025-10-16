"use client";

import { Loader2 } from "lucide-react";
// Import React hooks for state management, DOM references, and side effects
import { useState, useRef, useEffect } from "react";

// OfferPopup component receives props for offer details, UI control, and state
const OfferPopup = ({
  currentOffer, // Current offer amount
  demandPrice, // Seller's demand price
  onClose, // Callback to close the popup
  onSubmit, // Callback to submit the offer
  isLoading, // Loading state for submission
  error, // Error message, if any
}) => {
  // State to manage the offer amount input
  const [offerAmount, setOfferAmount] = useState(currentOffer.toString());
  // Ref for input element to manage focus and selection
  const inputRef = useRef(null);
  // Ref for modal to detect clicks outside
  const modalRef = useRef(null);

  // Effect to focus and select input on mount, and handle ESC key
  useEffect(() => {
    // Focus and select input field when component mounts
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }

    // Handle ESC key to close popup when not loading
    const handleEscKey = (e) => {
      if (e.key === "Escape" && !isLoading) onClose();
    };

    // Add keydown event listener
    document.addEventListener("keydown", handleEscKey);
    // Cleanup event listener on unmount
    return () => document.removeEventListener("keydown", handleEscKey);
  }, [isLoading, onClose]); // Dependencies: re-run if isLoading or onClose changes

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent default form behavior
    // Convert offer amount to number, removing commas
    const numericOffer = Number(offerAmount.replace(/,/g, ""));
    onSubmit(numericOffer); // Call submit callback with numeric offer
  };

  // Handle clicks on the backdrop to close popup
  const handleBackdropClick = (e) => {
    // Close popup if click is outside modal and not loading
    if (
      modalRef.current &&
      !modalRef.current.contains(e.target) &&
      !isLoading
    ) {
      onClose();
    }
  };

  // Handle input changes, allowing only numbers
  const handleInputChange = (e) => {
    // Remove non-numeric characters from input
    const value = e.target.value.replace(/[^0-9]/g, "");
    setOfferAmount(value); // Update state with cleaned value
  };

  // Format number with commas for display
  const formatNumber = (num) => {
    if (!num) return "0"; // Return "0" if empty
    return Number(num).toLocaleString(); // Add commas for readability
  };

  // Convert number to words (e.g., 123 -> One Hundred Twenty Three)
  const numberToWords = (num) => {
    if (isNaN(num)) return ""; // Return empty string for invalid numbers
    if (num === 0) return "Zero"; // Handle zero case

    // Arrays for word representations
    const units = [
      "",
      "One",
      "Two",
      "Three",
      "Four",
      "Five",
      "Six",
      "Seven",
      "Eight",
      "Nine",
    ];
    const teens = [
      "Ten",
      "Eleven",
      "Twelve",
      "Thirteen",
      "Fourteen",
      "Fifteen",
      "Sixteen",
      "Seventeen",
      "Eighteen",
      "Nineteen",
    ];
    const tens = [
      "",
      "Ten",
      "Twenty",
      "Thirty",
      "Forty",
      "Fifty",
      "Sixty",
      "Seventy",
      "Eighty",
      "Ninety",
    ];

    // Convert millions (crore in PKR)
    const convertMillions = (n) => {
      if (n >= 10000000)
        return `${convertMillions(Math.floor(n / 10000000))} Crore${
          n % 10000000 ? ` ${convertThousands(n % 10000000)}` : ""
        }`;
      return convertThousands(n);
    };

    // Convert lakhs (100,000s)
    const convertThousands = (n) => {
      if (n >= 100000)
        return `${convertThousands(Math.floor(n / 100000))} Lakh${
          n % 100000 ? ` ${convertHundreds(n % 100000)}` : ""
        }`;
      return convertHundreds(n);
    };

    // Convert thousands and hundreds
    const convertHundreds = (n) => {
      if (n >= 1000)
        return `${convertHundreds(Math.floor(n / 1000))} Thousand${
          n % 1000 ? ` ${convertHundreds(n % 1000)}` : ""
        }`;
      if (n >= 100)
        return `${units[Math.floor(n / 100)]} Hundred${
          n % 100 ? ` and ${convertTens(n % 100)}` : ""
        }`;
      return convertTens(n);
    };

    // Convert tens and units
    const convertTens = (n) => {
      if (n < 10) return units[n];
      if (n >= 10 && n < 20) return teens[n - 10];
      return `${tens[Math.floor(n / 10)]}${n % 10 ? ` ${units[n % 10]}` : ""}`;
    };

    return convertMillions(num); // Start conversion from millions
  };

  // Convert offer amount to words
  const amountInWords = numberToWords(
    Number.parseInt(offerAmount.replace(/,/g, ""))
  );
  // Format offer amount for display
  const formattedAmount = formatNumber(offerAmount);

  // Render the popup UI
  return (
    // Backdrop: semi-transparent overlay
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-end justify-center"
      onClick={handleBackdropClick}
    >
      {/* Modal content */}
      <div
        ref={modalRef}
        className="bg-whiteText w-full   p-6 space-y-6"
      >
        {/* Header: Title and current demand price */}
        <div className="flex justify-between items-center">
          <h2 className="text-md font-mediumPlus -mt-2  text-blackColor">
            Enter Your Offer
          </h2>
          <div className="text-xs px-2 font-lightPlus -mt-2 border border-blackColor rounded-full">
            Current: PKR {formatNumber(demandPrice)}
          </div>
        </div>

        {/* Form for entering offer */}
        <form onSubmit={handleSubmit} className="space-y-16">
          {/* Input field for offer amount */}
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={formattedAmount}
              onChange={handleInputChange}
              placeholder="Enter amount"
              required
              disabled={isLoading}
              className="peer w-full border border-blackColor rounded-lg py-3 pl-12 pr-4 text-blackColor text-base focus:outline-none"
            />
            {/* Floating label */}
            <label className="absolute left-4 -top-3 font-lightPlus text-sm bg-whiteText px-1 text-blackColor peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-focus:-top-3 peer-focus:text-sm">
              Offer
            </label>
            {/* Currency indicator */}
            <span className="absolute left-4 top-1/3 font-lightPlus -translate-y-1/2 text-sm text-blackColor">
              PKR
            </span>
            <p className="text-sm font-lightPlus  text-black/80 leading-relaxed">
            {offerAmount ? `${amountInWords.toLowerCase()} ` : "Zero PKR"}
          </p>
          </div>

          {/* Display amount in words */}
          

          {/* Error message, if any */}
          {error && <p className="text-xs text-red-500">{error}</p>}

          {/* Submit button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-black text-white py-4 text-sm font-regular rounded-full font-medium text-base transition-all hover:bg-black/90"
          >
            {isLoading ? (
              <>
                <div className="flex items-center justify-center text-center">
                  <Loader2 className="h-6 w-6 animate-spin text-blackColor" />
                </div>
              </>
            ) : (
              "Submit"
            )}{" "}
          </button>
        </form>
      </div>
    </div>
  );
};

// Export the component
export default OfferPopup;
