// pages/CarDetailPage.js
import React, { useState, useEffect } from 'react';
import CarSEO from '../../components/seo/CarSEO';
import carsData from '../../assets/jsons/car_models.json'; // Your JSON file

const CarDetailPage = ({ carSlug }) => {
  const [carInfo, setCarInfo] = useState(null);
  const [brandName, setBrandName] = useState('');

  useEffect(() => {
    // Find car by slug
    const car = carsData.find(c => c.url_slug === carSlug);
    if (car) {
      setCarInfo(car);
      setBrandName(car.label.split(' ')[0]);
    }
  }, [carSlug]);

  if (!carInfo) {
    return <div>Car not found</div>;
  }

  return (
    <div>
      <CarSEO carData={carInfo} brandName={brandName} />
      
      <div className="car-detail-content">
        <h1>{carInfo.label}</h1>
        <div className="car-info">
          <h2>About {carInfo.label}</h2>
          <p>
            The {carInfo.label} is one of the most popular cars in its category. 
            Find detailed specifications, price, and reviews for {carInfo.label}.
          </p>
          
          <div className="car-specs">
            <h3>{carInfo.label} Specifications</h3>
            {/* Add your car specifications here */}
          </div>
          
          <div className="car-price">
            <h3>{carInfo.label} Price</h3>
            {/* Add price information */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarDetailPage;