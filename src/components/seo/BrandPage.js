// pages/BrandPage.js
import React, { useState, useEffect } from 'react';
import BrandSEO from '../../components/seo/BrandSEO';
import  groupCarsByBrand  from '../../components/seo/carDataProcessor';
import carsData from '../data/cars.json';

const BrandPage = ({ brandName }) => {
  const [brandModels, setBrandModels] = useState([]);

  useEffect(() => {
    const groupedCars = groupCarsByBrand(carsData);
    const models = groupedCars[brandName] || [];
    setBrandModels(models);
  }, [brandName]);

  return (
    <div>
      <BrandSEO brandName={brandName} models={brandModels} />
      
      <div className="brand-page-content">
        <h1>{brandName} Cars</h1>
        <p>Explore all {brandName} car models available in Pakistan</p>
        
        <div className="models-grid">
          {brandModels.map(model => (
            <div key={model.id} className="model-card">
              <h3>{model.label}</h3>
              <a href={`/cars/${model.url_slug}`}>
                View Details
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BrandPage;