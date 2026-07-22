import axios from 'axios';
import { useAuthStore } from '../../entities/user/model/useAuthStore';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export const baseApi = axios.create({
  baseURL: apiUrl,
})

baseApi.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})