"use client"

import { Navigate, useLocation } from "react-router-dom"
import { useAuth } from '../Protected/UseAuth';
import { useEffect } from "react"
import { Loader2 } from "lucide-react";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isRefreshing, refreshAccessToken } = useAuth()
  const location = useLocation()

  useEffect(() => {
    // Only try to refresh if not authenticated and not already refreshing
    if (!isAuthenticated && !isRefreshing) {
      refreshAccessToken()
    }
  }, [isAuthenticated, isRefreshing, refreshAccessToken])

  // Show loading state while refreshing to prevent redirect flicker
  if (isRefreshing) {
    return <div className="flex justify-center items-center text-center">  
     <Loader2 className="h-5 w-5 animate-spin" />
</div> // Or your loading component
  }

  // Only redirect if definitely not authenticated and not in the process of refreshing
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}

export default ProtectedRoute
