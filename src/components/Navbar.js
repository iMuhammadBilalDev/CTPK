import logo from "../assets/images/ctlognotext.png";
import { useNavigate } from "react-router";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";

const Navbar = () => {
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 w-full px-4 bg-whiteText z-10">
      <div className="flex items-center justify-between">
        {/* Left: Logo and Title */}
        <div className="flex items-center gap-2">
          <img src={logo} alt="Logo" className="h-14" />
          <h1 className="text-large text-blackColor  font-semiBoldPlus">
            Car Trader Pk
          </h1>
        </div>

        {/* Right: Icons */}
        <div className="flex gap-6 items-center">
          {/* Notifications Icon */}
          <div className="relative cursor-pointer" onClick={() => navigate("/notifications")}>
            <NotificationsNoneOutlinedIcon />
            <span className="absolute top-0 right-0 -mt-1 -mr-1 bg-[#b3261e] rounded-full w-2.5 h-2.5 border-[2px] border-white"></span>
          </div>

          {/* Cart Icon */}
          <div className="cursor-pointer" onClick={() => navigate("/brandnewcar")}>
            <span className="material-symbols-outlined">shopping_cart</span>
          </div>

          {/* Chat Icon */}
          <div className="cursor-pointer" onClick={() => navigate("/underdevelop")}>
            <span className="material-symbols-outlined">chat</span>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
