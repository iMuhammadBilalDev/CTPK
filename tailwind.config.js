// tailwind.config.js
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        poppins: ["Poppins", "sans-serif"],
      },
      fontSize: {
        small: "10px",
        medium: "14px",
        mediumPlus: "16px",
        large: "18px",
      },
      colors: {
        fontColor: "#333333",
        blackColor: "#000000",
        iconColor: "#616161",
        placeholderColor: "#49454f",
        whiteText: "#ffffff",
      },

      fontWeight: {

        regularPlus: '425',
        regular: "400",
        lightPlus: '350',
        semiBoldPlus:'500',
        mediumPlus: '525',
      },
    },
  },
  plugins: [],
  
};

