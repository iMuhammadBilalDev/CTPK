"use client";

import { useState, useRef } from "react";
import {  X } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function CreatePostForm() {
  const apiBaseUrl = process.env.REACT_APP_API_URL;

  const [description, setDescription] = useState("");
  const [images, setImages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleImageUpload = (e) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const files = Array.from(e.target.files);
    console.log("Selected files:", files); // Debug log

    const validImages = files.filter((file) => file.type.startsWith("image/"));
    console.log("Valid images:", validImages); // Debug log

    if (validImages.length !== files.length) {
      setError("Only image files are allowed");
      return;
    }

    if (images.length + validImages.length > 10) {
      setError("Maximum 10 images allowed");
      return;
    }

    setImages((prev) => [...prev, ...validImages]);
    setError(null);
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!description.trim()) {
      setError("Description is required");
      return;
    }

    if (images.length === 0) {
      setError("Please select at least one image");
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      // In a real app, you'd get this from a secure source like cookies
      const token = localStorage.getItem("access_token");
      if (!token) {
        throw new Error("Authentication required. Please login.");
      }

      console.log("Images before FormData creation:", images); // Debug log
      console.log("Number of images:", images.length);

      const formData = new FormData();
      formData.append("description", description);

      // Try different approaches for appending files
      // Approach 1: Using "files" field name
      images.forEach((image) => {
        formData.append("files", image);
      });

      // Approach 2: Using "images" field name
      images.forEach((image) => {
        formData.append("images", image);
      });

      // Debug: log all FormData entries
      console.log("FormData entries:");
      for (const [key, value] of formData.entries()) {
        console.log(
          key,
          typeof value === "object" ? "File: " + value.name : value
        );
      }

      const response = await fetch(`${apiBaseUrl}/api/post`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          // Don't set Content-Type - let browser set it with boundary
        },
        body: formData,
      });

      console.log("Response status:", response.status); // Debug log

      const data = await response.json();
      console.log("Response data:", data); // Debug log

      if (!response.ok) {
        throw new Error(data.message || "Failed to create post");
      }

      if (data.status === "success") {
        setSuccessMessage("Post created successfully!");
        setDescription("");
        setImages([]);
        // Navigate after a short delay to show success message
        setTimeout(() => {
          navigate("", {
            state: { successMessage: "Post created successfully!" },
          });
        }, 1500);
      } else {
        throw new Error(data.message || "Post creation failed");
      }
    } catch (err) {
      console.error("Error creating post:", err);
      setError(err.message || "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white p-4 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center mb-6 space-x-6">
        <button
          className="mr-4"
          onClick={handleBack}
          disabled={isLoading}
          type="button"
        >
          <span
            className="material-symbols-outlined text-[24px] text-[#1d1b20] cursor-pointer"
            onClick={handleBack}
          >
            arrow_back
          </span>

        </button>
        <h1 className="text-lg font-semiBoldPlus text-blackColor">Create Post</h1>
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-4 p-2 bg-red-100 text-red-600 rounded text-sm">
          {error}
        </div>
      )}

      {/* Success message */}
      {successMessage && (
        <div className="mb-4 p-2 bg-green-100 text-green-600 rounded text-sm">
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Description textarea */}
        <div className="relative mb-6">
          <textarea
            id="description"
            className="peer w-full border border-blackColor font-lightPlus rounded-xl p-4 min-h-60 text-blackColor resize-none focus:outline-none focus:ring-1 focus:ring-blackColor"
            placeholder=""
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isLoading}

          />
          <label
            htmlFor="description"
            className="absolute left-2 top-[-12px] text-sm font-lightPlus text-gray-800 bg-white px-1  transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-900 peer-focus:top-[-10px] peer-focus:text-sm"
          >
            Enter Description
          </label>
        </div>

        {/* Image upload section */}
        <div className="-mt-5 mb-4">
          <button
            type="button"
            className="w-full border border-blackColor rounded-md p-3 flex justify-between items-center"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
          >
            <div>
              <p className="font-regularPlus text-blackColor text-left">Pictures</p>
              <p className="text-blackColor text-[11px] font-lightPlus text-start">
                {images.length > 0
                  ? `${images.length} image(s) selected`
                  : "You can choose multiple pictures for your post"}
              </p>
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="#6B7280">
              <path d="M216-144q-29.7 0-50.85-21.5Q144-187 144-216v-528q0-29 21.15-50.5T216-816h528q29.7 0 50.85 21.5Q816-773 816-744v528q0 29-21.15 50.5T744-144H216Zm0-72h528v-528H216v528Zm48-72h432L552-480 444-336l-72-96-108 144Zm-48 72v-528 528Z" />
            </svg>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            multiple
            accept="image/*"
            className="hidden"
            disabled={isLoading}
          />
        </div>

        {/* Image previews */}
        {images.length > 0 && (
          <div className="mt-2 grid grid-cols-3 gap-2 mb-16">
            {images.map((image, index) => (
              <div key={index} className="relative">
                <img
                  src={URL.createObjectURL(image) || "/placeholder.svg"}
                  alt={`Preview ${index}`}
                  className="w-full h-24 object-cover rounded-md"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute bottom-1 right-1 bg-black rounded-md p-0.5"
                  disabled={isLoading}
                >
                  <X size={16} color="white" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Post button */}
        <div className="fixed bottom-4 left-0 w-full px-4">
          <button
            type="submit"
            className="w-full bg-blackColor text-whiteText py-4 font-lightPlus rounded-full text-sm flex justify-center items-center "
            disabled={isLoading || !description.trim() || images.length === 0}
          >
            {isLoading ? (
              <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
            ) : (
              "Post"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
