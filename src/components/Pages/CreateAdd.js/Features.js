const Features = ({ features, handleFeatureChange }) => {
  const carFeatures = [
    "Air Conditioning", "Power Steering", "Power Windows", "Anti-lock Braking System (ABS)",
    "Electronic Stability Control (ESC)", "Traction Control", "Cruise Control", "Keyless Entry",
    "Push Button Start", "Backup Camera", "Blind Spot Monitoring", "Lane Departure Warning",
    "Navigation System", "Bluetooth Connectivity", "Apple CarPlay", "Android Auto", "Heated Seats",
    "Leather Upholstery", "Sunroof", "Automatic Headlights", "Fog Lights", "Alloy Wheels",
    "Premium Sound System", "Remote Start", "Parking Sensors", "Adaptive Cruise Control",
    "Head-up Display", "Wireless Charging", "Rear Cross Traffic Alert", "Automatic Emergency Braking",
    "Pedestrian Detection", "Traffic Sign Recognition", "Tire Pressure Monitoring System",
    "Heated Steering Wheel", "Dual-zone Climate Control", "Power-adjustable Seats", "Memory Seats",
    "Hands-free Liftgate", "Rain-sensing Wipers", "Roof Rack", "Rear-seat Entertainment System",
    "Massage Seats", "Ambient Lighting", "Panoramic Sunroof", "Heated Mirrors", "Rear Window Defroster",
    "USB Ports", "Auxiliary Audio Input", "HD Radio", "Satellite Radio", "Wi-Fi Hotspot", "Split-folding Rear Seat",
    "Third Row Seating", "Power-folding Mirrors", "Automatic Parking Assist", "Remote Trunk Release",
    "LED Headlights", "Daytime Running Lights", "Privacy Glass", "Tow Hitch", "Bed Liner", "Running Boards",
    "Cargo Cover", "Cargo Net", "Spoiler", "Body Kit", "Performance Exhaust", "Sport Suspension",
    "Turbocharger", "Supercharger", "Hybrid Powertrain", "Electric Powertrain", "Regenerative Braking",
    "Four-wheel Drive", "All-wheel Drive", "Rear-wheel Drive", "Front-wheel Drive", "Limited Slip Differential",
    "Air Suspension", "Towing Package", "Roof Rails", "Trailer Sway Control", "Hill Descent Control",
    "Hill Start Assist", "Mud Guards", "Skid Plates", "Locking Differential"
  ];

  return (
    <div className="mt-4 max-h-full overflow-y-auto pr-2 ">
      <h2 className="text-[15px] font-regularPlus text-blackColor mt-2 mb-4 -ml-0">Choose Car Features</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ml-6">
        {carFeatures.map((feature) => (
          <div key={feature} className="flex items-center my-1 text-black space-x-6">
            <input
              type="checkbox"
              id={feature}
              checked={features.includes(feature)}
              onChange={() => handleFeatureChange(feature)}
              className="mr-2 w-4 h-4 text-black cursor-pointer"
            />
            <label htmlFor={feature} className="text-blackColor text-sm font-lightPlus cursor-pointer truncate">
              {feature}
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Features;