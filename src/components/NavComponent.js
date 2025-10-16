import { useState, useEffect } from "react";
import { FaArrowLeft } from "react-icons/fa";

const NavComponent = () => {
  const [scroll, setScroll] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScroll(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 w-full flex items-center justify-between px-4 py-3 transition-all duration-300 ${scroll ? "bg-gray-200 shadow-md" : "bg-white"}`}>
      {/* Left side: Arrow + Text */}
      <div className="flex items-center gap-2">
        <FaArrowLeft className="text-black text-xl" />
        <span className="text-lg font-semibold">Feature Cars</span>
      </div>

      {/* Right Side: Hamburger Menu */}
      <div className="flex flex-col gap-1">
        <div className="w-6 h-[3px] bg-black"></div>
        <div className="w-3 h-[3px] bg-black"></div>
        <div className="w-1.5 h-[3px] bg-black"></div>
      </div>
    </nav>
  );
};

export default NavComponent;
