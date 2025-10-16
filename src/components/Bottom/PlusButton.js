import { useNavigate } from "react-router-dom"; 
import TwoWheelerOutlinedIcon from '@mui/icons-material/TwoWheelerOutlined';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
const PlusBottomPopup = ({ isOpen, setIsOpen }) => {
  const navigate = useNavigate(); 

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsOpen(false)}
        ></div>
      )}

      {/* Bottom Sheet Modal */}
      <div
        className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl p-5 shadow-lg transition-transform duration-300 z-50 ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <h2 className="text-center text-[20px] text-blackColor font-regularPlus mb-4">Choose an option</h2>
        <div className="flex flex-col px-6 py-4 space-y-3">
          {/* Car Button */}
          <button
            className="flex justify-between w-full items-center py-1 rounded-lg transition-colors duration-200"
            onClick={() => {
              console.log("Car selected");
              setIsOpen(false);
              navigate("/createcaradd"); 
            }}
          >
            <span className="text-[15px] font-regularPlus text-blackColor">Car</span>
            <DirectionsCarIcon className="text-2xl text-gray-700" /> 
          </button>

          {/* Bike Button */}
          <button
            className="flex justify-between w-full items-center py-1 rounded-lg transition-colors duration-200"
            onClick={() => {
              console.log("Bike selected");
              setIsOpen(false);
              navigate("/createbikeadd"); 
            }}
          >
            <span className="text-[15px] font-regularPlus text-blackColor">Bike</span>
            <TwoWheelerOutlinedIcon className="text-2xl text-gray-700" /> {/* Black bike icon */}
          </button>
        </div>
      </div>
    </>
  );
};

export default PlusBottomPopup;