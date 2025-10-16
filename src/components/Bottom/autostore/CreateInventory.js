import React, { useState, useEffect } from 'react';
import { Image, Hash, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';

// Move FloatingLabelInput outside of CreateInventory
const FloatingLabelInput = ({ 
  label, 
  value, 
  onChange, 
  type = 'text', 
  icon: Icon,
  multiline = false
}) => {
  const inputId = `input-${label.toLowerCase().replace(/\s+/g, '-')}`;
  
  return (
    <div className="relative mb-8">
      {Icon && (
        <Icon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-black" />
      )}
      
      {multiline ? (
        <textarea
          id={inputId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`peer bg-transparent h-32 w-full ${Icon ? 'pl-12' : 'pl-4'} pr-4 rounded-lg placeholder-transparent border border-black focus:border-black ring-black focus:ring-1 focus:outline-none pt-6 resize-none`}
          placeholder=" "
          rows={4}
        />
      ) : (
        <input
          id={inputId}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="off"
          className={`peer bg-transparent h-12 w-full ${Icon ? 'pl-12' : 'pl-4'} pr-4 rounded-lg placeholder-transparent border border-black focus:border-black ring-black focus:ring-1 focus:outline-none`}
          placeholder=" "
          onKeyPress={(e) => {
            if (label === 'Enter Inventory Name' && e.key === ' ') {
              e.preventDefault();
            }
          }}
        />
      )}
      
      <label
        htmlFor={inputId}
        className={`absolute ${Icon ? 'left-12' : 'left-4'} bg-white px-1 transition-all ${
          value
            ? '-top-3 text-sm text-black'
            : 'top-3 text-base text-black peer-placeholder-shown:text-placeholderColor peer-focus:-top-3 peer-focus:text-black peer-focus:text-sm'
        }`}
      >
        {label}
      </label>
    </div>
  );
};

const CreateInventory = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    quantity: ''
  });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [errorVisible, setErrorVisible] = useState(false); // New state for error visibility
  const [errorMessage, setErrorMessage] = useState(""); // New state for error message
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (errorMessage) {
      setErrorVisible(true);
      const timer = setTimeout(() => {
        setErrorVisible(false);
        setErrorMessage("");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  const handleInputChange = (field, value) => {
    if (field === 'name' && value.includes(' ')) {
      setErrorMessage("Inventory Name must be a single word");
      return;
    }

    if ((field === 'price' || field === 'quantity') && value !== '' && (isNaN(value) || Number(value) < 0)) {
      setErrorMessage(`Valid ${field} is required`);
      return;
    }

    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    setSelectedFiles(files);
    if (files.length > 0 && errors.displayImages) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.displayImages;
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) setErrorMessage("Inventory Name is required");
    else if (formData.name.includes(' ')) setErrorMessage("Inventory Name must be a single word");
    if (!formData.description.trim()) setErrorMessage("Description is required");
    if (!formData.price || isNaN(formData.price) || Number(formData.price) < 0) 
      setErrorMessage("Valid price is required");
    if (!formData.quantity || isNaN(formData.quantity) || Number(formData.quantity) < 0) 
      setErrorMessage("Valid quantity is required");
    if (selectedFiles.length === 0) setErrorMessage("At least one display picture is required");

    setErrors(newErrors);
    return !errorMessage; // Return true if no error message is set
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }
    setIsSubmitting(true);
    console.log('Form Data:', formData);
    console.log('Selected Files:', selectedFiles);
    setTimeout(() => {
      setIsSubmitting(false);
    }, 2000);
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      <div
        className={`sticky top-0 z-10 transition-colors duration-200 ${
          isScrolled ? 'bg-[#f3f1f8]' : 'bg-white'
        }`}
      >
        <div className="flex items-center px-4 py-4">
          <button
            onClick={() => navigate(-1)}
            className="mr-4 focus:outline-none"
            aria-label="Go back"
          >
            <ArrowLeft className="w-6 h-6 text-black" />
          </button>
          <h1 className="text-lg font-medium text-black">Create Inventory</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-20 pt-4">
        <div className="mb-6 max-w-sm mx-auto">
          <p className="text-sm font-semibold text-black mb-3">Choose display pictures</p>
          <label className="inline-block">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="inline-flex items-center px-6 py-2 border text-sm rounded-full font-medium transition-colors border-black text-black ">
              choose now
            </div>
          </label>
          {selectedFiles.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {selectedFiles.map((file, index) => (
                <div key={index} className="relative">
                  <img
                    src={URL.createObjectURL(file)}
                    alt={`preview ${index}`}
                    className="w-full h-20 object-cover rounded"
                  />
                  <button
                    onClick={() => setSelectedFiles(selectedFiles.filter((_, i) => i !== index))}
                    className="absolute top-1 right-1 w-6 h-6  rounded-full flex items-center justify-center"
                  >
                    <span className="text-white">×</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4 max-w-sm mx-auto">
          <FloatingLabelInput
            label="Enter Inventory Name"
            value={formData.name}
            onChange={(value) => handleInputChange('name', value)}
            icon={Image}
          />

          <FloatingLabelInput
            label="Enter Description"
            value={formData.description}
            onChange={(value) => handleInputChange('description', value)}
            multiline={true}
          />

          <FloatingLabelInput
            label="Price"
            value={formData.price}
            onChange={(value) => handleInputChange('price', value)}
            type="number"
          />

          <FloatingLabelInput
            label="Enter Quantity"
            value={formData.quantity}
            onChange={(value) => handleInputChange('quantity', value)}
            type="number"
            icon={Hash}
          />
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white p-4 z-10">
        {errorVisible && errorMessage && (
          <div className="bg-black text-white text-center py-4 px-0 text-sm mb-1">
            {errorMessage}
          </div>
        )}
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className={`w-full py-3 rounded-full text-sm font-medium transition-colors ${
            isSubmitting ? 'bg-black text-white cursor-not-allowed' : 'bg-black text-white '
          }`}
        >
          {isSubmitting ? 'Submit' : 'Submit'}
        </button>
      </div>
    </div>
  );
};

export default CreateInventory;