// Serviços para configurações do tenant (ex: campo de ticket)
import { api } from "./apiService";

export async function getTenantSettings() {
  const res = await api.get("/bookings/tenant/settings");
  return res.data;
}

export async function updateTenantSettings(data) {
  const res = await api.patch("/bookings/tenant/settings", data);
  return res.data;
}
