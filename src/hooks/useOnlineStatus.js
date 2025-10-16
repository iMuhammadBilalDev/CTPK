"use client"

import { useState, useEffect } from "react"

const useOnlineStatus = () => {
  // Default to true in SSR environments
  const [isOnline, setIsOnline] = useState(true)

  useEffect(() => {
    // Update the initial state now that we're in the browser
    setIsOnline(navigator.onLine)

    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  return isOnline
}

export default useOnlineStatus
