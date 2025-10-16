import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from "lucide-react";
import axios from 'axios';

const BookingCard = ({ booking, onClick }) => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-PK').format(price);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'short' });
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const getStatus = () => {
    return booking.is_installments ? "Installments Available" : "Booking Available";
  };

  const showAdvanceAmount = !booking.is_installments && booking.advance_amount;

  const parseCarLabel = (label) => {
    const parts = label.trim().split(' ');
    let year = parts[parts.length - 1];
    let brandModel = parts[0];
    let variant = '';

    if (!/^\d{4}$/.test(year)) {
      year = '';
      variant = parts.slice(1).join(' ');
    } else {
      variant = parts.slice(1, -1).join(' ');
    }

    if (parts.length >= 2 && !/^\d{4}$/.test(parts[1])) {
      brandModel = parts.slice(0, 2).join(' ');
      variant = parts.slice(2, year ? -1 : undefined).join(' ');
    }

    return { brandModel, variant, year };
  };

  const { brandModel, variant, year } = parseCarLabel(booking.car_label);

  const getImageUrl = () => {
    if (!booking.images) return null;

    if (booking.images.startsWith('//')) {
      const cleanedPath = booking.images.replace(/^\/+/, '');
      return `${apiBaseUrl}/${cleanedPath}`;
    }

    if (booking.images.startsWith('https')) {
      return booking.images;
    }

    return null;
  };

  return (
    <div
      onClick={() => onClick(booking)}
      className="relative mb-2 cursor-pointer flex items-center bg-white py-4 px-3 mx-2 rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow"
    >
      <img
        src={getImageUrl() || "/placeholder.svg"}
        alt={`${brandModel} ${variant} ${year}`}
        className="w-[8.5rem] h-24 object-cover mr-4 rounded-md"
        onError={(e) => {
          e.target.src = "/placeholder.svg";
        }}
      />
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-regularPlus text-black mb-1">
            {brandModel}
          </h3>
          <p className="text-sm text-black font-regularPlus mb-2">
             {year}
          </p>
        </div>
        <div>
          <p className="text-small text-black font-lightPlus">Total Price</p>
          <p className="text-[17px] font-regularPlus text-black mb-1">
            PKR {formatPrice(booking.car_price)}
          </p>
        </div>
        {showAdvanceAmount && (
          <div className="mb-1">
            <p className="text-xs text-gray-600">Advance Amount</p>
            <p className="text-sm font-semibold text-black">
              PKR {formatPrice(booking.advance_amount)}
            </p>
          </div>
        )}
        <div className="">
          <span className="text-small text-black font-lightPlus border border-black rounded-full px-2 ">
            {getStatus()}
          </span>
        </div>
      </div>
      <div className="absolute top-2 right-2 border border-black text-small font-lightPlus text-gray-700 px-2  rounded-full">
        {formatDate(booking.created_at)}
      </div>
    </div>
  );
};

export default function PreBookings() {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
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

  const handleCardClick = (booking) => {
    navigate(`/prebooking-detail-installment-screen/${booking._id}`, {
      state: {
        isInstallments: booking.is_installments,
        financeCaseType: booking.is_installments ? "FinInternal" : null,
        carLabel: booking.car_label,
        advanceAmount: booking.advance_amount,
        carPrice: booking.car_price,
        images: booking.images
      }
    });
  };

  useEffect(() => {
    const fetchAllBookings = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) {
          throw new Error('No access token found');
        }

        const allBookings = [];
        for (let page = 1; page <= 5; page++) {
          const response = await axios.get(
            `${apiBaseUrl}/api/carbookings/user?page=${page}&limit=8&is_installments=`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (response.data.status === 'success') {
            allBookings.push(...response.data.payload.results);
          } else {
            throw new Error('Failed to fetch bookings');
          }
        }

        setBookings(allBookings);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching bookings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllBookings();
  }, [apiBaseUrl]);

  if (loading && bookings.length === 0) {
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

  if (bookings.length === 0) {
    return (
      <div className=" mx-auto h-screen bg-white">
        <div
          className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 p-4 ${scrolled ? "bg-[#f3f1f8]" : "bg-white"
            }`}
        >
          <div className="flex items-center w-full gap-8">
            <ArrowLeft
              className="text-black cursor-pointer"
              onClick={handleBack}
            />
            <span className="text-lg font-regularPlus text-black ">
              My Bookings
            </span>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center mt-20 text-center">
          <p className="text-[20px] text-black font-regularPlus mt-16 mb-4">
            You haven't created any bookings yet
          </p>
          <button
            className="bg-black text-white px-6 py-2.5 rounded-full text-sm font-regular"
            onClick={() => navigate('/brandnewcar')}
          >
            Create Booking
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white">
      <div
        className={`fixed top-0 left-0 w-full  z-50 transition-all duration-300 p-4 ${scrolled ? "bg-[#f3f1f8] shadow-md" : "bg-white"
          }`}
      >
        <div className="flex items-center gap-8">
          <ArrowLeft
            className="text-black cursor-pointer"
            onClick={handleBack}
          />
          <span className="text-lg font-regularPlus text-black ">
            My Bookings
          </span>
        </div>
      </div>
      <div className="pt-16 ">
        {bookings.map((booking, index) => (
          <BookingCard
            key={`${booking._id}-${index}`}
            booking={booking}
            onClick={handleCardClick}
          />
        ))}
      </div>
    </div>
  );
}