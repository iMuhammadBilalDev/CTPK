// components/HomepageSEO.js
import { Helmet } from 'react-helmet-async';

const HomepageSEO = ({ popularCars }) => {
  const structuredData = {
    "@context": "https://schema.org/",
    "@type": "WebSite",
    "name": "Your Car Site",
    "url": window.location.origin,
    "description": "Find the best car deals, prices, and reviews in Pakistan",
    "potentialAction": {
      "@type": "SearchAction",
      "target": `${window.location.origin}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <Helmet>
      <title>Best Car Deals, Prices & Reviews in Pakistan | Your Car Site</title>
      <meta name="description" content="Find the best car deals, compare prices, read reviews for all car brands in Pakistan. Toyota, Honda, Suzuki, KIA, Hyundai and more." />
      <meta name="keywords" content="cars Pakistan, car prices, car reviews, buy cars, Toyota, Honda, Suzuki, KIA, Hyundai" />
      
      <meta property="og:title" content="Best Car Deals, Prices & Reviews in Pakistan" />
      <meta property="og:description" content="Find the best car deals, compare prices, read reviews for all car brands in Pakistan." />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={window.location.origin} />
      
      <link rel="canonical" href={window.location.origin} />
      
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    </Helmet>
  );
};

export default HomepageSEO;