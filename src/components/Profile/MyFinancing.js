import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from "lucide-react";
import axios from 'axios';

const FinancingCaseCard = ({ caseData, onClick }) => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-PK').format(price);
  };

  const getImageUrl = () => {
    if (!caseData.finance_case_type_id?.filePath?.img_path) return null;

    const imgPath = caseData.finance_case_type_id.filePath.img_path;

    if (imgPath.startsWith('//')) {
      const cleanedPath = imgPath.replace(/^\/+/, '');
      return `${apiBaseUrl}/${cleanedPath}`;
    }

    if (imgPath.startsWith('https')) {
      return imgPath;
    }

    return null;
  };

  const carLabel = caseData.finance_case_type_id?.label || "";
  const words = carLabel.split(' ');
  const carName = words.slice(0, 2).join(' ');

  return (
    <div
      className="mb-3 mx-2" // Added margin bottom for spacing between cards
      onClick={() => onClick(caseData)}
    >
      <div className="flex items-center bg-white rounded-lg overflow-hidden shadow border border-gray-200 cursor-pointer hover:shadow-md transition-all">
        {/* Left Image */}
        <div className="w-1/2 h-40 overflow-hidden rounded-l-lg"> {/* Fixed height */}
          <img
            src={getImageUrl() || "/placeholder.svg"}
            alt={carLabel}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = "/placeholder.svg";
            }}
          />
        </div>

        {/* Right Details */}
        <div className="w-1/2 p-3 flex flex-col justify-between h-40"> {/* Fixed height to match image */}
          {/* Title */}
          <div>
            <h3 className="text-[15px] font-semiBoldPlus text-black -mt-2 line-clamp-2">
              {carName}
            </h3>
          </div>

          {/* Verified badge */}
          <div className="flex items-center  text-[11px] text-green-600 font-regular">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="14px"
              viewBox="0 -960 960 960"
              width="14px"
              fill="#16a34a"
            >
              <path d="M263.72-96Q234-96 213-117.15T192-168v-624q0-29.7 21.15-50.85Q234.3-864 264-864h312l192 192v504q0 29.7-21.16 50.85Q725.68-96 695.96-96H263.72Zm.28-72h432v-456H528v-168H264v624Zm203.54-24q65.52 0 110.99-45.5T624-348v-132h-72v132q0 34.65-24.5 59.33Q503-264 467.51-264q-34.45 0-58.98-24.67Q384-313.35 384-348v-180q0-10 7.2-17t16.8-7q10 0 17 7t7 17v192h72v-192q0-40.32-27.77-68.16-27.78-27.84-68-27.84Q368-624 340-596.16q-28 27.84-28 68.16v180q0 65 45.5 110.5T467.54-192ZM264-792v189-189 624-624Z" />
            </svg>
            <span> Verified</span>
          </div>


          {/* Tenure */}
          <div className="mt-6"> {/* Reduced margin */}
            <span className="text-sm font-lightPlus text-black">Tenure</span>
            <p className="text-sm font-regularPlus text-black">
              {Math.round(caseData.finance_case_calculations?.tnure / 12)} Years
            </p>
          </div>

          {/* Monthly Installment */}
          <div>
            <span className="text-sm text-black font-lightPlus">Monthly Installment</span>
            <p className="text-sm font-regularPlus text-black">
              PKR {formatPrice(Math.round(caseData.finance_case_calculations?.one_installment_amount || 0))}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function MyFinancing() {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const navigate = useNavigate();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleBack = () => {
    navigate(-1);
  };

  const handleCaseClick = (caseData) => {
    navigate(`/internal-case-detail/${caseData._id}`, {
      state: {
        financeCaseType: caseData.finance_case_type,
        caseId: caseData._id,
        carLabel: caseData.finance_case_type_id?.label,
        monthlyInstallment: caseData.finance_case_calculations?.one_installment_amount,
        images: caseData.finance_case_type_id?.filePath?.img_path
      }
    });
  };

  useEffect(() => {
    const fetchAllCases = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) {
          throw new Error('No access token found');
        }

        const allCases = [];
        for (let page = 1; page <= 5; page++) {
          const response = await axios.get(
            `${apiBaseUrl}/api/finance/user/all?page=${page}&limit=8`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (response.data.status === 'success') {
            allCases.push(...response.data.payload.results);
          } else {
            throw new Error('Failed to fetch financing cases');
          }
        }

        setCases(allCases);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching financing cases:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllCases();
  }, [apiBaseUrl]);

  if (loading && cases.length === 0) {
    return (
      <div className="max-w-md mx-auto h-screen bg-white p-4 flex items-center justify-center">
        <Loader2 className="animate-spin w-10 h-10" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto h-screen bg-white p-4 flex flex-col items-center justify-center text-center">
        <p className="text-red-500 mb-4">Error: {error}</p>
        <button
          className="bg-black text-white px-6 py-2 rounded-full text-sm font-semibold"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (cases.length === 0) {
    return (
      <div className="max-w-md mx-auto h-screen bg-white">
        <div className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 p-4 ${scrolled ? "bg-white shadow-md" : "bg-white"}`}>
          <div className="flex items-center gap-8">
            <ArrowLeft
              className="text-black cursor-pointer"
              onClick={handleBack}
            />
            <span className="text-[19px] font-semiBoldPlus text-black">
              My Financing Cases
            </span>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center mt-20 text-center">
          <p className="text-[18px] text-black font-regularPlus mt-16 mb-4">
            You haven't created any financing cases yet
          </p>
          <button
            className="bg-black text-white px-6 py-2.5 rounded-full text-sm font-regular"
            onClick={() => navigate('/car-financing')}
          >
            Financing
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white">
      {/* Fixed Header */}
      <div className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 p-4 ${scrolled ? "bg-[#f3f1f8]" : "bg-white"}`}>
        <div className="flex items-center gap-8">
          <ArrowLeft
            className="text-black cursor-pointer"
            onClick={handleBack}
          />
          <span className="text-lg font-regularPlus text-black">
            My Financing Cases
          </span>
        </div>
      </div>

      {/* Content with padding to avoid header overlap */}
      <div className="pt-16 pb-4"> {/* Added top padding to account for fixed header */}
        {cases.map((caseItem, index) => (
          <FinancingCaseCard
            key={`${caseItem._id}-${index}`}
            caseData={caseItem}
            onClick={handleCaseClick}
          />
        ))}
      </div>
    </div>
  );
}