"use client";

import { useState, useEffect } from "react";
import logo from "../../../assets/images/ctbalck.png";

// Component to generate a PDF detail sheet for a car advertisement
const DetailSheetGenerator = ({ carData }) => {
  const [isGeneratingSheet, setIsGeneratingSheet] = useState(false);
  const [sheetError, setSheetError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Base URL for image and ad URLs
  const baseUrl = "https://vps.cartraderpk.com";

  // Effect to dynamically load jsPDF and QRious libraries
  useEffect(() => {
    const jspdfScript = document.createElement("script");
    jspdfScript.src =
      "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
    jspdfScript.async = true;
    document.body.appendChild(jspdfScript);

    const qrScript = document.createElement("script");
    qrScript.src =
      "https://cdnjs.cloudflare.com/ajax/libs/qrious/4.0.2/qrious.min.js";
    qrScript.async = true;
    document.body.appendChild(qrScript);

    return () => {
      if (document.body.contains(jspdfScript)) {
        document.body.removeChild(jspdfScript);
      }
      if (document.body.contains(qrScript)) {
        document.body.removeChild(qrScript);
      }
    };
  }, []);

  // Helper function to format currency values
  const formatCurrency = (value) => {
    if (value === undefined || value === null) return "N/A";
    return Number(value).toLocaleString("en-PK");
  };

  // Helper function to convert hex color to name
  const hexToColorName = (hex) => {
    if (!hex) return "N/A";
    const colorMap = {
      C0C0C0: "Silver",
      FFFFFF: "White",
      "000000": "Black",
      FF0000: "Red",
      "00FF00": "Green",
      "0000FF": "Blue",
      "008000": "Green",
      800080: "Purple",
      FFA500: "Orange",
      FFFF00: "Yellow",
      A52A2A: "Brown",
      808080: "Gray",
      FFB6C1: "Pink",
      "4B0082": "Indigo",
    };
    return colorMap[hex.toUpperCase().replace("#", "")] || hex;
  };

  // Helper function to parse brand and model from variant or label
  const parseBrandAndModel = (variant, label) => {
    const input = variant || label || "";
    const parts = input.trim().split(" ");
    if (parts.length === 0) return { brand: "N/A", model: "N/A" };
    const brand = parts[0];
    const model = parts.length > 1 ? parts.slice(1).join(" ") : "N/A";
    return { brand, model };
  };

  // Helper function to generate a slug for Ad ID
  const generateSlug = (variant, label, year, adId) => {
    const input = variant || label || "unknown-model";
    const yearPart = year || "unknown-year";
    const cleanInput = input
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .trim()
      .replace(/\s+/g, "-");
    const uniqueId = adId || "35b2c50b-cd05-4d1d-9171-2bfb7500ad25";
    return `${cleanInput}-${yearPart}-${uniqueId}`;
  };

  // Helper function to construct full image URLs
  const getImageUrl = (image) => {
    if (!image) return "";
    if (typeof image === "string" && image.startsWith("http")) {
      return image;
    }
    if (image instanceof File) {
      return URL.createObjectURL(image);
    }
    if (image.img_path) {
      const path = image.img_path.startsWith("//")
        ? image.img_path.substring(1)
        : image.img_path;
      return `${baseUrl}${path}`;
    }
    return "";
  };

  // Function to generate and download the PDF detail sheet
  const generateDetailSheet = () => {
    setIsGeneratingSheet(true);
    setSheetError(null);
    setSuccess(null);

    try {
      if (!window.jspdf || !window.QRious) {
        throw new Error(
          "PDF generation libraries failed to load. Please try again."
        );
      }

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      // Define layout constants
      const pageWidth = 210;
      const margin = 10;
      const contentWidth = pageWidth - 2 * margin;
      let yPosition = margin;

      // Header section with Car Trader PK branding and timestamp
      const logoWidth = 12;
      const logoHeight = 8;

      // Add logo
      try {
        doc.addImage(
          logo,
          "PNG",
          margin + 3,
          yPosition,
          logoWidth,
          logoHeight,
          null,
          "FAST"
        );
      } catch (logoError) {
        console.warn("Logo failed to load:", logoError);
        doc.setFontSize(8);
        doc.text("[Logo Placeholder]", margin + 3, yPosition + 5);
      }

      // Render "Car Trader PK" text aligned with logo
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text("Car Trader PK", margin + 3 + logoWidth + 2, yPosition + 5);

      // Add "Detail Sheet" and timestamp on the right
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text("Detail Sheet", pageWidth - margin - 35, yPosition + 5);

      doc.setFontSize(6);
      doc.setFont("helvetica", "normal");
      const currentDate = new Date();
      const formattedDate = `${currentDate.toLocaleDateString(
        "en-GB"
      )} ${currentDate.toLocaleTimeString("en-GB", { hour12: true })}`;
      doc.text(
        `Generated At ${formattedDate}`,
        pageWidth - margin - 35,
        yPosition + 10
      );

      // Increment yPosition to move content below the header
      yPosition += 15;

      // Draw the outer border for the entire PDF content
      doc.setDrawColor(0);
      doc.setLineWidth(1);
      doc.rect(margin, yPosition, contentWidth, 277 - yPosition + margin);

      // Car image and title section
      const imageX = margin + 5;
      const imageY = yPosition + 5; // Start image at the same y-position as text
      const imageWidth = 45;
      const imageHeight = 35;

      // Load and display the primary car image
      const images = Array.isArray(carData?.selectedImages)
        ? carData.selectedImages
        : carData?.images || [];
      const primaryImage = images.length > 0 ? getImageUrl(images[0]) : null;

      if (primaryImage) {
        try {
          doc.addImage(
            primaryImage,
            "JPEG",
            imageX,
            imageY,
            imageWidth,
            imageHeight,
            null,
            "MEDIUM"
          );
        } catch (imgError) {
          doc.setDrawColor(0);
          doc.rect(imageX, imageY, imageWidth, imageHeight);
          doc.setFontSize(8);
          doc.text("Image Load Failed", imageX + 15, imageY + 18);
        }
      } else {
        doc.setDrawColor(0);
        doc.rect(imageX, imageY, imageWidth, imageHeight);
        doc.setFontSize(8);
        doc.text("[Car Image Placeholder]", imageX + 15, imageY + 18);
      }

      // Car title and details next to the image
      const detailsX = imageX + imageWidth + 8;
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      const carTitle = `${
        carData?.model?.name ||
        carData?.variant ||
        carData?.label ||
        "Unknown Model"
      } ${carData?.registeredYear || carData?.model_year || "N/A"}`;
      doc.text(carTitle, detailsX, imageY + 2); // Align text slightly below image top

      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      const price = `PKR ${formatCurrency(
        carData?.demand || carData?.price || 0
      )}`;
      doc.text(price, detailsX, imageY + 9); // Adjusted for vertical spacing

      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      const location = `${
        carData?.location?.city || carData?.city_name || "Unknown City"
      }${
        carData?.location?.subarea || carData?.subArea
          ? `, ${carData?.location?.subarea || carData?.subArea}`
          : ""
      }`;
      doc.text(location, detailsX, imageY + 15); // Adjusted for vertical spacing

      // Generate and display slug
      const adId = carData?._id || "35b2c50b-cd05-4d1d-9171-2bfb7500ad25";
      const adSlug = generateSlug(
        carData?.model?.name || carData?.variant,
        carData?.model?.label || carData?.label,
        carData?.registeredYear || carData?.model_year,
        adId
      );
      const adUrl = `${baseUrl}/ad/${adSlug}`;
      doc.setFontSize(8);
      doc.setTextColor(0, 0, 0);
      doc.text(adSlug, detailsX, imageY + 21);

      // Generate and add QR Code for the ad URL (below the slug)
      const qrSize = 22;
      const qrX = detailsX;
      const qrY = imageY + 27; // Position QR code below the slug
      try {
        const qr = new window.QRious({
          value: adUrl,
          size: 150,
          level: "M",
        });
        doc.addImage(
          qr.toDataURL(),
          "PNG",
          qrX,
          qrY,
          qrSize,
          qrSize,
          null,
          "FAST"
        );
      } catch (qrError) {
        doc.rect(qrX, qrY, qrSize, qrSize);
      }

      // Adjust yPosition to account for the QR code and its text
      yPosition = qrY + qrSize + 10;

      // Main details table setup
      const tableX = margin + 5;
      const tableWidth = contentWidth - 10;
      const rowHeight = 15;
      const col1Width = tableWidth / 3;
      const col2Width = tableWidth / 3;
      const col3Width = tableWidth / 3;

      // Helper function to draw a 3-column table row with labels on left and values on bottom right
      const drawTableRow = (data, yPos) => {
        doc.setDrawColor(0);
        doc.setLineWidth(0.5);

        // Draw the three cells
        doc.rect(tableX, yPos, col1Width, rowHeight);
        doc.rect(tableX + col1Width, yPos, col2Width, rowHeight);
        doc.rect(tableX + col1Width + col2Width, yPos, col3Width, rowHeight);

        // Add content to each cell
        data.forEach((item, index) => {
          const cellX = tableX + index * col1Width;

          // Header text (bold, smaller) - positioned on the left side
          doc.setFont("helvetica", "bold");
          doc.setFontSize(6);
          doc.text(item.label, cellX + 2, yPos + 5);

          // Value text (normal, larger) - positioned on the bottom right of each cell
          doc.setFont("helvetica", "normal");
          doc.setFontSize(8);
          const textWidth = doc.getTextWidth(item.value);
          const cellWidth = col1Width;
          doc.text(item.value, cellX + cellWidth - textWidth - 2, yPos + 12);
        });
      };

      // Helper function for 2-column rows with labels on left and values on bottom right
      const draw2ColRow = (data, yPos) => {
        doc.setDrawColor(0);
        doc.setLineWidth(0.5);

        // Draw the two cells
        doc.rect(tableX, yPos, col1Width, rowHeight);
        doc.rect(tableX + col1Width, yPos, col2Width + col3Width, rowHeight);

        // Add content to each cell
        data.forEach((item, index) => {
          const cellX = index === 0 ? tableX : tableX + col1Width;
          const cellWidth = index === 0 ? col1Width : col2Width + col3Width;

          // Header text (bold, smaller) - positioned on the left side
          doc.setFont("helvetica", "bold");
          doc.setFontSize(6);
          doc.text(item.label, cellX + 2, yPos + 5);

          // Value text (normal, larger) - positioned on the bottom right of each cell
          doc.setFont("helvetica", "normal");
          doc.setFontSize(8);
          const textWidth = doc.getTextWidth(item.value);
          doc.text(item.value, cellX + cellWidth - textWidth - 2, yPos + 12);
        });
      };

      // Parse brand and model
      const { brand, model } = parseBrandAndModel(
        carData?.model?.name || carData?.variant,
        carData?.model?.label || carData?.label
      );

      // Draw Brand, Model, Variant row
      drawTableRow(
        [
          { label: "Brand", value: brand },
          { label: "Model", value: model },
          {
            label: "Variant",
            value:
              carData?.model?.name ||
              carData?.variant ||
              carData?.label ||
              "N/A",
          },
        ],
        yPosition
      );
      yPosition += rowHeight;

      // Draw Transmission, Engine Size, Motor Size row
      drawTableRow(
        [
          {
            label: "Transmission",
            value: carData?.transmission || "AUTOMATIC",
          },
          {
            label: "Engine Size",
            value: carData?.engine_size ? `${carData.engine_size}` : "658",
          },
          { label: "Motor Size", value: "N/A" },
        ],
        yPosition
      );
      yPosition += rowHeight;

      // Draw Fuel Type, Model Year, Import Year row
      drawTableRow(
        [
          { label: "Fuel Type", value: carData?.fuel_type || "PETROL" },
          {
            label: "Model Year",
            value: carData?.model_year || carData?.registeredYear || "2021",
          },
          {
            label: "Import Year",
            value: carData?.import_year || carData?.registeredYear || "2025",
          },
        ],
        yPosition
      );
      yPosition += rowHeight;

      // Draw Registered, Registration Year, Registered In row
      drawTableRow(
        [
          { label: "Registered", value: carData?.registered ? "Yes" : "Yes" },
          {
            label: "Registration Year",
            value:
              carData?.registration_year ||
              carData?.registeredYear ||
              carData?.model_year ||
              "2025",
          },
          {
            label: "Registered In",
            value:
              carData?.registration_city || carData?.location?.city || "Lahore",
          },
        ],
        yPosition
      );
      yPosition += rowHeight;

      // Draw Assembly and Color row (2 columns)
      draw2ColRow(
        [
          { label: "Assembly", value: carData?.assembly || "IMPORTED" },
          { label: "Color", value: hexToColorName(carData?.color) || "Green" },
        ],
        yPosition
      );
      yPosition += rowHeight + 3;

      // Description and Features section
      const sectionHeight = 90;
      const leftWidth = tableWidth / 2;
      const rightWidth = tableWidth / 2;

      // Draw borders for description and features sections
      doc.setDrawColor(0);
      doc.setLineWidth(0.5);

      // Description section border
      doc.rect(tableX, yPosition, leftWidth, sectionHeight);

      // Features section border
      doc.rect(tableX + leftWidth, yPosition, rightWidth, sectionHeight);

      // Description section
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.text("Description", tableX + 2, yPosition + 7);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      const description =
        carData?.description ||
        "Color: Bottle Green Transmission: Manual Genuine Paint Seatrack Control Auto HeadLamps And much more...";
      const descLines = doc.splitTextToSize(description, leftWidth - 6);
      doc.text(descLines, tableX + 2, yPosition + 13);

      // Features section
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.text("Features", tableX + leftWidth + 2, yPosition + 7);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      const features = Array.isArray(carData?.features)
        ? carData.features
        : [
            "Air Conditioning",
            "Power Steering",
            "Power Windows",
            "Anti-lock Braking System (ABS)",
            "Traction Control",
          ];

      // Calculate available space for features
      const featuresStartY = yPosition + 13;
      const bottomSectionStartY = yPosition + sectionHeight - 35;
      const availableHeightForFeatures =
        bottomSectionStartY - featuresStartY - 2;
      const lineHeight = 6;
      const maxLines = Math.floor(availableHeightForFeatures / lineHeight);

      let currentFeatureY = featuresStartY;
      let currentLineCount = 0;

      for (let i = 0; i < features.length && currentLineCount < maxLines; i++) {
        const feature = features[i];
        const maxWidth = rightWidth - 6;
        const featureLines = doc.splitTextToSize(feature, maxWidth);

        if (currentLineCount + featureLines.length <= maxLines) {
          for (let j = 0; j < featureLines.length; j++) {
            doc.text(featureLines[j], tableX + leftWidth + 2, currentFeatureY);
            currentFeatureY += lineHeight;
            currentLineCount++;
          }
        } else {
          for (
            let j = 0;
            j < featureLines.length && currentLineCount < maxLines;
            j++
          ) {
            doc.text(featureLines[j], tableX + leftWidth + 2, currentFeatureY);
            currentFeatureY += lineHeight;
            currentLineCount++;
          }
          break;
        }
      }

      // Add bottom section within Features area
      const bottomSectionY = yPosition + sectionHeight - 35;

      // Draw horizontal line to separate bottom section
      doc.setLineWidth(0.3);
      doc.line(
        tableX + leftWidth,
        bottomSectionY,
        tableX + tableWidth,
        bottomSectionY
      );

      // Ad Created At and Link row
      const midY = bottomSectionY + 10;

      // Vertical line in the middle
      doc.line(
        tableX + leftWidth + rightWidth / 2,
        bottomSectionY,
        tableX + leftWidth + rightWidth / 2,
        bottomSectionY + 15
      );

      doc.setFont("helvetica", "bold");
      doc.setFontSize(6);
      doc.text("Ad Created At", tableX + leftWidth + 2, bottomSectionY + 6);
      doc.text(
        "Link",
        tableX + leftWidth + rightWidth / 2 + 2,
        bottomSectionY + 6
      );

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      const createdAt = carData?.created_at
        ? new Date(carData.created_at).toLocaleDateString("en-GB") +
          " " +
          new Date(carData.created_at).toLocaleTimeString("en-GB", {
            hour12: true,
          })
        : "Apr 9, 2025 7:35PM";
      doc.text(createdAt, tableX + leftWidth + 2, midY);

      doc.setTextColor(0, 0, 255);
      doc.textWithLink(
        "Click here",
        tableX + leftWidth + rightWidth / 2 + 2,
        midY,
        { url: adUrl }
      );
      doc.setTextColor(0, 0, 0);

      // Draw horizontal line to separate next row
      const nextRowY = bottomSectionY + 15;
      doc.line(tableX + leftWidth, nextRowY, tableX + tableWidth, nextRowY);

      // Ad Type and Featured row
      const finalRowY = nextRowY + 15;
      doc.line(
        tableX + leftWidth + rightWidth / 2,
        nextRowY,
        tableX + leftWidth + rightWidth / 2,
        finalRowY + 5
      );

      doc.setFont("helvetica", "bold");
      doc.setFontSize(6);
      doc.text("Ad Type", tableX + leftWidth + 2, nextRowY + 6);
      doc.text(
        "Featured",
        tableX + leftWidth + rightWidth / 2 + 2,
        nextRowY + 6
      );

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      const adType = carData?.is_timed_auction
        ? "Timed Offers"
        : carData?.is_auction
        ? "Untimed Offers"
        : "Live Offer";
      doc.text(adType, tableX + leftWidth + 2, nextRowY + 12);
      doc.text(
        carData?.is_featured ? "Yes" : "Yes",
        tableX + leftWidth + rightWidth / 2 + 2,
        nextRowY + 12
      );

      // Save the PDF with a dynamic filename
      const filename = `${
        carData?.model?.name || carData?.variant || carData?.label || "Car"
      }_${
        carData?.registeredYear || carData?.model_year || "Year"
      }_Detail_Sheet.pdf`;
      doc.save(filename);

      setSuccess("PDF downloaded successfully!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Error generating PDF:", err);
      setSheetError(err.message || "Failed to generate PDF. Please try again.");
      setTimeout(() => setSheetError(null), 5000);
    } finally {
      setIsGeneratingSheet(false);
    }
  };

  // Render the component
  return (
    <div className="">
      {/* Generate button */}
      <div className="text-center">
        <button
          className="bg-blackColor text-whiteText rounded-lg p-4 w-48 h-32"
          onClick={generateDetailSheet}
          disabled={isGeneratingSheet}
        >
          <div className="flex flex-col items-center">
            <p className="font-mediumPlus text-sm mb-1 -mt-4">Get Detail Sheet</p>
            <p className="text-small font-lightPlus text-center">
              Generate Japanese Auction Sheet styled Detail Sheet for this Ad
            </p>
          </div>
        </button>
      </div>

      {/* Loading overlay */}
      {isGeneratingSheet && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
          <div className="text-white text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
            <p className="text-lg">Generating Detail Sheet</p>
            <p className="text-sm">Please wait...</p>
          </div>
        </div>
      )}

      {/* Success notification */}
      {success && (
        <div className="fixed bottom-0 left-0 right-0 bg-blackColor text-whiteText p-4 z-50">
          {success}
        </div>
      )}

      {/* Error notification */}
      {sheetError && (
        <div className="fixed bottom-4 left-4 right-4 bg-red-500 text-white p-4 rounded-lg text-center z-50 max-w-md mx-auto">
          {sheetError}
        </div>
      )}
    </div>
  );
};

export default DetailSheetGenerator;