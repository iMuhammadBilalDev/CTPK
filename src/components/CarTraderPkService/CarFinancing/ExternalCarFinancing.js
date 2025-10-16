"use client"

import { useState, useEffect, useMemo } from "react"
import { ArrowLeft } from "lucide-react"
import { useNavigate } from "react-router"
import modelCarsData from "../../../assets/jsons/car_models.json"
import variantsData from "../../../assets/jsons/car_versions.json"

// Filter and sort variant data
const variants = variantsData
  .filter((variant) => variant.id !== -1 && variant.is_published === 1)
  .sort((a, b) => a.id - b.id)

const ExternalFinancingCar = () => {
  const [model, setModel] = useState(null)
  const [variant, setVariant] = useState("")
  const [amount, setAmount] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const [activePopup, setActivePopup] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")

  const navigate = useNavigate()

  // Handle body overflow when popup is open
  useEffect(() => {
    document.body.style.overflow = activePopup ? "hidden" : "auto"
    return () => {
      document.body.style.overflow = "auto"
    }
  }, [activePopup])

  const handleBack = () => {
    navigate(-1)
  }

  const handleContinue = () => {
    if (!model) {
      setError("Please select a model")
      return
    }
    if (!variant && model.id !== -2) {
      setError("Please select a variant")
      return
    }

    if (!amount || amount.trim() === "") {
      setError("Please enter a valid amount")
      return
    }

    setLoading(true)
    setError("")

    try {
      const cleanAmount = amount.replace(/[^\d]/g, "")
      const variantName = model.id === -2 ? model.variant || variant : variant

      navigate(
        `/choose-financing-plan/${cleanAmount}/12345/FinExternal?externalCarVariant=${encodeURIComponent(variantName)}`,
        {
          state: {
            amount: cleanAmount,
            model: model.id,
            variant: variantName,
            type: "FinExternal",
            variantName: variantName,
            isAmountReadOnly: true,
          },
        },
      )
    } catch (err) {
      setError("An error occurred. Please try again.")
      console.error("Navigation error:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenPopup = (popupType) => setActivePopup(popupType)
  const handleClosePopup = () => {
    setActivePopup(null)
    setSearchTerm("")
  }

  // Enhanced variant filtering based on car_model_id
  const filteredVariants = useMemo(() => {
    if (!model) return []

    return variants.filter((variant) => {
      return variant.car_model_id === model.id
    }).filter((v) => 
      !searchTerm || v.label.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [model, searchTerm])

  // Group models by brand with Toyota prioritized and sorted by position
  const groupedModels = useMemo(() => {
    const brandOrder = ["Toyota", "Suzuki", "Honda", "Daihatsu"]
    const modelsByBrand = {}

    brandOrder.forEach((brand) => {
      modelsByBrand[brand] = []
    })
    modelsByBrand["Others"] = []

    modelCarsData.forEach((car) => {
      if (car.label && typeof car.label === "string") {
        const searchLower = searchTerm.toLowerCase()
        const labelLower = car.label.toLowerCase()
        let modelNameOnly = car.label
        let brand = "Others"

        for (const orderedBrand of brandOrder) {
          if (labelLower.startsWith(orderedBrand.toLowerCase())) {
            brand = orderedBrand
            modelNameOnly = car.label.replace(new RegExp(`^${brand}\\s+`, "i"), "").trim()
            break
          }
        }

        const matchesSearch = searchTerm === "" || labelLower.includes(searchLower) || modelNameOnly.toLowerCase().includes(searchLower)
        if (matchesSearch) {
          modelsByBrand[brand].push({
            ...car,
            displayLabel: modelNameOnly,
          })
        }
      }
    })

    Object.keys(modelsByBrand).forEach((brand) => {
      // Sort active models by position first, then inactive models
      modelsByBrand[brand].sort((a, b) => {
        if (a.is_active !== b.is_active) {
          return b.is_active - a.is_active; // Active (1) before inactive (0)
        }
        return a.position - b.position; // Sort by position for same is_active status
      });
    })

    const otherBrands = Object.keys(modelsByBrand)
      .filter((brand) => !brandOrder.includes(brand) && brand !== "Others")
      .sort((a, b) => a.localeCompare(b))

    const orderedBrands = [...brandOrder, ...otherBrands, "Others"].filter((brand) => modelsByBrand[brand].length > 0)

    return { modelsByBrand, orderedBrands }
  }, [searchTerm])

  const handleAmountChange = (e) => {
    const inputValue = e.target.value.replace(/[^\d]/g, "")
    if (inputValue === "") {
      setAmount("")
      return
    }

    const formattedAmount = Number(inputValue).toLocaleString()
    setAmount(`PKR ${formattedAmount}`)
  }

  // Render popup content
  const renderPopupContent = () => {
    switch (activePopup) {
      case "model":
        return (
          <div
            className="bg-white shadow-lg p-6 w-full  fixed bottom-0 left-1/2 transform -translate-x-1/2 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-medium font-regularPlus text-black">Select Model</h3>
              <button onClick={handleClosePopup} className="text-black">
                {/* Close button icon or content can be added here */}
              </button>
            </div>
            <div className="relative mb-4" onClick={(e) => e.stopPropagation()}>
              <input
                type="text"
                id="model-search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                className="peer bg-transparent h-12 font-lightPlus text-sm w-full pl-4 pr-4 rounded-lg text-black placeholder-transparent ring-1 focus:ring-1 ring-black focus:ring-black focus:outline-none transition-all"
                placeholder="Search any car model"
              />
              <label
                htmlFor="model-search"
                className="absolute left-2 -top-3 font-lightPlus text-xs text-black bg-white px-1 transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-black peer-focus:-top-3 peer-focus:text-sm peer-focus:text-black"
              >
                Model
              </label>
            </div>

            <div className="space-y-4 w-full ">
              {groupedModels.orderedBrands.length > 0 ? (
                groupedModels.orderedBrands.map((brand) => (
                  <div key={brand}>
                    <h4 className="text-[16px] font-regularPlus text-[#f44336] mb-2 pointer-events-none">
                      {brand === "Others" ? "Other Brands" : brand}
                    </h4>
                    <ul className="space-y-1">
                      {groupedModels.modelsByBrand[brand].map((car) => (  // Fixed: Use groupedModels.modelsByBrand
                        <li
                          key={car.id}
                          className="p-2 cursor-pointer hover:bg-gray-100 rounded"
                          onClick={() => {
                            setModel(car)
                            setVariant("")
                            handleClosePopup()
                          }}
                        >
                          {car.displayLabel || "Unnamed Model"}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500">No models found</p>
              )}
            </div>
          </div>
        )

      case "variant":
        return (
          <div
            className="bg-white shadow-lg p-6 w-full  fixed bottom-0 left-1/2 transform -translate-x-1/2 max-h-[60vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-regularPlus text-black">Select Version</h3>
              <button onClick={handleClosePopup} className="text-black"></button>
            </div>
            <div className="relative mb-4" onClick={(e) => e.stopPropagation()}>
              <input
                type="text"
                id="variant"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                className="peer bg-transparent h-12 w-full text-sm font-lightPlus pl-4 pr-4 rounded-lg text-blackColor placeholder-transparent border border-blackColor focus:ring-1 focus:ring-blackColor focus:outline-none transition-all"
                placeholder="Variant"
              />
              <label
                htmlFor="variant"
                className="absolute left-4 -top-3 text-sm font-lightPlus text-blackColor bg-whiteText px-1 transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-black peer-focus:-top-3 peer-focus:text-sm peer-focus:text-black"
              >
                Variant
              </label>
            </div>

            <ul className="space-y-2">
              {filteredVariants.length > 0 ? (
                filteredVariants.map((v) => (
                  <li
                    key={v.id}
                    className="p-1 cursor-pointer text-black text-medium"
                    onClick={() => {
                      setVariant(v.label)
                      handleClosePopup()
                    }}
                  >
                    <div className="font-medium font-mediumPlus">{v.label}</div>
                    <div className="flex gap-2 mt-1">
                      <span className="text-small flex justify-center items-center  text-black px-2 border border-black rounded-full">
                        {v.transmission_type}
                      </span>
                      <span className="text-small flex justify-center items-center  text-black px-2 border border-black rounded-full">
                        {v.fuel_type}
                      </span>
                      <span className="text-small flex justify-center items-center  text-black px-2 border border-black rounded-full">
                        {v.capacity}cc
                      </span>
                    </div>
                  </li>
                ))
              ) : (
                <li className="p-3 tex-sm font-lightPlus text-center">No variants found</li>
              )}
            </ul>
          </div>
        )

      case "modelRequired":
        return (
          <div className="bg-white shadow-lg p-6 w-full max-w-lg fixed bottom-0 left-1/2 transform -translate-x-1/2">
            <div className="text-center">
              <h3 className="text-lg font-regularPlus">Please select a model first</h3>
              <button onClick={handleClosePopup} className="mt-4 text-sm font-lightPlus bg-black text-white px-4 py-2 rounded">
                OK
              </button>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-whiteText flex flex-col">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-10">
        <div className="flex items-center space-x-8 p-4">
          <ArrowLeft className="text-black cursor-pointer" onClick={handleBack} />
          <h3 className="text-large font-regularPlus text-black">External Car Financing </h3>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 py-6 pt-16 pb-20">
        {error && <div className="mb-4 p-3 bg-red-100 text-[#f44336] rounded">{error}</div>}

        <div className="space-y-4">
          {/* Model Selection */}
          <div>
            <label className="block font-medium text-sm text-black mt-4 mb-2">Select Model</label>
            <div className="relative">
              <input
                type="text"
                placeholder=" Model"
                value={model?.label || ""}
                onClick={() => handleOpenPopup("model")}
                readOnly
                className="w-full py-3.5 px-2 border border-black text-sm font-lightPlus rounded-xl text-black placeholder-black pr-12 cursor-pointer"
              />
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                fill="currentColor"
                viewBox="0 0 16 16"
                className="absolute right-4  top-1/2 transform -translate-y-1/2 text-black pointer-events-none"
              >
                <path fillRule="evenodd" d="M1.5 5.5l6 6 6-6h-12z" />
              </svg>
            </div>
          </div>

          {/* Variant Selection */}
          <div className="relative mt-4">
            <input
              type="text"
              value={variant}
              onClick={() => (model ? handleOpenPopup("variant") : handleOpenPopup("modelRequired"))}
              readOnly
              placeholder="Select Variant"
              className="w-full py-3.5 px-2 border border-black font-lightPlus text-sm rounded-xl text-black placeholder-black pr-12 cursor-pointer"
            />
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              fill="currentColor"
              viewBox="0 0 16 16"
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-black pointer-events-none"
            >
              <path fillRule="evenodd" d="M1.5 5.5l6 6 6-6h-12z" />
            </svg>
          </div>

          {/* Amount Input with Floating Label */}
          <div className="relative mt-4">
            <input
              type="text"
              value={amount}
              onChange={handleAmountChange}
              className="peer bg-transparent py-3.5 font-lightPlus text-sm h-12 w-full pl-4 pr-4 border border-blackColor rounded-xl text-blackColor placeholder-transparent focus:ring-1 focus:ring-black focus:border-blackColor focus:outline-none"
              placeholder="Total Amount"
              id="amount"
            />
            <label
              htmlFor="amount"
              className="absolute left-4 -top-3 font-lightPlus text-sm px-1 text-blackColor bg-whiteText peer-placeholder-shown:text-base peer-placeholder-shown:text-black peer-placeholder-shown:top-3 peer-focus:-top-3 peer-focus:text-sm transition-all"
            >
              Total Amount
            </label>
          </div>
        </div>
      </div>

      {/* Continue Button - Fixed at Bottom */}
      <div className="fixed bottom-0 left-0 right-0  px-2 bg-white">
        <button
          onClick={handleContinue}
          disabled={!model || (!variant && model.id !== -2) || !amount || loading}
          className={`w-full py-4 text-sm font-regular rounded-full text-white ${
            model && (variant || model.id === -2) && amount && !loading
              ? "bg-black hover:bg-gray-800"
              : "bg-gray-200 cursor-not-allowed"
          }`}
        >
          {loading ? "Processing..." : "Continue"}
        </button>
      </div>

      {/* Popup Overlay */}
      {activePopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={handleClosePopup}>
          {renderPopupContent()}
        </div>
      )}
    </div>
  )
}

export default ExternalFinancingCar