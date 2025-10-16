import React from 'react';
import { useNavigate } from 'react-router-dom';
import workshop from '../assets/images/workshop.png';
import Inspection from '../assets/images/inspection.png';
import showroom from '../assets/images/sellitforme.png';
import carfinancing from '../assets/images/mysheet.png';

const data = [
  { title: "Workshops", icon: <img src={workshop} alt="workshop" style={{ width: '70px', height: '70px' }} />, route: "/workshop" }, 
  { title: "Car Financing", icon: <img src={carfinancing} alt="car financing" style={{ width: '70px', height: '70px' }} />, route: "/car-financing" },
  { title: "Inspection", icon: <img src={Inspection} alt="inspection" style={{ width: '70px', height: '70px' }} />, route: "/underdevelop" },  
  { title: "Car Trader Events", icon: <img src={showroom} alt="car trader events" style={{ width: '70px', height: '70px' }} />, route: "/events" }
];


const PkService = () => {
  const navigate = useNavigate(); 

  const handleClick = (route) => {
    navigate(route); 
  };

  return (
    <div className="container px-2 mt-1">
      <h1 className="text-blackColor font-medium text-large mb-2 mt-2">Car Trader Pk Service</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {data.map((item, index) => (
          <div
            key={index}
            className="bg-whiteText p-6 rounded-lg shadow-sm transition-all duration-300 cursor-pointer"
            onClick={() => handleClick(item.route)} 
          >
            <div className="w-full h-12 flex justify-center items-center mb-4">
              {item.icon}
            </div>
            <h3 className="text-medium text-center font-regularPlus text-blackColor break-words whitespace-normal">
            {item.title}
            </h3>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PkService;
