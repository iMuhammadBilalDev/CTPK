// components/BrandSEO.js
import { Helmet } from 'react-helmet-async';

const BrandSEO = ({ brandName, models }) => {
  const generateBrandTitle = (brand) => {
    return `${brand} Cars - Latest Models, Prices & Reviews | Your Car Site`;
  };

  const generateBrandDescription = (brand) => {
    return `Explore all ${brand} car models, compare prices, read reviews and find the best ${brand} deals. Latest ${brand} cars with specifications and features.`;
  };

  const generateBrandStructuredData = (brand, modelsList) => {
    return {
      "@context": "https://schema.org/",
      "@type": "ItemList",
      "name": `${brand} Car Models`,
      "description": `Complete list of ${brand} car models`,
      "numberOfItems": modelsList.length,
      "itemListElement": modelsList.map((model, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "item": {
          "@type": "Product",
          "name": `${brand} ${model.name}`,
          "url": `${window.location.origin}/cars/${model.url_slug}`,
          "brand": {
            "@type": "Brand",
            "name": brand
          }
        }
      }))
    };
  };

  const structuredData = generateBrandStructuredData(brandName, models);

  return (
    <Helmet>
      <title>{generateBrandTitle(brandName)}</title>
      <meta name="description" content={generateBrandDescription(brandName)} />
      <meta name="keywords" content={`${brandName} cars, ${brandName} models, ${brandName} price, ${brandName} review, buy ${brandName}`} />
      
      <meta property="og:title" content={generateBrandTitle(brandName)} />
      <meta property="og:description" content={generateBrandDescription(brandName)} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${window.location.origin}/brand/${brandName.toLowerCase()}`} />
      
      <link rel="canonical" href={`${window.location.origin}/brand/${brandName.toLowerCase()}`} />
      
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    </Helmet>
  );
};

export default BrandSEO;