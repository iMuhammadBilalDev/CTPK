"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import axios from "axios"

// Use the correct API base URL
const apiBaseUrl = process.env.REACT_APP_API_URL

// Initialize Axios instance for API requests
const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
})

// Decode JWT token to extract payload
const decodeToken = (token) => {
  if (!token) return null
  try {
    const base64Url = token.split(".")[1]
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/")
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    )
    return JSON.parse(jsonPayload)
  } catch (error) {
    console.error("Token decode error:", error)
    return null
  }
}

// Check if the token is expired
const isTokenExpired = (token) => {
  if (!token) return true
  const decoded = decodeToken(token)
  // Add a 30-second buffer to prevent edge cases
  return !decoded || !decoded.exp || decoded.exp * 1000 < Date.now() + 30000
}

// Custom hook for managing authentication state and token refresh
export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const token = localStorage.getItem("access_token")
    return !!token && !isTokenExpired(token)
  })
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [refreshError, setRefreshError] = useState(null)
  const refreshPromise = useRef(null) // Store ongoing refresh promise to prevent duplicate refreshes
  const requestQueue = useRef([]) // Queue for pending requests during token refresh

  const getStoredToken = useCallback(() => {
    return localStorage.getItem("access_token")
  }, [])

  const getStoredRefreshToken = useCallback(() => {
    return localStorage.getItem("refresh_token")
  }, [])

  const login = useCallback((accessToken, refreshToken) => {
    localStorage.setItem("access_token", accessToken)
    localStorage.setItem("refresh_token", refreshToken)
    setIsAuthenticated(true)
    setRefreshError(null)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem("access_token")
    localStorage.removeItem("refresh_token")
    setIsAuthenticated(false)
    setRefreshError(null)
    // Clear any pending refresh promises
    refreshPromise.current = null
  }, [])

  const refreshAccessToken = useCallback(
    async (force = false) => {
      const refreshToken = getStoredRefreshToken()
      const accessToken = getStoredToken()

      // If we have a valid access token and not forcing refresh, return it
      if (!force && accessToken && !isTokenExpired(accessToken)) {
        setIsAuthenticated(true)
        return accessToken
      }

      // Skip if no refresh token or already refreshing
      if (!refreshToken || isRefreshing) {
        return refreshPromise.current // Return the ongoing refresh promise
      }

      try {
        setIsRefreshing(true)
        setRefreshError(null)

        const response = await api.post(`/api/auth/refresh`, {
          refresh_token: refreshToken,
        })

        if (response.data?.status === "success" && response.data.payload?.access_token) {
          const newAccessToken = response.data.payload.access_token
          const newRefreshToken = response.data.refresh_token || refreshToken
          login(newAccessToken, newRefreshToken)

          // Resolve all queued requests with the new token
          requestQueue.current.forEach(({ resolve }) => resolve(newAccessToken))
          requestQueue.current = []

          return newAccessToken
        } else {
          throw new Error("Invalid response format from refresh endpoint")
        }
      } catch (error) {
        console.error("Token refresh error:", error)
        setRefreshError(error.message)

        // Reject all queued requests
        requestQueue.current.forEach(({ reject }) => reject(error))
        requestQueue.current = []

        // Do not log out; allow the user to continue and retry later
        return null
      } finally {
        setIsRefreshing(false)
        refreshPromise.current = null
      }
    },
    [isRefreshing, getStoredRefreshToken, getStoredToken, login],
  )

  // Axios Interceptors
  useEffect(() => {
    const requestInterceptor = api.interceptors.request.use(
      (config) => {
        const token = getStoredToken()
        if (token && !isTokenExpired(token)) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => Promise.reject(error),
    )

    const responseInterceptor = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true

          // Queue the request if a refresh is already in progress
          if (isRefreshing) {
            return new Promise((resolve, reject) => {
              requestQueue.current.push({ resolve, reject })
            }).then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`
              return api(originalRequest)
            }).catch((err) => Promise.reject(err))
          }

          try {
            // Start a new refresh promise
            refreshPromise.current = refreshAccessToken(true)
            const newToken = await refreshPromise.current

            if (newToken) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`
              return api(originalRequest)
            }
          } catch (refreshError) {
            console.error("Error refreshing token in interceptor:", refreshError)
            // Do not log out; let the request fail
          }
        }

        return Promise.reject(error)
      },
    )

    return () => {
      api.interceptors.request.eject(requestInterceptor)
      api.interceptors.response.eject(responseInterceptor)
    }
  }, [getStoredToken, refreshAccessToken, isRefreshing])

  // Schedule token refresh
  useEffect(() => {
    let refreshTimerId

    const scheduleRefresh = () => {
      const token = getStoredToken()
      if (!token) return

      const decoded = decodeToken(token)
      if (!decoded || !decoded.exp) return

      const expiresAt = decoded.exp * 1000
      const timeUntilExpiry = expiresAt - Date.now()
      const refreshDelay = Math.max(0, timeUntilExpiry - 2 * 60 * 1000)

      console.log(
        `Token expires in ${Math.floor(timeUntilExpiry / 60000)} minutes. Scheduling refresh in ${Math.floor(refreshDelay / 60000)} minutes.`,
      )

      clearTimeout(refreshTimerId)
      refreshTimerId = setTimeout(async () => {
        const newToken = await refreshAccessToken(true)
        if (newToken) {
          scheduleRefresh() // Schedule next refresh
        } else {
          console.log("Token refresh failed, retrying in 30 seconds")
          refreshTimerId = setTimeout(() => refreshAccessToken(true), 30000)
        }
      }, refreshDelay)
    }

    scheduleRefresh()

    return () => clearTimeout(refreshTimerId)
  }, [getStoredToken, refreshAccessToken])

  // Sync authentication state across tabs
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "access_token" || e.key === "refresh_token") {
        const token = getStoredToken()
        const refreshToken = getStoredRefreshToken()

        if (!token && !refreshToken) {
          setIsAuthenticated(false)
          refreshPromise.current = null
        } else if (token && !isTokenExpired(token)) {
          setIsAuthenticated(true)
        } else if (refreshToken) {
          refreshAccessToken(true).then((newToken) => {
            setIsAuthenticated(!!newToken)
          })
        }
      }
    }

    window.addEventListener("storage", handleStorageChange)
    return () => window.removeEventListener("storage", handleStorageChange)
  }, [getStoredToken, getStoredRefreshToken, refreshAccessToken])

  // Initial authentication check
  useEffect(() => {
    const checkAuthStatus = async () => {
      const token = getStoredToken()
      const refreshToken = getStoredRefreshToken()

      if (!token && !refreshToken) {
        setIsAuthenticated(false)
        return
      }

      if (token && !isTokenExpired(token)) {
        setIsAuthenticated(true)
        return
      }

      if (refreshToken) {
        const newToken = await refreshAccessToken(true)
        setIsAuthenticated(!!newToken)
      } else {
        setIsAuthenticated(false)
      }
    }

    checkAuthStatus()
  }, [getStoredToken, getStoredRefreshToken, refreshAccessToken])

  return {
    isAuthenticated,
    isRefreshing,
    login,
    logout,
    refreshAccessToken,
    getStoredToken,
    refreshError,
  }
}