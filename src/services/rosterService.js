import axios from "axios";

// Force /api for development to use Vite proxy
const API_BASE_URL = "/api";

const getAuthHeaders = () => {
  const token = localStorage.getItem("authToken");
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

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

// ============= PERSONS =============

export const getPersons = async (params = {}) => {
  const response = await api.get("/persons", { params });
  return response.data;
};

export const getPersonById = async (id) => {
  const response = await api.get(`/persons/${id}`);
  return response.data;
};

export const getPersonSchedule = async (id, params = {}) => {
  const response = await api.get(`/persons/${id}/schedule`, { params });
  return response.data;
};

export const getSkillsList = async () => {
  const response = await api.get("/persons/skills/list");
  return response.data;
};

export const createPerson = async (data) => {
  const response = await api.post("/persons", data);
  return response.data;
};

export const updatePerson = async (id, data) => {
  const response = await api.put(`/persons/${id}`, data);
  return response.data;
};

export const deletePerson = async (id) => {
  const response = await api.delete(`/persons/${id}`);
  return response.data;
};

// ============= SECTORS =============

export const getSectors = async (params = {}) => {
  const response = await api.get("/sectors", { params });
  return response.data;
};

export const getSectorById = async (id) => {
  const response = await api.get(`/sectors/${id}`);
  return response.data;
};

export const createSector = async (data) => {
  const response = await api.post("/sectors", data);
  return response.data;
};

export const updateSector = async (id, data) => {
  const response = await api.put(`/sectors/${id}`, data);
  return response.data;
};

export const deleteSector = async (id) => {
  const response = await api.delete(`/sectors/${id}`);
  return response.data;
};

// ============= ROSTERS =============

export const getRosters = async (params = {}) => {
  const response = await api.get("/rosters", { params });
  return response.data;
};

export const getRosterById = async (id) => {
  const response = await api.get(`/rosters/${id}`);
  return response.data;
};

export const getRostersDashboard = async () => {
  const response = await api.get("/rosters/dashboard");
  return response.data;
};

export const getRostersCalendar = async (params) => {
  const response = await api.get("/rosters/calendar", { params });
  return response.data;
};

export const getAvailablePeople = async (params) => {
  const response = await api.get("/rosters/available-people", { params });
  return response.data;
};

export const checkConflicts = async (params) => {
  const { rosterId, ...queryParams } = params;
  const response = await api.get(`/rosters/${rosterId}/conflicts`, {
    params: queryParams,
  });
  return response.data;
};

export const createRoster = async (data) => {
  const response = await api.post("/rosters", data);
  return response.data;
};

export const updateRoster = async (id, data) => {
  const response = await api.put(`/rosters/${id}`, data);
  return response.data;
};

export const deleteRoster = async (id) => {
  const response = await api.delete(`/rosters/${id}`);
  return response.data;
};

export const assignPersonToRoster = async (rosterId, data) => {
  const response = await api.post(`/rosters/${rosterId}/assign`, data);
  return response.data;
};

export const removePersonFromRoster = async (rosterId, personId) => {
  const response = await api.delete(`/rosters/${rosterId}/assign/${personId}`);
  return response.data;
};

export const replacePersonInRoster = async (rosterId, data) => {
  const response = await api.post(`/rosters/${rosterId}/replace`, data);
  return response.data;
};

// ============= REPORTS =============

export const getParticipationReport = async (params) => {
  const response = await api.get("/reports/participation", { params });
  return response.data;
};

export const getSectorCoverageReport = async (params) => {
  const response = await api.get("/reports/sector-coverage", { params });
  return response.data;
};

export const exportParticipationReport = async (personId, params) => {
  const response = await api.get(`/reports/export/participation/${personId}`, {
    params,
    responseType: "blob",
  });
  return response.data;
};

export const exportSectorCoverageReport = async (params) => {
  const response = await api.get("/reports/export/sector-coverage", {
    params,
    responseType: "blob",
  });
  return response.data;
};

// ============= REMINDERS =============

export const sendTestReminder = async (data) => {
  const response = await api.post("/rosters/test-reminder", data);
  return response.data;
};

export const getReminderLogs = async (params = {}) => {
  const response = await api.get("/rosters/reminder-logs", { params });
  return response.data;
};

export const getReminderSettings = async () => {
  const response = await api.get("/rosters/reminder-settings");
  return response.data;
};

export const updateReminderSettings = async (data) => {
  const response = await api.put("/rosters/reminder-settings", data);
  return response.data;
};

// ============= ROLES =============

export const getRolesBySector = async (sectorId) => {
  const response = await api.get(`/sectors/${sectorId}/roles`);
  return response.data;
};

export const getRoleById = async (sectorId, roleId) => {
  const response = await api.get(`/sectors/${sectorId}/roles/${roleId}`);
  return response.data;
};

export const createRole = async (sectorId, data) => {
  const response = await api.post(`/sectors/${sectorId}/roles`, data);
  return response.data;
};

export const updateRole = async (sectorId, roleId, data) => {
  const response = await api.put(`/sectors/${sectorId}/roles/${roleId}`, data);
  return response.data;
};

export const deleteRole = async (sectorId, roleId) => {
  const response = await api.delete(`/sectors/${sectorId}/roles/${roleId}`);
  return response.data;
};

export const createDefaultRoles = async (sectorId) => {
  const response = await api.post(`/sectors/${sectorId}/roles/default`);
  return response.data;
};

export const getRoleFulfillment = async (rosterId) => {
  const response = await api.get(`/rosters/${rosterId}/role-fulfillment`);
  return response.data;
};

// ============= CHECKLISTS =============

// Checklist Templates (por role)
export const getChecklistByRole = async (roleId) => {
  const response = await api.get(`/roles/${roleId}/checklist`);
  return response.data;
};

export const upsertChecklist = async (roleId, tasks) => {
  const response = await api.post(`/roles/${roleId}/checklist`, { tasks });
  return response.data;
};

export const addTaskToChecklist = async (roleId, taskData) => {
  const response = await api.post(`/roles/${roleId}/checklist/tasks`, taskData);
  return response.data;
};

export const updateChecklistTask = async (roleId, taskId, updateData) => {
  const response = await api.put(
    `/roles/${roleId}/checklist/tasks/${taskId}`,
    updateData,
  );
  return response.data;
};

export const removeChecklistTask = async (roleId, taskId) => {
  const response = await api.delete(
    `/roles/${roleId}/checklist/tasks/${taskId}`,
  );
  return response.data;
};

// Checklist Completion (por pessoa em escala)
export const getPersonChecklistProgress = async (rosterId, personId) => {
  const response = await api.get(`/rosters/${rosterId}/checklist/${personId}`);
  return response.data;
};

export const markTaskCompleted = async (
  rosterId,
  personId,
  taskId,
  notes = "",
) => {
  const response = await api.post(
    `/rosters/${rosterId}/checklist/${personId}/tasks/${taskId}/complete`,
    { notes },
  );
  return response.data;
};

export const unmarkTaskCompleted = async (rosterId, personId, taskId) => {
  const response = await api.delete(
    `/rosters/${rosterId}/checklist/${personId}/tasks/${taskId}/complete`,
  );
  return response.data;
};

export const getRosterChecklistSummary = async (rosterId) => {
  const response = await api.get(`/rosters/${rosterId}/checklist/summary`);
  return response.data;
};

export const initializeRosterChecklists = async (rosterId) => {
  const response = await api.post(`/rosters/${rosterId}/checklist/initialize`);
  return response.data;
};
