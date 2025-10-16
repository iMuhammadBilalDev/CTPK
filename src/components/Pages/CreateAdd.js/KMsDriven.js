import { useState } from "react";

const KmsDriven = ({ kmsDriven, setKmsDriven }) => {
  const [isFocused, setIsFocused] = useState(false);

  const numberToEnglishWords = (num) => {
    const number = parseInt(num.replace(/KMS |,/g, ""));
    if (isNaN(number)) return "Zero";
    if (number === 0) return "Zero";

    const units = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', 'Ten', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const scales = ['', 'Thousand', 'Million', 'Billion'];

    const convertLessThanOneThousand = (n) => {
      if (n === 0) return '';
      if (n < 10) return units[n];
      if (n < 20) return teens[n - 10];
      if (n < 100) {
        return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + units[n % 10] : '');
      }
      return units[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' ' + convertLessThanOneThousand(n % 100) : '');
    };

    if (number < 1000) return convertLessThanOneThousand(number);

    let result = '';
    let scaleIndex = 0;
    let remaining = number;

    while (remaining > 0) {
      const chunk = remaining % 1000;
      if (chunk > 0) {
        const chunkText = convertLessThanOneThousand(chunk);
        result = chunkText + (scales[scaleIndex] ? ' ' + scales[scaleIndex] : '') + (result ? ' ' + result : '');
      }
      remaining = Math.floor(remaining / 1000);
      scaleIndex++;
    }

    return result;
  };

  const formatNumberWithCommas = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  const handleInputChange = (e) => {
    let value = e.target.value.replace(/KMS |,/g, "");
    if (!value) {
      setKmsDriven("KMS 0");
      return;
    }
    const numericValue = parseInt(value);
    if (isNaN(numericValue)) {
      setKmsDriven("KMS 0");
      return;
    }
    const formattedValue = formatNumberWithCommas(numericValue);
    setKmsDriven(`KMS ${formattedValue}`);
  };

  const isLabelFloating = isFocused || (kmsDriven && kmsDriven !== "KMS 0");

  return (
    <div className="mt-5">
      <h2 className="text-[15px] font-regularPlus text-blackColor">
        Enter total KMs Driven
      </h2>
      <div className="relative mt-3">
        <input
          type="text"
          value={kmsDriven || "KMS 0"}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={handleInputChange}
          className="peer bg-transparent  h-12 w-full pl-2 pr-4 border border-blackColor rounded-xl text-blackColor placeholder-transparent focus:ring-1 focus:ring-black focus:border-blackColor focus:outline-none"
          placeholder="Kms"
        />
        <label
          className={`absolute left-2 text-[13px] font-lightPlus px-1 text-blackColor bg-whiteText transition-all ${
            isLabelFloating
              ? "-top-3 text-sm font-lightPlus"
              : "top-3 text-base peer-placeholder-shown:text-blackColor"
          }`}
        >
          Kms Driven
        </label>
        <p className="text-black text-small mt-1 px-1">
          {numberToEnglishWords(kmsDriven || "KMS 0")} Kilometers
        </p>
      </div>
    </div>
  );
};

export default KmsDriven;