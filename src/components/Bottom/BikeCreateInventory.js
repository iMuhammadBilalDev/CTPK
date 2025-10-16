import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router";
const BikeCreateInventory = () => {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col h-screen bg-whiteText">
      {/* Header Section */}
      <div className="flex items-center gap-8 p-4">
        <div className="pr-4"> {/* Moves arrow slightly to the right */}
          <ArrowLeft
            className=" cursor-pointer text-blackColor"
            onClick={() => navigate('/')}
          />
        </div>
        <h1 className="text-lg font-semibold text-blackColor">
          Create Inventory
        </h1>
      </div>

      

      {/* Main Content */}
      <div className="flex justify-center items-center flex-grow ">
        <div className="w-[90%] max-w-md ">
          <div className="mt-4 w-full h-screen bg-gray-300 "></div>
        </div>
      </div>
    </div>
  );
};

export default BikeCreateInventory;
