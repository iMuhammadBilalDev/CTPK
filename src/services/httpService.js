import axios from "axios";

const API_BASE_URL = "https://vps.cartraderpk.com/api";

// Create an Axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, // Set a timeout for requests (optional)
});

// Generic GET request
export const getData = async (endpoint, params = {}) => {
  try {
    const response = await apiClient.get(endpoint, { params });
    return response.data;
  } catch (error) {
    console.error("GET request error:", error.message);
    throw error;
  }
};

// Generic POST request
export const postData = async (endpoint, data) => {
  try {
    const response = await apiClient.post(endpoint, data);
    return response.data;
  } catch (error) {
    console.error("POST request error:", error.message);
    throw error;
  }
};

// Generic PUT request
export const putData = async (endpoint, data) => {
  try {
    const response = await apiClient.put(endpoint, data);
    return response.data;
  } catch (error) {
    console.error("PUT request error:", error.message);
    throw error;
  }
};

// Generic DELETE request
export const deleteData = async (endpoint) => {
  try {
    const response = await apiClient.delete(endpoint);
    return response.data;
  } catch (error) {
    console.error("DELETE request error:", error.message);
    throw error;
  }
};

// Export Axios instance if needed
export default apiClient;
