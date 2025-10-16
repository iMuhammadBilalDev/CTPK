import React from "react";

const CarDetail = ({ car, onClose }) => {
  if (!car) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white p-4 rounded-lg">
        <h2 className="text-xl font-bold">{car.car_label}</h2>
        <p>Total Price: PKR {car.car_price.toLocaleString()}</p>
        <p>Fuel Type: {car.fuel_type}</p>
        <p>Assembly: {car.assembly}</p>
        <p>Mileage: {car.mileage}</p>
        <p>Transmission: {car.transmission}</p>
        <p>Engine Size: {car.engine_size}</p>
        <p>Expected Delivery Date: {new Date(car.expected_delivery_date).toLocaleDateString()}</p>
        <button onClick={onClose} className="mt-4 bg-blue-500 text-white px-4 py-2 rounded">
          Close
        </button>
      </div>
    </div>
  );
};

export default CarDetail;