// src/api/axios.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://vps.cartraderpk.com',
});

export default api;
