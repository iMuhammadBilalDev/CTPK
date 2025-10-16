import { useState, useEffect, useRef } from "react";
import {X } from 'lucide-react';
import logo from "../../../assets/logo.png";
import { useNavigate } from "react-router";
import FactoryOutlinedIcon from '@mui/icons-material/FactoryOutlined';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import RoomOutlinedIcon from '@mui/icons-material/RoomOutlined';
// Move FloatingLabelInput outside the main component to prevent re-creation on every render

const apiBaseUrl = process.env.REACT_APP_API_URL || "https://vps.cartraderpk.com";
const FloatingLabelInput = ({ label, value, onChange, type = "text", icon: Icon, error }) => {
  const inputId = label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="relative mb-2">
      <input
        id={inputId}
        type={type}
        value={value}
        onChange={(e) => {
          console.log("Input value:", e.target.value); // Debug input
          onChange(e.target.value);
        }}
        autoComplete="off"
        className={`peer bg-transparent py-3 w-full pl-12 pr-4 rounded-lg placeholder-transparent border transition-all ${error ? "border-[#b3261e] ring-[#b3261e] focus:ring-[#b3261e]" : "border-black ring-black"
          } focus:ring-2 focus:outline-none`}
        placeholder=" "
      />
      <label
        htmlFor={inputId}
        className={`absolute left-12 bg-white px-1 transition-all ${value ? "-top-3.5 text-smfont-lightPlus text-black" : "top-3.5 text-sm font-lightPlus text-gray-500 peer-placeholder-shown:text-placeholderColor peer-focus:-top-3 peer-focus:text-black peer-focus:text-sm"
          }`}
      >
        {label}
      </label>
      <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500">
        <Icon fontSize="inherit" className="text-[10px]" />
      </span>

    </div>
  );
};

export default function CreateAutostore() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [logoImage, setLogoImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);
  const logoInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 0);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const validateForm = () => {
    const newErrors = {};

    // Validate form fields
    if (!formData.name) newErrors.name = "Store name is required";
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Valid email is required";
    if (!formData.phone || !/^\d{10,11}$/.test(formData.phone.replace(/\D/g, '')))
      newErrors.phone = "Valid phone number is required";
    if (!formData.address) newErrors.address = "Address is required";

    // Validate files specifically
    if (!logoImage || !logoImage.file) {
      newErrors.logo = "Logo image is required";
      newErrors.files = "Logo image is missing";
    }
    if (selectedImages.length === 0) {
      newErrors.displayImages = "At least one display picture is required";
      if (!newErrors.files) {
        newErrors.files = "Display pictures are missing";
      } else {
        newErrors.files = "Logo image and display pictures are missing";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogoSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      console.log("Logo file selected:", file); // Debug
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogoImage({ url: e.target.result, file });
        // Clear logo error when file is selected
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors.logo;
          if (!selectedImages.length === 0) {
            delete newErrors.files;
          }
          return newErrors;
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageSelect = (event) => {
    const files = Array.from(event.target.files);
    console.log("Display images selected:", files); // Debug
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImages((prev) => [
          ...prev,
          { id: Date.now() + Math.random(), url: e.target.result, file },
        ]);
        // Clear display images error when files are selected
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors.displayImages;
          if (logoImage && logoImage.file) {
            delete newErrors.files;
          }
          return newErrors;
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const handleInputChange = (field, value) => {
    console.log(`Updating ${field}:`, value); // Debug input
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear field error when user starts typing
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleSubmit = async () => {
    console.log("Form submission started");
    console.log("Logo image:", logoImage);
    console.log("Selected images:", selectedImages);

    if (!validateForm()) {
      // Show specific error message based on what's missing
      if (errors.files) {
        alert(`Error: ${errors.files}`);
      }
      return;
    }

    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();

      // Add text fields
      formDataToSend.append("store_name", formData.name);
      formDataToSend.append("store_email", formData.email);
      formDataToSend.append("store_number", formData.phone);
      formDataToSend.append("store_address", formData.address);

      // Add logo file - make sure it exists
      if (logoImage && logoImage.file) {
        formDataToSend.append("logo_img", logoImage.file);
        console.log("Logo file appended:", logoImage.file.name);
      } else {
        console.error("Logo file is missing!");
        setErrors({ api: "Logo image is required" });
        setIsSubmitting(false);
        return;
      }

      // Add display images - make sure they exist
      if (selectedImages.length > 0) {
        selectedImages.forEach((image, index) => {
          if (image.file) {
            formDataToSend.append("images", image.file); // Use "images" not "images[index]"
            console.log(`Display image ${index} appended:`, image.file.name);
          }
        });
      } else {
        console.error("Display images are missing!");
        setErrors({ api: "At least one display picture is required" });
        setIsSubmitting(false);
        return;
      }

      // Debug: Log all FormData entries
      console.log("FormData contents:");
      for (let [key, value] of formDataToSend.entries()) {
        console.log(key, value);
      }

      const token = localStorage.getItem("access_token");
      if (!token) {
        setErrors({ api: "Authentication token not found. Please log in." });
        setIsSubmitting(false);
        return;
      }

      console.log("Sending request to API...");
      const response = await fetch(`${apiBaseUrl}/api/autostore`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formDataToSend,
      });

      console.log("Response status:", response.status);
      const data = await response.json();
      console.log("Response data:", data);

      if (data.status === "success") {
        alert(data.payload.message);
        navigate("/owner-autostore");
      } else {
        // Handle specific API errors
        if (data.error_code === "NO_FILES_PROVIDED") {
          setErrors({ api: "No files provided. Please upload logo and display images." });
        } else {
          setErrors({ api: data.message || "Failed to create autostore" });
        }
      }
    } catch (error) {
      console.error("Network error:", error);
      setErrors({ api: "Network error occurred" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white pb-24 flex flex-col">
      <div className={`sticky top-0 z-10 transition-colors duration-200 ${isScrolled ? "bg-[#f3f1f8]" : "bg-white"}`}>
        <div className="flex items-center px-4 py-4 space-x-6">
          <button onClick={() => navigate(-1)} className="mr-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6 text-black"
              viewBox="0 -960 960 960"
              fill="currentColor"
            >
              <path d="m330-444 201 201-51 51-288-288 288-288 51 51-201 201h438v72H330Z" />
            </svg>
          </button>
          <h1 className="text-[19px] font-semiBoldPlus text-black">Create Autostore</h1>
        </div>
      </div>

      <div className="flex-1 px-4 overflow-y-auto">
        <div className="mb-6">
          <div className="flex items-center ml-3 mb-6 mt-5">
            <div className="relative mr-4">
              <div className={`w-[80px] h-[80px] border rounded-full flex items-center justify-center bg-white ${errors.logo ? "border-[#b3261e]" : "border-black"
                }`}>
                <img
                  src={logoImage?.url || logo}
                  alt="Logo"
                  className="w-16 h-16 object-contain rounded-full"
                />
              </div>
              <button
                onClick={() => logoInputRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-7 h-7 bg-black rounded-full flex items-center justify-center hover:bg-gray-800"
              >
                <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#ffffff">
                  <path d="M480-264q72 0 120-49t48-119q0-69-48-118.5T480-600q-72 0-120 49.5T312-432q0 70 48 119t120 49Zm0-72q-42 0-69-27t-27-68q0-40 27-68.5t69-28.5q42 0 69 28.5t27 68.5q0 41-27 68t-69 27ZM168-144q-29 0-50.5-21.5T96-216v-432q0-29 21.5-50.5T168-720h120l72-96h240l72 96h120q30 0 51 21.5t21 50.5v432q0 29-21 50.5T792-144H168Z" />
                </svg>

              </button>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoSelect}
                className="hidden"
              />
            </div>
            <div>
              <h2 className="text-lg text-black font-semiBoldPlus">Choose Your Logo</h2>
              <p className="text-[11px] font-lightPlus text-black  leading-5">
                Choose a logo that will represent your autostore on Car Trader Pk
              </p>
              {errors.logo && <p className="text-[#b3261e] text-xs mt-1">{errors.logo}</p>}
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-black font-semiBoldPlus text-sm mb-2">Choose display pictures</h3>
            <button
              onClick={() => fileInputRef.current?.click()}
              className={`px-7 py-2.5 border text-sm rounded-full font-regular transition-colors mb-4 ${errors.displayImages
                ? "border-[#b3261e] text-[#b3261e] "
                : "border-black text-black "
                }`}
            >
              choose now
            </button>
            {errors.displayImages && <p className="text-[#b3261e] text-xs mb-2">{errors.displayImages}</p>}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />
            {selectedImages.length > 0 && (
              <div className="grid grid-cols-3 gap-3 mb-4">
                {selectedImages.map((image) => (
                  <div key={image.id} className="relative">
                    <img
                      src={image.url || "/placeholder.svg"}
                      alt="Selected"
                      className="w-full h-24 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => setSelectedImages((prev) => prev.filter((img) => img.id !== image.id))}
                      className="absolute bottom-2 right-2 w-5 h-5 mt-1 bg-black rounded-lg flex items-center justify-center hover:bg-gray-800"
                    >
                      <X className="w-5 h-5 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <FloatingLabelInput
              label="Enter Autostore Name"
              value={formData.name}
              onChange={(value) => handleInputChange("name", value)}
              icon={FactoryOutlinedIcon}
              error={errors.name}
            />
            <FloatingLabelInput
              label="Enter Phone Number"
              value={formData.phone}
              onChange={(value) => handleInputChange("phone", value)}
              type="tel"
              icon={PhoneIcon}
              error={errors.phone}
            />
            <FloatingLabelInput
              label="Enter Your Email"
              value={formData.email}
              onChange={(value) => handleInputChange("email", value)}
              type="email"
              icon={EmailIcon}
              error={errors.email}
            />
            <FloatingLabelInput
              label="Enter Your Address"
              value={formData.address}
              onChange={(value) => handleInputChange("address", value)}
              icon={RoomOutlinedIcon}
              error={errors.address}
            />
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white p-4 ">
        {errors.api && <p className="text-[#b3261e] text-center mb-2 ">{errors.api}</p>}
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className={`w-full py-4 rounded-full text-sm font-lightPlus transition-colors ${isSubmitting ? "bg-gray-400 text-gray-600 cursor-not-allowed" : "bg-black text-white hover:bg-gray-800"
            }`}
        >
          {isSubmitting ? "Submit" : "Submit"}
        </button>
      </div>
    </div>
  );
}