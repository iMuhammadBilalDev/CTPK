import { useState } from "react";
import PlusBottomPopup from "./Bottom/PlusButton";
import { useNavigate } from "react-router";
import HomeIcon from '@mui/icons-material/Home';
import PersonIcon from '@mui/icons-material/Person';

const BottomNav = () => {
  const [active, setActive] = useState("home");
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <div className="fixed bottom-0 left-0 w-full bg-whiteText flex justify-around items-center z-40">
        <div
          className={`flex flex-col items-center py-2 px-3 ${active === "home" ? "text-black" : "text-gray-500"}`}
          onClick={() => {
            setActive("home");
            navigate("/");
          }}
        >
          <HomeIcon className="text-[22px] " />
          <span className="text-[12px] font-lightPlus text-black">Home</span>
        </div>

        <div
          className={`flex flex-col items-center py-2 px-3 ${active === "feed" ? "text-black" : "text-gray-500"}`}
          onClick={() => {
            setActive("feed");
            navigate("/feed");
          }}
        >
          <span className="material-symbols-outlined text-[22px] ">dynamic_feed</span>
          <span className="text-[12px] font-lightPlus text-black">Feed</span>
        </div>

        <div className="flex flex-col items-center py-2 px-3" onClick={() => setIsOpen(true)}>
          <div className="bg-black text-white p-4 -mt-6 rounded-2xl flex items-center justify-center shadow-lg">
            <span className="material-symbols-outlined text-[24px]">add</span>
          </div>
          <span className="text-[13px] font-lightPlus text-black mt-2">Sell Now</span>
        </div>

        <div
          className={`flex flex-col items-center py-2 px-3 ${active === "autostore" ? "text-black" : "text-gray-500"}`}
          onClick={() => {
            setActive("autostore");
            navigate("/autostore");
          }}
        >
          <span className="material-symbols-outlined text-[22px] ">shop</span>
          <span className="text-[12px] font-lightPlus text-black">Autostore</span>
        </div>

        <div
          className={`flex flex-col items-center py-2 px-3 ${active === "profile" ? "text-black" : "text-gray-500"}`}
          onClick={() => {
            setActive("profile");
            navigate("/profile");
          }}
        >
          <PersonIcon className="text-[22px]" />
          <span className="text-[12px] font-lightPlus text-black">Profile</span>
        </div>
      </div>

      <PlusBottomPopup isOpen={isOpen} setIsOpen={setIsOpen} />
    </>
  );
};

export default BottomNav;
