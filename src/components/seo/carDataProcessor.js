// utils/carDataProcessor.js

// Function to group cars by brand
export const groupCarsByBrand = (carsData) => {
  const brandMap = {};
  
  carsData.forEach(car => {
    if (car.label && car.is_active === 1) {
      const brandName = car.label.split(' ')[0]; // Extract brand name
      
      if (!brandMap[brandName]) {
        brandMap[brandName] = [];
      }
      
      brandMap[brandName].push({
        id: car.id,
        name: car.name,
        label: car.label,
        url_slug: car.url_slug,
        name_ur: car.name_ur,
        popular: car.popular,
        m_id: car.m_id
      });
    }
  });
  
  return brandMap;
};

// Function to get popular cars for homepage SEO
export const getPopularCars = (carsData) => {
  return carsData
    .filter(car => car.popular === 1 && car.is_active === 1)
    .sort((a, b) => a.position - b.position)
    .slice(0, 10);
};

// Function to generate sitemap data
export const generateSitemapData = (carsData) => {
  const urls = [];
  
  carsData.forEach(car => {
    if (car.url_slug && car.is_active === 1) {
      urls.push({
        url: `/cars/${car.url_slug}`,
        lastmod: new Date().toISOString(),
        priority: car.popular === 1 ? '0.8' : '0.6'
      });
    }
  });
  
  return urls;
};