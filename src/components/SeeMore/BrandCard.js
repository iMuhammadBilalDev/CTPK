import SpeedOutlinedIcon from '@mui/icons-material/SpeedOutlined';
const BrandCarCard = ({ car, onClick, isFinancing }) => {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const getImagePath = () => {
    if (!car.images || !car.images.img_path)
      return "/path/to/fallback-image.jpg";

    const cleanedPath = car.images.img_path.replace(/^\/+/, "");
    return `${apiBaseUrl}/${cleanedPath}`;
  };

  const getCarYear = () => {
    return isFinancing
      ? car.car_generation_id_ref?.launched_year
      : car.car_generation?.launched_year;
  };

  const getCarLabel = () => {
    if (isFinancing) {
      const manufacturerName =
        car.car_generation_id_ref?.car_variant_id?.car_model_id
          ?.manufacture_id_ref?.manufacturer_name || "";
      const modelName =
        car.car_generation_id_ref?.car_variant_id?.car_model_id
          ?.car_model_name || "";
      const variantName =
        car.car_generation_id_ref?.car_variant_id?.car_variant_name || "";
      return `${manufacturerName} ${modelName} ${variantName}`;
    } else {
      return car.car_label;
    }
  };

  const getStatus = () => {
    return car.is_installments ? "Installments Available" : "Booking Available";
  };

  const showAdvanceAmount = !car.is_installments && car.advance_amount;

  return (
    <div
      onClick={() => onClick(car)}
      className="relative mb-1 cursor-pointer flex bg-whiteText py-2 rounded-xl shadow-md border hover:shadow-lg transition-shadow"
    >
      {/* Car Image */}
      <div className="w-[38%] px-2  flex justify-center items-center">
        <img
          src={getImagePath() || "/placeholder.svg"}
          alt={getCarLabel()}
          className="w-full object-contain  rounded-md "
          onError={(e) => {
            console.error(`Failed to load image: ${getImagePath()}`);
            e.target.src = "/path/to/fallback-image.jpg";
          }}
        />
      </div>

      {/* Car Info */}
      <div className="w-[62%] pr-2 flex flex-col justify-between">
        <h3 className="text-[13px] font-semiBoldPlus text-black mb-2 mt-2">
          {getCarLabel()}
        </h3>

        {/* Price */}
        <div>
          <p className="text-small font-lightPlus text-black mt-1">Total Price</p>
          <p className="text-[16px] font-semiBoldPlus text-black mb-1">
            PKR {car.car_price.toLocaleString("en-PK")}
          </p>
        </div>

        {/* Advance */}
        {showAdvanceAmount && (
          <div className="mb-1">
            <p className="text-small font-lightPlus  text-black">Advance Amount</p>
            <p className="text-[16px] font-semiBoldPlus text-black">
              PKR {car.advance_amount.toLocaleString("en-PK")}
            </p>
          </div>
        )}

        {/* Status */}
        <div className="mb-5 -mt-2">
          <span className="text-small font-lightPlus text-black border border-black rounded-full  px-1.5">
            {getStatus()}
          </span>
        </div>

        {/* Financing Tags */}
        {isFinancing && (
          <div className="flex flex-wrap gap-1">
            {car.fuel_type && (
              <span className="text-small text-black border border-black rounded-full px-2 flex items-center justify-center">
                {car.fuel_type}
              </span>
            )}
            {car.transmission && (
              <span className="text-small text-black border border-black rounded-full px-2  flex items-center justify-center">
                {car.transmission}
              </span>
            )}
            {car.assembly && (
              <span className="text-small text-black border border-black rounded-full px-2  flex items-center justify-center">
                {car.assembly}
              </span>
            )}
            {car.mileage && (
              <span className="text-small text-black border border-black  rounded-full px-2  flex items-center gap-1">
                <SpeedOutlinedIcon style={{ fontSize: "16px" }} />
                {car.mileage}
              </span>
            )}
          </div>

        )}
      </div>

      {/* Year badge */}
      <div className="absolute top-4 right-2 border border-blackColor text-small text-blackColor px-2 font-lightPlus rounded-full shadow-sm bg-white">
        {getCarYear() || "N/A"}
      </div>
    </div>
  );
};

export default BrandCarCard;
