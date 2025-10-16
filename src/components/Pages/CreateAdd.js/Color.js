const Color = ({ color, setColor }) => {
  const colors = [
    { name: "White", hex: "#FFFFFF" },
    { name: "Silver", hex: "#C0C0C0" },
    { name: "Black", hex: "#000000" },
    { name: "Grey", hex: "#808080" },
    { name: "Blue", hex: "#007BFF" },
    { name: "Green", hex: "#28A745" },
    { name: "Red", hex: "#DC3545" },
    { name: "Gold", hex: "#FFD700" },
    { name: "Maroon", hex: "#800000" },
    { name: "Beige", hex: "#F5F5DC" },
    { name: "Pink", hex: "#FF1493" },
    { name: "Brown", hex: "#8B4513" },
    { name: "Unlisted", hex: "#F0F0F0" },
  ];

  return (
    <div className="relative min-h-screen flex flex-col">
      <h2 className="font-regularPlus mt-4 text-sm -ml-4 text-blackColor mb-5 px-4">Select Your Color</h2>
      <div className="grid grid-cols-2 gap-4 flex-grow overflow-y-auto px-4 pb-16">
        {colors.map((item) => (
          <div
            key={item.name}
            className={`flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all 
              ${color === item.name ? "border-blackColor border" : "border-transparent"}`}
            onClick={() => setColor(item.name)}
          >
            <span className="text-[15px] font-regularPlus text-blackColor transition-all">
              {item.name}
            </span>
            <div
              className={`w-14 h-14 rounded-full border-[1px] transition-all 
                ${color === item.name ? "border-blackColor" : "border-blackColor "}`}
              style={{ backgroundColor: item.hex }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Color;