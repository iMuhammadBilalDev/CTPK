import { useState } from "react";

const Price = ({ price, setPrice }) => {
  const [isFocused, setIsFocused] = useState(false);

  const numberToIndianWords = (num) => {
    const number = parseInt(num.replace(/PKR |,/g, ""));
    if (isNaN(number)) return "Zero";
    if (number === 0) return "Zero";

    const units = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', 'Ten', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const scales = ['', 'Thousand', 'Lakh', 'Crore', 'Arab'];

    const convertLessThanHundred = (n) => {
      if (n < 10) return units[n];
      if (n < 20) return teens[n - 10];
      return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + units[n % 10] : '');
    };

    const convertLessThanThousand = (n) => {
      if (n < 100) return convertLessThanHundred(n);
      return units[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' and ' + convertLessThanHundred(n % 100) : '');
    };

    if (number < 1000) return convertLessThanThousand(number);

    let result = '';
    let remaining = number;
    let scaleIndex = 0;

    while (remaining > 0) {
      if (scaleIndex >= scales.length) {
        return "Amount too large";
      }

      let chunk;
      if (scaleIndex === 0) {
        chunk = remaining % 1000;
        remaining = Math.floor(remaining / 1000);
      } else {
        chunk = remaining % 100;
        remaining = Math.floor(remaining / 100);
      }

      if (chunk !== 0) {
        let chunkText;
        if (scaleIndex === 0) {
          chunkText = convertLessThanThousand(chunk);
        } else {
          chunkText = convertLessThanHundred(chunk);
        }
        result = chunkText + (scales[scaleIndex] ? ' ' + scales[scaleIndex] : '') + (result ? ' ' + result : '');
      }

      scaleIndex++;
    }

    return result.trim();
  };

  const formatNumberWithIndianCommas = (num) => {
    const numberStr = num.toString();
    if (numberStr === "0") return "PKR 0";
    let formatted = numberStr.slice(-3);
    let remaining = numberStr.slice(0, -3);

    while (remaining.length > 0) {
      const chunk = remaining.slice(-2);
      formatted = chunk + "," + formatted;
      remaining = remaining.slice(0, -2);
    }

    return `PKR ${formatted}`;
  };

  const handleInputChange = (e) => {
    let value = e.target.value.replace(/PKR |,/g, "");
    if (!value) {
      setPrice("PKR 0");
      return;
    }

    // Ensure only numeric input is processed
    if (!/^\d+$/.test(value)) {
      setPrice(price || "PKR 0"); // Retain previous valid price if input is invalid
      return;
    }

    const numericValue = parseInt(value, 10);
    if (isNaN(numericValue)) {
      setPrice("PKR 0");
      return;
    }

    // Restrict to 1 Arab (1,00,00,00,000)
    const maxValue = 1000000000; // 1 Arab
    if (numericValue > maxValue) {
      setPrice(formatNumberWithIndianCommas(maxValue));
      return;
    }

    // Format and set the valid input
    const formattedValue = formatNumberWithIndianCommas(numericValue);
    setPrice(formattedValue);
  };

  const isLabelFloating = isFocused || (price && price !== "PKR 0");

  return (
    <div className="mt-4">
      <h2 className="text-[15px] font-regularPlus text-black">Enter Price</h2>
      <div className="relative mt-2">
        <input
          type="text"
          value={price || ""}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={handleInputChange}
          className="peer bg-transparent h-12 w-full text-sm font-lightPlus pl-4 pr-4 border border-black rounded-lg text-black placeholder-transparent focus:ring-1 focus:ring-black focus:border-black focus:outline-none"
          placeholder=" "
          id="price-input"
        />
        <label
          htmlFor="price-input"
          className={`absolute left-2 -top-3 text-[15px] font-lightPlus px-1 text-black bg-white transition-all ${
            isLabelFloating ? "text-xs" : "top-3.5 text-base peer-placeholder-shown:text-black"
          }`}
        >
          Price
        </label>
        <p className="text-black text-small font-lightPlus ">
          {numberToIndianWords(price || "PKR 0")} PKR
        </p>
      </div>
    </div>
  );
};

export default Price;