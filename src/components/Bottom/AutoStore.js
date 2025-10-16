import Navbar from "../Navbar";
import BottomNav from "../BottomNavi";
import { useNavigate } from "react-router";
import NearMeOutlinedIcon from '@mui/icons-material/NearMeOutlined';
import TireRepairOutlinedIcon from '@mui/icons-material/TireRepairOutlined';
const CardButton = ({ icon: Icon, title, onClick }) => {
  return (
    <div
      onClick={onClick}
      className="flex flex-col items-center justify-center border rounded-lg shadow-md hover:shadow-lg cursor-pointer w-36 h-28"
    >
      <Icon className="text-lg text-blackColor" />
      <span className="text-[11px] font-lightPlus text-blackColor whitespace-nowrap mt-2">
        {title}
      </span>
    </div>
  );
};

const Autostore = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="flex flex-1 justify-center items-start gap-2 px-6 mt-24">
        <CardButton
          icon={TireRepairOutlinedIcon}
          title="All Autostores"
          onClick={() => navigate("/all-autostores")}
        />
        <CardButton
          icon={NearMeOutlinedIcon}
          title="All Inventories"
          onClick={() => navigate("/all-inventories")}
        />
        <CardButton
          icon={() => (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="24px"
              viewBox="0 -960 960 960"
              width="24px"
              fill="#1f1f1f"
            >
              <path d="M480-480q-60 0-102-42t-42-102q0-60 42-102t102-42q60 0 102 42t42 102q0 60-42 102t-102 42ZM192-192v-96q0-23 12.5-43.5T239-366q55-32 116.5-49T480-432q63 0 124.5 17T721-366q22 13 34.5 34t12.5 44v96H192Z" />
            </svg>
          )}
          title="My Autostore"
          onClick={() => navigate("/owner-autostore")}
        />

      </div>

      <BottomNav />
    </div>
  );
};

export default Autostore;
