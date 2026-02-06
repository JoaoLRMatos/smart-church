import axios from "axios";

// Force /api for development to use Vite proxy
const API_BASE_URL = "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add auth token to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Adiciona um manager a um setor
 */
export const addManagerToSector = async (sectorId, userId) => {
  const response = await api.post(`/manager/sectors/${sectorId}/managers`, {
    userId,
  });
  return response.data;
};

/**
 * Remove um manager de um setor
 */
export const removeManagerFromSector = async (sectorId, userId) => {
  const response = await api.delete(
    `/manager/sectors/${sectorId}/managers/${userId}`,
  );
  return response.data;
};

/**
 * Lista todos os managers de um setor
 */
export const getSectorManagers = async (sectorId) => {
  const response = await api.get(`/manager/sectors/${sectorId}/managers`);
  return response.data;
};

/**
 * Lista todos os setores que o usuário logado gerencia
 */
export const getMyManagedSectors = async () => {
  const response = await api.get("/manager/my-sectors");
  return response.data;
};
