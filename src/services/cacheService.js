const CACHE_PREFIX = "car_trader_"
const CACHE_EXPIRY = 7 * 24 * 60 * 60 * 1000 // 7 days for images and important data
const IMAGE_CACHE_SIZE_LIMIT = 10 * 1024 * 1024 // 10MB limit for image cache (reduced from 50MB)
const IMAGE_QUALITY = 0.5 // Reduce image quality to save space (was 0.7)
const MAX_IMAGE_DIMENSION = 600 // Limit image dimensions to save space

// Store image data directly without wrapping in JSON
export const cacheImageData = (key, dataUrl) => {
  try {
    // Skip if no data
    if (!dataUrl) return false

    // Estimate size of the data
    const estimatedSize = typeof dataUrl === "string" ? dataUrl.length : 0

    // If it's too large, don't cache it
    if (estimatedSize > 500 * 1024) {
      // 500KB per image max (reduced from 2MB)
      console.warn(`Image too large to cache (${Math.round(estimatedSize / 1024)}KB): ${key}`)
      return false
    }

    // Store directly without JSON wrapping
    localStorage.setItem(`${CACHE_PREFIX}${key}`, dataUrl)

    // Store timestamp separately
    localStorage.setItem(`${CACHE_PREFIX}${key}_timestamp`, Date.now().toString())
    return true
  } catch (error) {
    console.error("Error caching image data:", error)

    // If we get a quota exceeded error, clear some old cache
    if (error.name === "QuotaExceededError" || error.code === 22) {
      cleanupOldImageCache()
      return false
    }
    return false
  }
}

// Get image data directly without JSON parsing
export const getImageData = (key) => {
  try {
    const dataUrl = localStorage.getItem(`${CACHE_PREFIX}${key}`)
    if (!dataUrl) return null

    // Check timestamp separately
    const timestamp = localStorage.getItem(`${CACHE_PREFIX}${key}_timestamp`)
    if (!timestamp) return null

    // Check if cache is expired
    if (Date.now() - Number.parseInt(timestamp) > CACHE_EXPIRY) {
      localStorage.removeItem(`${CACHE_PREFIX}${key}`)
      localStorage.removeItem(`${CACHE_PREFIX}${key}_timestamp`)
      return null
    }

    return dataUrl
  } catch (error) {
    console.error("Error retrieving image data:", error)
    return null
  }
}

export const cacheData = (key, data) => {
  // For image data, use the specialized function
  if (key.includes("_image_data") || key.endsWith("_data")) {
    return cacheImageData(key, data)
  }

  try {
    const cacheItem = {
      data,
      timestamp: Date.now(),
    }
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(cacheItem))
    return true
  } catch (error) {
    console.error("Error caching data:", error)

    // If we get a quota exceeded error, clear some old cache
    if (error.name === "QuotaExceededError" || error.code === 22) {
      cleanupOldCache()

      // Try again
      try {
        const cacheItem = {
          data,
          timestamp: Date.now(),
        }
        localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(cacheItem))
        return true
      } catch (retryError) {
        console.error("Failed to cache even after cleanup:", retryError)
        return false
      }
    }
    return false
  }
}

export const getCachedData = (key) => {
  // For image data, use the specialized function
  if (key.includes("_image_data") || key.endsWith("_data")) {
    return getImageData(key)
  }

  try {
    const cachedItem = localStorage.getItem(`${CACHE_PREFIX}${key}`)
    if (!cachedItem) return null

    const { data, timestamp } = JSON.parse(cachedItem)

    // Check if cache is expired
    if (Date.now() - timestamp > CACHE_EXPIRY) {
      localStorage.removeItem(`${CACHE_PREFIX}${key}`)
      return null
    }

    return data
  } catch (error) {
    console.error("Error retrieving cached data:", error)
    return null
  }
}

export const clearExpiredCache = () => {
  try {
    const keys = []
    for (let i = 0; i < localStorage.length; i++) {
      keys.push(localStorage.key(i))
    }

    keys.forEach((key) => {
      if (key.startsWith(CACHE_PREFIX)) {
        // Handle image data keys differently
        if (key.includes("_image_data") || key.endsWith("_data")) {
          const timestamp = localStorage.getItem(`${key}_timestamp`)
          if (timestamp && Date.now() - Number.parseInt(timestamp) > CACHE_EXPIRY) {
            localStorage.removeItem(key)
            localStorage.removeItem(`${key}_timestamp`)
          }
          return
        }

        // Handle regular JSON data
        try {
          const cachedItem = localStorage.getItem(key)
          if (!cachedItem) return

          try {
            const { timestamp } = JSON.parse(cachedItem)

            // Remove if expired
            if (Date.now() - timestamp > CACHE_EXPIRY) {
              localStorage.removeItem(key)
            }
          } catch (parseError) {
            // If we can't parse it, it might be corrupted, so remove it
            localStorage.removeItem(key)
          }
        } catch (error) {
          console.error("Error clearing expired cache:", error)
        }
      }
    })
  } catch (error) {
    console.error("Error in clearExpiredCache:", error)
  }
}

export const clearCache = (key) => {
  try {
    localStorage.removeItem(`${CACHE_PREFIX}${key}`)
    localStorage.removeItem(`${CACHE_PREFIX}${key}_timestamp`)
  } catch (error) {
    console.error("Error clearing cache:", error)
  }
}

// Function to estimate total size of image cache
const getImageCacheSize = () => {
  let totalSize = 0

  try {
    const keys = []
    for (let i = 0; i < localStorage.length; i++) {
      keys.push(localStorage.key(i))
    }

    keys.forEach((key) => {
      if (
        key.startsWith(CACHE_PREFIX) &&
        (key.includes("_image_data") || key.endsWith("_data")) &&
        !key.endsWith("_timestamp")
      ) {
        try {
          const item = localStorage.getItem(key)
          totalSize += item ? item.length : 0
        } catch (error) {
          console.error("Error calculating cache size:", error)
        }
      }
    })
  } catch (error) {
    console.error("Error in getImageCacheSize:", error)
  }

  return totalSize
}

// Function to clean up old image cache
const cleanupOldImageCache = () => {
  try {
    // Get all image cache items
    const cacheItems = []

    const keys = []
    for (let i = 0; i < localStorage.length; i++) {
      keys.push(localStorage.key(i))
    }

    keys.forEach((key) => {
      if (
        key.startsWith(CACHE_PREFIX) &&
        (key.includes("_image_data") || key.endsWith("_data")) &&
        !key.endsWith("_timestamp")
      ) {
        try {
          const item = localStorage.getItem(key)
          if (!item) return

          const timestamp = localStorage.getItem(`${key}_timestamp`)
          const size = item.length

          cacheItems.push({
            key,
            timestamp: timestamp ? Number.parseInt(timestamp) : Date.now(),
            size,
          })
        } catch (error) {
          console.error("Error processing cache item:", error)
        }
      }
    })

    // Sort by oldest first
    cacheItems.sort((a, b) => a.timestamp - b.timestamp)

    // Remove oldest items until we're under 50% of the limit
    let currentSize = getImageCacheSize()
    let itemsRemoved = 0

    for (const item of cacheItems) {
      localStorage.removeItem(item.key)
      localStorage.removeItem(`${item.key}_timestamp`)
      currentSize -= item.size
      itemsRemoved++

      // Stop if we've freed up enough space
      if (currentSize < IMAGE_CACHE_SIZE_LIMIT * 0.5) {
        break
      }

      // Also stop if we've removed too many items at once
      if (itemsRemoved > 10) {
        break
      }
    }

    console.log(`Cleaned up ${itemsRemoved} old image cache items`)
  } catch (error) {
    console.error("Error cleaning up image cache:", error)
  }
}

// Function to clean up old cache items (non-image)
const cleanupOldCache = () => {
  try {
    // Get all non-image cache items
    const cacheItems = []

    const keys = []
    for (let i = 0; i < localStorage.length; i++) {
      keys.push(localStorage.key(i))
    }

    keys.forEach((key) => {
      if (
        key.startsWith(CACHE_PREFIX) &&
        !key.includes("_image_data") &&
        !key.endsWith("_data") &&
        !key.endsWith("_timestamp")
      ) {
        try {
          const item = localStorage.getItem(key)
          if (!item) return

          try {
            const { timestamp } = JSON.parse(item)
            const size = item.length

            cacheItems.push({
              key,
              timestamp,
              size,
            })
          } catch (parseError) {
            // If we can't parse it, it might be corrupted, so remove it
            localStorage.removeItem(key)
          }
        } catch (error) {
          console.error("Error processing cache item:", error)
        }
      }
    })

    // Sort by oldest first
    cacheItems.sort((a, b) => a.timestamp - b.timestamp)

    // Remove oldest items
    let itemsRemoved = 0

    for (const item of cacheItems) {
      localStorage.removeItem(item.key)
      itemsRemoved++

      // Stop if we've removed enough items
      if (itemsRemoved > 5) {
        break
      }
    }

    console.log(`Cleaned up ${itemsRemoved} old cache items`)
  } catch (error) {
    console.error("Error cleaning up cache:", error)
  }
}

// Function to resize image before caching
export const resizeAndCacheImage = (imageUrl, cacheKey) => {
  return new Promise((resolve, reject) => {
    try {
      const img = new Image()
      img.crossOrigin = "anonymous" // Important for CORS

      img.onload = () => {
        try {
          // Calculate new dimensions while maintaining aspect ratio
          let width = img.width
          let height = img.height

          if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
            if (width > height) {
              height = Math.round(height * (MAX_IMAGE_DIMENSION / width))
              width = MAX_IMAGE_DIMENSION
            } else {
              width = Math.round(width * (MAX_IMAGE_DIMENSION / height))
              height = MAX_IMAGE_DIMENSION
            }
          }

          // Create a canvas to resize and convert the image to base64
          const canvas = document.createElement("canvas")
          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext("2d")
          ctx.drawImage(img, 0, 0, width, height)

          // Convert to base64 with reduced quality
          const dataURL = canvas.toDataURL("image/jpeg", IMAGE_QUALITY)

          // Cache the resized image
          const success = cacheImageData(cacheKey, dataURL)
          resolve(success ? dataURL : imageUrl)
        } catch (e) {
          console.error("Error processing image:", e)
          resolve(imageUrl) // Fallback to original URL
        }
      }

      img.onerror = (e) => {
        console.warn("Failed to load image:", imageUrl, e)
        resolve(null)
      }

      // Set a timeout to avoid hanging
      const timeout = setTimeout(() => {
        img.src = "" // Cancel the image load
        resolve(null)
      }, 5000)

      img.onload = () => {
        clearTimeout(timeout)
        try {
          // Calculate new dimensions while maintaining aspect ratio
          let width = img.width
          let height = img.height

          if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
            if (width > height) {
              height = Math.round(height * (MAX_IMAGE_DIMENSION / width))
              width = MAX_IMAGE_DIMENSION
            } else {
              width = Math.round(width * (MAX_IMAGE_DIMENSION / height))
              height = MAX_IMAGE_DIMENSION
            }
          }

          // Create a canvas to resize and convert the image to base64
          const canvas = document.createElement("canvas")
          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext("2d")
          ctx.drawImage(img, 0, 0, width, height)

          // Convert to base64 with reduced quality
          const dataURL = canvas.toDataURL("image/jpeg", IMAGE_QUALITY)

          // Cache the resized image
          const success = cacheImageData(cacheKey, dataURL)
          resolve(success ? dataURL : imageUrl)
        } catch (e) {
          console.error("Error processing image:", e)
          resolve(imageUrl) // Fallback to original URL
        }
      }

      img.onerror = (e) => {
        clearTimeout(timeout)
        console.warn("Failed to load image:", imageUrl, e)
        resolve(null)
      }

      img.src = imageUrl
    } catch (error) {
      console.error("Error in resizeAndCacheImage:", error)
      resolve(null)
    }
  })
}

// Function to cache images for cars
export const cacheImages = async (cars) => {
  if (!cars || !Array.isArray(cars) || cars.length === 0) return

  try {
    // Process in batches to avoid overwhelming the browser
    const processBatch = async (startIdx, batchSize) => {
      const endIdx = Math.min(startIdx + batchSize, cars.length)

      for (let i = startIdx; i < endIdx; i++) {
        const car = cars[i]
        if (!car) continue

        // Skip if no images
        if (!car.images) continue

        // Generate a consistent cache key for this car's image
        const cacheKey = `car_image_${car.id || car.slug_url || (car.label && car.label.replace(/\s+/g, "_"))}`

        // Skip if we already have this image cached
        if (getImageData(`${cacheKey}_data`)) continue

        let imageUrl = ""

        // If images is an array of objects with img_path
        if (Array.isArray(car.images) && car.images.length > 0) {
          imageUrl = `https://vps.cartraderpk.com${car.images[0].img_path}`
        }
        // If images is a string
        else if (typeof car.images === "string") {
          imageUrl = `https://vps.cartraderpk.com${car.images}`
        }

        if (!imageUrl) continue

        // Cache the image URL
        cacheData(cacheKey, imageUrl)

        // Resize and cache the image
        await resizeAndCacheImage(imageUrl, `${cacheKey}_data`)
      }

      // Process next batch if there are more cars
      if (endIdx < cars.length) {
        setTimeout(() => processBatch(endIdx, batchSize), 200)
      }
    }

    // Start processing in batches of 2 (reduced from 3)
    processBatch(0, 2)
  } catch (error) {
    console.error("Error in cacheImages:", error)
  }
}

// Create a placeholder image and cache it
export const createAndCachePlaceholder = () => {
  try {
    // Create a simple gray placeholder with car silhouette
    const canvas = document.createElement("canvas")
    canvas.width = 200 // Smaller size
    canvas.height = 150 // Smaller size
    const ctx = canvas.getContext("2d")

    // Background
    ctx.fillStyle = "#f0f0f0"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Car silhouette
    ctx.fillStyle = "#cccccc"
    ctx.beginPath()
    ctx.moveTo(40, 100)
    ctx.lineTo(55, 70)
    ctx.lineTo(90, 60)
    ctx.lineTo(120, 60)
    ctx.lineTo(150, 70)
    ctx.lineTo(160, 100)
    ctx.closePath()
    ctx.fill()

    // Wheels
    ctx.fillStyle = "#999999"
    ctx.beginPath()
    ctx.arc(70, 100, 15, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(130, 100, 15, 0, Math.PI * 2)
    ctx.fill()

    // Convert to data URL with low quality
    const dataURL = canvas.toDataURL("image/jpeg", 0.5)

    // Cache it directly without JSON
    localStorage.setItem("car_trader_placeholder_image", dataURL)

    return dataURL
  } catch (error) {
    console.error("Error creating placeholder:", error)
    return null
  }
}

// Get placeholder image (create if doesn't exist)
export const getPlaceholderImage = () => {
  try {
    const cached = localStorage.getItem("car_trader_placeholder_image")
    if (cached) return cached

    return createAndCachePlaceholder()
  } catch (error) {
    console.error("Error getting placeholder:", error)
    return null
  }
}
