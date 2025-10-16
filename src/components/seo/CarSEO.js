// components/CarSEO.js
import { Helmet } from 'react-helmet-async';

const CarSEO = ({ carData, brandName }) => {
  const generateCarTitle = (brand, model) => {
    return `${brand} ${model} - Best Prices & Reviews | Your Car Site`;
  };

  const generateCarDescription = (brand, model) => {
    return `Find the best ${brand} ${model} deals, prices, specifications, and reviews. Compare ${brand} ${model} variants and get the latest information.`;
  };

  const generateStructuredData = (brand, model, carInfo) => {
    return {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": `${brand} ${model}`,
      "brand": {
        "@type": "Brand",
        "name": brand
      },
      "category": "Automobile",
      "description": `${brand} ${model} car specifications, price, and reviews`,
      "url": `${window.location.origin}/cars/${carInfo.url_slug}`,
      "image": `${window.location.origin}/images/cars/${carInfo.url_slug}.jpg`,
      "offers": {
        "@type": "AggregateOffer",
        "priceCurrency": "PKR",
        "lowPrice": "500000",
        "highPrice": "5000000",
        "availability": "https://schema.org/InStock"
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.5",
        "reviewCount": "100"
      }
    };
  };

  const structuredData = generateStructuredData(brandName, carData.name, carData);

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{generateCarTitle(brandName, carData.name)}</title>
      <meta name="description" content={generateCarDescription(brandName, carData.name)} />
      <meta name="keywords" content={`${brandName}, ${carData.name}, car price, car review, ${brandName} ${carData.name} price, buy ${brandName} ${carData.name}`} />
      
      {/* Open Graph Tags */}
      <meta property="og:title" content={generateCarTitle(brandName, carData.name)} />
      <meta property="og:description" content={generateCarDescription(brandName, carData.name)} />
      <meta property="og:type" content="product" />
      <meta property="og:url" content={`${window.location.origin}/cars/${carData.url_slug}`} />
      <meta property="og:image" content={`${window.location.origin}/images/cars/${carData.url_slug}.jpg`} />
      
      {/* Twitter Card Tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={generateCarTitle(brandName, carData.name)} />
      <meta name="twitter:description" content={generateCarDescription(brandName, carData.name)} />
      <meta name="twitter:image" content={`${window.location.origin}/images/cars/${carData.url_slug}.jpg`} />
      
      {/* Canonical URL */}
      <link rel="canonical" href={`${window.location.origin}/cars/${carData.url_slug}`} />
      
      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    </Helmet>
  );
};

export default CarSEO;