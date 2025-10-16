import { useState, useRef, useEffect } from "react";
import { ArrowLeft, Building, Phone, MapPin, X, Check } from 'lucide-react';
import logo from "../../../assets/logo.png";
import { useNavigate } from "react-router";
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png'
});

const FloatingLabelInput = ({ label, value, onChange, type = "text", icon: Icon, error }) => {
    const inputId = label.toLowerCase().replace(/\s+/g, "-");

    return (
        <div className="relative mb-2">
            <input
                id={inputId}
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                autoComplete="off"
                className={`peer bg-transparent py-3 w-full pl-12 pr-4 rounded-lg placeholder-transparent border transition-all ${error ? "border-[#b3261e] ring-[#b3261e] focus:ring-[#b3261e]" : "border-black ring-black"} focus:ring-1 focus:outline-none`}
                placeholder=" "
            />
            <label
                htmlFor={inputId}
                className={`absolute left-12 bg-white px-1 transition-all ${value ? "-top-3.5 text-sm font-lightPlus text-black" : "top-3.5 text-sm font-lightPlus text-gray-500 peer-placeholder-shown:text-placeholderColor peer-focus:-top-3 peer-focus:text-black peer-focus:text-sm"}`}
            >
                {label}
            </label>
            <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500">
                <Icon size={14} />
            </span>
        </div>
    );
};

export default function CreateWorkshop() {
    const [selectedImages, setSelectedImages] = useState([]);
    const [logoImage, setLogoImage] = useState(null);
    const [errors, setErrors] = useState({});
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        location: "",
    });
    const [showLocationModal, setShowLocationModal] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [map, setMap] = useState(null);
    const [marker, setMarker] = useState(null);
    const [selectedPosition, setSelectedPosition] = useState(null);
    const fileInputRef = useRef(null);
    const logoInputRef = useRef(null);
    const mapRef = useRef(null);
    const navigate = useNavigate();

    // Initialize map when modal opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        if (showLocationModal && mapRef.current && !map) {
            const newMap = L.map(mapRef.current, {
                center: [24.8607, 67.0011],
                zoom: 13,
                zoomControl: true,
            });

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(newMap);

            const handleMapClick = (e) => {
                const { lat, lng } = e.latlng;
                setSelectedPosition({ lat, lng });

                if (marker) {
                    marker.setLatLng([lat, lng]);
                } else {
                    const newMarker = L.marker([lat, lng]).addTo(newMap);
                    setMarker(newMarker);
                }
            };

            newMap.on('click', handleMapClick);
            setMap(newMap);

            return () => {
                newMap.off('click', handleMapClick);
                newMap.remove();
                setMap(null);
                setMarker(null);
            };
        }
    }, [showLocationModal]);

    const handleLogoSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setLogoImage({ url: e.target.result, file });
                setErrors(prev => ({ ...prev, logo: undefined }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleImageSelect = (event) => {
        const files = Array.from(event.target.files);
        files.forEach((file) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                setSelectedImages((prev) => [
                    ...prev,
                    { id: Date.now() + Math.random(), url: e.target.result, file },
                ]);
                setErrors(prev => ({ ...prev, displayImages: undefined }));
            };
            reader.readAsDataURL(file);
        });
    };

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));
        setErrors(prev => ({ ...prev, [field]: undefined }));
    };

    const handleConfirmLocation = () => {
        if (selectedPosition) {
            const locationString = `${selectedPosition.lat},${selectedPosition.lng}`;
            setSelectedLocation(locationString);
            setFormData(prev => ({ ...prev, location: locationString }));
            setShowLocationModal(false);
            setErrors(prev => ({ ...prev, location: undefined }));
        } else {
            alert("Please select a location on the map");
        }
    };

    const handleRecenterMap = () => {
        if (map) {
            map.setView([24.8607, 67.0011], 13);
            if (marker) {
                marker.setLatLng([24.8607, 67.0011]);
            }
            setSelectedPosition({ lat: 24.8607, lng: 67.0011 });
        }
    };

    const handleSubmit = () => {
        const newErrors = {};
        if (!formData.name) newErrors.name = "Store name is required";
        if (!formData.phone) newErrors.phone = "Phone number is required";
        if (!formData.location) newErrors.location = "Location is required";
        if (!logoImage) newErrors.logo = "Logo is required";
        if (selectedImages.length === 0) newErrors.displayImages = "At least one display picture is required";

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            alert("Form submitted successfully!");
            console.log({
                ...formData,
                logoImage,
                selectedImages
            });
        }
    };

    const closeLocationModal = () => {
        setShowLocationModal(false);
        if (map) {
            map.remove();
            setMap(null);
        }
        if (marker) {
            setMarker(null);
        }
        setSelectedPosition(null);
    };


    return (
        <div className="min-h-screen bg-white pb-24 flex flex-col">
            <div className="sticky top-0 z-10 transition-colors duration-200 bg-white">
                <div className="flex items-center px-4 py-4 space-x-6">
                    <button onClick={() => navigate(-1)} className="mr-4">
                        <ArrowLeft className="w-6 h-6 text-black" />
                    </button>
                    <h1 className="text-large font-regularPlus text-black">Create WorkShop</h1>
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
                            <h2 className="text-lg text-black font-regularPlus mb-1">Choose Your Logo</h2>
                            <p className="text-[11px] font-lightPlus text-black leading-5">
                                Choose a logo that will represent your workshop on Car Trader Pk
                            </p>
                            {errors.logo && <p className="text-[#b3261e] text-xs mt-1">{errors.logo}</p>}
                        </div>
                    </div>

                    <div className="mb-6">
                        <h3 className="text-base font-regularPlus text-[13px] mb-2">Choose display pictures</h3>
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className={`px-7 py-2.5 border text-sm rounded-full font-regular transition-colors mb-4 ${errors.displayImages
                                ? "border-[#b3261e] text-[#b3261e]"
                                : "border-black text-black"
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
                            label="Enter Phone Number"
                            value={formData.phone}
                            onChange={(value) => handleInputChange("phone", value)}
                            type="tel"
                            icon={Phone}
                            error={errors.phone}
                        />
                        <FloatingLabelInput
                            label="Enter WorkShop Name"
                            value={formData.name}
                            onChange={(value) => handleInputChange("name", value)}
                            icon={Building}
                            error={errors.name}
                        />

                        <span className="flex justify-center items-center text-black text-[15px] font-regularPlus">
                            To continue first you need to specify your workshop location
                        </span>
                        <div className=" relative inline-block">
                            <button
                                onClick={() => setShowLocationModal(true)}
                                className={`py-2.5 px-4 -mt-1 border rounded-full flex text-sm font-regular justify-between items-start
    ${errors.location ? "border-[#b3261e]" : "border-black"}
    ${selectedLocation ? "bg-gray-200" : ""}
  `}
                            >
                                <div className="flex items-center">
                                    <MapPin className="w-4 h-4 mr-2" />
                                    <span>Choose Workshop Location</span>
                                </div>
                            </button>


                            {selectedLocation && (
                                <Check className="w-6 h-6 text-black absolute -right-36 top-1/2 transform -translate-y-1/2" />
                            )}

                            {errors.location && <p className="text-[#b3261e] text-xs mt-1">{errors.location}</p>}
                        </div>
                    </div>
                </div>
            </div>

            {showLocationModal && (
                <div className="fixed inset-0 bg-white z-50 p-4 overflow-y-auto flex flex-col">
                    <div className="flex items-center justify-center mt-16">
                        <h2 className="text-lg font-mediumPlus">Choose Location</h2>
                        <button onClick={closeLocationModal} className="text-black">

                        </button>
                    </div>
                    <div className="flex-1 flex flex-col">
                        <div className="flex justify-center mt-3">
                            <p className="text-black font-regular text-[15px] mb-4 text-center max-w-sm">
                                Choose your workshop location by pointing it in the map.
                            </p>
                        </div>

                        <div
                            ref={mapRef}
                            className="h-64 w-full mb-4"
                            style={{
                                minHeight: '400px',
                                zIndex: 0
                            }}
                        />
                        <div className="flex space-x-2 mb-4">
                            <button
                                onClick={handleRecenterMap}
                                className="flex-1 py-2 px-4 border border-black text-black rounded-full text-sm font-regular flex items-center justify-center"
                            >
                                <MapPin className="w-4 h-4 mr-2" />
                                Re-center
                            </button>
                            <button
                                onClick={handleConfirmLocation}
                                className="flex-1 py-2 px-14 bg-black text-white rounded-full text-sm font-regular flex items-center justify-center space-x-2 whitespace-nowrap"
                            >
                                <Check className="w-4 h-4 text-white" />
                                <span>Choose Location</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="fixed bottom-0 left-0 right-0 bg-white p-4">
                <button
                    onClick={handleSubmit}
                    className="w-full py-4 rounded-full text-sm font-regular bg-black text-white hover:bg-gray-900"
                >
                    Submit
                </button>
            </div>
        </div>
    );
}