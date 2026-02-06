const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_BASE ||
  (import.meta.env.DEV ? "" : "http://localhost:3000");
console.log(
  `API Base URL: ${API_BASE_URL}`,
  `DEV mode: ${import.meta.env.DEV}`
);

const getAuthHeaders = () => {
  const token = localStorage.getItem("authToken");
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};
// Headers incluindo admin key opcional para gerenciar WhatsApp (somente super-admin)
const getAdminHeaders = () => {
  const base = getAuthHeaders();
  const adminKey = import.meta.env.VITE_WHATSAPP_ADMIN_KEY;
  return adminKey ? { ...base, "X-Admin-Key": adminKey } : base;
};
const handleResponse = async (response) => {
  // Tenta converter a resposta para JSON. Se o corpo for vazio, retorna null.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Trata token inválido/expirado: forçar logout e redirecionar
    if (response.status === 401) {
      try {
        localStorage.removeItem("authToken");
      } catch {
        // ignore
      }
      // Redireciona para login mantendo caminho atual na query para retorno opcional
      const current =
        typeof window !== "undefined" ? window.location.pathname : "/";
      if (typeof window !== "undefined") {
        window.location.href = `/login?next=${encodeURIComponent(current)}`;
      }
    }
    // Usa a mensagem de erro do backend se existir, senão uma mensagem padrão.
    const err = new Error(
      data?.message || data?.error || `Erro ${response.status} na requisição.`
    );
    // Anexa payload completo (ex.: { error, details }) para tratamento específico no caller
    if (data && typeof data === "object") {
      err.payload = data;
    }
    throw err;
  }
  // Retorna APENAS os dados JSON, e não o objeto Response inteiro.
  return data;
};

export const getAvailableSlots = async (slug) => {
  const response = await fetch(
    `${API_BASE_URL}/api/public/${slug}/availability`
  );
  if (!response.ok) throw new Error("Falha ao buscar horários.");
  return response.json();
};

export const createBooking = async (slug, bookingData) => {
  if (!slug) throw new Error("Slug da empresa não fornecido.");
  const response = await fetch(`${API_BASE_URL}/api/public/${slug}/book`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bookingData),
  });
  return handleResponse(response);
};

export const getAllBookings = async (params = {}) => {
  const query = new URLSearchParams();
  ["ticket", "from", "to", "search"].forEach((k) => {
    if (params[k]) query.append(k, params[k]);
  });
  const qs = query.toString();
  const response = await fetch(
    `${API_BASE_URL}/api/bookings${qs ? `?${qs}` : ""}`,
    {
      headers: getAuthHeaders(),
    }
  );
  if (!response.ok) throw new Error("Falha ao buscar agendamentos.");
  return response.json();
};

// Manager endpoints
export const managerListBookings = async (params = {}) => {
  const query = new URLSearchParams();
  ["ticket", "from", "to", "search"].forEach((k) => {
    if (params[k]) query.append(k, params[k]);
  });
  const qs = query.toString();
  const res = await fetch(
    `${API_BASE_URL}/api/manager/bookings${qs ? `?${qs}` : ""}`,
    { headers: getAuthHeaders() }
  );
  return handleResponse(res);
};

export const managerListAggregatedBookings = async (params = {}) => {
  const query = new URLSearchParams();
  ["ticket", "from", "to", "search"].forEach((k) => {
    if (params[k]) query.append(k, params[k]);
  });
  const qs = query.toString();
  const res = await fetch(
    `${API_BASE_URL}/api/manager/aggregate-bookings${qs ? `?${qs}` : ""}`,
    { headers: getAuthHeaders() }
  );
  return handleResponse(res);
};

export const managerListAssignableTenants = async () => {
  const res = await fetch(`${API_BASE_URL}/api/manager/assignable-tenants`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

export const cancelBooking = async (bookingId) => {
  const response = await fetch(`${API_BASE_URL}/api/bookings/${bookingId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Falha ao cancelar o agendamento.");
  return data;
};

export const addAttendeeToBooking = async (bookingId, { email, name }) => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/${bookingId}/attendees`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ email, name }),
    }
  );
  return handleResponse(res);
};

export const refreshBookingTranscript = async (bookingId) => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/${bookingId}/transcripts/refresh`,
    {
      method: "POST",
      headers: getAuthHeaders(),
    }
  );
  return handleResponse(res);
};

export const dispatchBookingTranscriptToZapier = async (bookingId) => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/${bookingId}/zapier/dispatch`,
    {
      method: "POST",
      headers: getAuthHeaders(),
    }
  );
  return handleResponse(res);
};

export const createBookingAdmin = async (payload) => {
  const res = await fetch(`${API_BASE_URL}/api/admin/bookings`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
};

export const getMyTenant = async () => {
  const response = await fetch(`${API_BASE_URL}/api/bookings/tenant/me`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) throw new Error("Falha ao buscar dados da empresa.");
  return response.json();
};

export const getTenantById = async (tenantId) => {
  const response = await fetch(
    `${API_BASE_URL}/api/bookings/tenant/${tenantId}`,
    {
      headers: getAuthHeaders(),
    }
  );
  if (!response.ok) throw new Error("Erro ao buscar dados do tenant.");
  return response.json();
};

export const getTenantBySlug = async (slug) => {
  const response = await fetch(`${API_BASE_URL}/api/bookings/public/${slug}`);
  if (!response.ok) throw new Error("Erro ao buscar tenant pelo slug");
  return response.json();
};

export const getGoogleAuthUrl = async () => {
  const response = await fetch(`${API_BASE_URL}/api/auth/google`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok)
    throw new Error("Falha ao obter URL de autorização do Google.");
  return response.json();
};

export const getMyGoogleCalendars = async () => {
  const response = await fetch(
    `${API_BASE_URL}/api/bookings/google/calendars`,
    {
      headers: getAuthHeaders(),
    }
  );
  if (!response.ok)
    throw new Error("Falha ao buscar a lista de calendários do Google.");
  return response.json();
};

export const saveMyCalendarConfig = async (configData) => {
  const response = await fetch(
    `${API_BASE_URL}/api/bookings/tenant/calendar-config`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(configData),
    }
  );
  if (!response.ok)
    throw new Error("Falha ao salvar a configuração do calendário.");
  return response.json();
};

export const getPublicTenantProfile = async (slug) => {
  if (!slug) {
    throw new Error("Identificador da empresa (slug) não fornecido.");
  }
  // A rota no back-end agora é /api/public/profile/:slug
  const response = await fetch(`${API_BASE_URL}/api/public/${slug}`);
  return handleResponse(response);
};

export const updateMyPublicProfile = async (profileData) => {
  const response = await fetch(`${API_BASE_URL}/api/bookings/public-profile`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(profileData),
  });
  return handleResponse(response);
};

export const uploadImage = async (file, preset = "perfil_image") => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", preset);

  const res = await fetch(
    "https://api.cloudinary.com/v1_1/dtzvypxdg/image/upload",
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await res.json();
  return data.secure_url;
};

export const getAllTenants = async () => {
  const response = await fetch(`${API_BASE_URL}/api/tenants`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(response); // <-- Agora usa o handleResponse
};

export const superAdminUpdateTenantSlug = async (
  tenantId,
  { newSlug, disconnectOldWhatsapp = true }
) => {
  const res = await fetch(`${API_BASE_URL}/api/tenants/${tenantId}/slug`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ newSlug, disconnectOldWhatsapp }),
  });
  return handleResponse(res);
};

// ==================== Tenants (SuperAdmin) - Plan/Features ====================
export const superAdminUpdateTenantPlan = async (
  tenantId,
  { planName, features }
) => {
  const res = await fetch(`${API_BASE_URL}/api/tenants/${tenantId}/plan`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ planName, features }),
  });
  return handleResponse(res);
};

export const registerNewTenant = async (tenantData) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: getAuthHeaders(), // A rota de registro agora é protegida
    body: JSON.stringify(tenantData),
  });
  return response;
};

// ==================== Auth Extra ====================
export const changePassword = async (oldPassword, newPassword) => {
  const res = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ oldPassword, newPassword }),
  });
  return handleResponse(res);
};

// ==================== Users (SuperAdmin) ====================
export const listAllUsers = async () => {
  const res = await fetch(`${API_BASE_URL}/api/users`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

export const updateUserRole = async (userId, role) => {
  const res = await fetch(`${API_BASE_URL}/api/users/${userId}/role`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ role }),
  });
  return handleResponse(res);
};

// ==================== Admin (Tenant) User Management ====================
export const adminListMyUsers = async () => {
  const res = await fetch(`${API_BASE_URL}/api/users/admin/mine`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

export const adminCreateUser = async ({ name, email, password, role }) => {
  const res = await fetch(`${API_BASE_URL}/api/users`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ name, email, password, role }),
  });
  return handleResponse(res);
};

export const adminAssignByEmail = async ({ memberEmail, managerEmail }) => {
  const res = await fetch(`${API_BASE_URL}/api/users/assign-by-email`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ memberEmail, managerEmail }),
  });
  return handleResponse(res);
};

// ==================== Messaging Templates ====================
export const getMyMessagingTemplates = async () => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/tenant/messaging/templates`,
    { headers: getAuthHeaders() }
  );
  return handleResponse(res);
};

export const updateMyMessagingTemplates = async (payload) => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/tenant/messaging/templates`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    }
  );
  return handleResponse(res);
};

// ==================== Messaging Provider (WhatsApp) ====================
export const getMyMessagingProvider = async () => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/tenant/messaging/provider`,
    { headers: getAuthHeaders() }
  );
  return handleResponse(res);
};

export const updateMyMessagingProvider = async (payload) => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/tenant/messaging/provider`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    }
  );
  return handleResponse(res);
};

export const testMessagingSend = async ({ phone, message }) => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/tenant/messaging/test`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ phone, message }),
    }
  );
  return handleResponse(res);
};

// ==================== Muvdesk Integration ====================
export const getMyMuvdeskConfig = async () => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/tenant/integrations/muvdesk`,
    { headers: getAuthHeaders() }
  );
  return handleResponse(res);
};

export const updateMyMuvdeskConfig = async (payload) => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/tenant/integrations/muvdesk`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    }
  );
  return handleResponse(res);
};

export const testMyMuvdesk = async () => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/tenant/integrations/muvdesk/test`,
    { method: "POST", headers: getAuthHeaders() }
  );
  return handleResponse(res);
};

export const getMyGoogleChatConfig = async () => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/tenant/integrations/google-chat`,
    {
      headers: getAuthHeaders(),
    }
  );
  return handleResponse(res);
};

export const updateMyGoogleChatConfig = async (payload) => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/tenant/integrations/google-chat`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    }
  );
  return handleResponse(res);
};

export const getMyZapierConfig = async () => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/tenant/integrations/zapier`,
    {
      headers: getAuthHeaders(),
    }
  );
  return handleResponse(res);
};

export const updateMyZapierConfig = async (payload) => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/tenant/integrations/zapier`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    }
  );
  return handleResponse(res);
};

// ==================== Tenant Settings (Ticket) ====================
export const getMyTenantSettings = async () => {
  const res = await fetch(`${API_BASE_URL}/api/bookings/tenant/settings`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

export const updateMyTenantSettings = async (payload) => {
  const res = await fetch(`${API_BASE_URL}/api/bookings/tenant/settings`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
};

// ==================== Availability Slots (Calendário Interno) ====================
export const createAvailabilitySlot = async (slotData) => {
  const res = await fetch(`${API_BASE_URL}/api/bookings/availability/slots`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(slotData),
  });
  return handleResponse(res);
};

export const createRecurringSlots = async (slotData) => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/availability/slots/recurring`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(slotData),
    }
  );
  return handleResponse(res);
};

export const listAvailabilitySlots = async (params = {}) => {
  const query = new URLSearchParams();
  if (params.from) query.append("from", params.from);
  if (params.to) query.append("to", params.to);
  if (params.status) query.append("status", params.status);
  const qs = query.toString();

  const res = await fetch(
    `${API_BASE_URL}/api/bookings/availability/slots${qs ? `?${qs}` : ""}`,
    {
      headers: getAuthHeaders(),
    }
  );
  return handleResponse(res);
};

export const updateAvailabilitySlot = async (slotId, updates) => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/availability/slots/${slotId}`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(updates),
    }
  );
  return handleResponse(res);
};

export const deleteAvailabilitySlot = async (slotId) => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/availability/slots/${slotId}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );
  return handleResponse(res);
};

export const deleteRecurringSlots = async (filters) => {
  const res = await fetch(
    `${API_BASE_URL}/api/bookings/availability/slots/recurring`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
      body: JSON.stringify(filters),
    }
  );
  return handleResponse(res);
};

export const listGoogleCalendarEvents = async (params = {}) => {
  const query = new URLSearchParams();
  if (params.from) query.append("from", params.from);
  if (params.to) query.append("to", params.to);
  const qs = query.toString();

  const res = await fetch(
    `${API_BASE_URL}/api/bookings/google-calendar/events${qs ? `?${qs}` : ""}`,
    {
      headers: getAuthHeaders(),
    }
  );
  return handleResponse(res);
};

// ==================== WhatsApp Admin (microserviço) ====================
// Base do microserviço (poderia ser separado se hospedado em outra porta)
const WHATSAPP_BASE =
  import.meta.env.VITE_WHATSAPP_BASE_URL || `${API_BASE_URL}/whatsapp`;

export const waListClients = async () => {
  const res = await fetch(`${WHATSAPP_BASE}/admin/clients`, {
    headers: getAdminHeaders(),
  });
  return handleResponse(res);
};

export const waDisconnectClient = async (clientId, forgetAuth = false) => {
  const res = await fetch(`${WHATSAPP_BASE}/admin/disconnect`, {
    method: "POST",
    headers: getAdminHeaders(),
    body: JSON.stringify({ clientId, forgetAuth }),
  });
  return handleResponse(res);
};

export const waCleanupInactive = async (maxIdleMs) => {
  const res = await fetch(`${WHATSAPP_BASE}/admin/cleanup`, {
    method: "POST",
    headers: getAdminHeaders(),
    body: JSON.stringify({ maxIdleMs }),
  });
  return handleResponse(res);
};

// Obtém status + QR (dataURL) em formato JSON para exibir em modal
export const waGetQrJson = async (clientId) => {
  const res = await fetch(`${WHATSAPP_BASE}/qr-json/${clientId}`, {
    headers: getAdminHeaders(),
  });
  return handleResponse(res);
};

// Força inicialização apenas pedindo status (gera conexão se não existir)
export const waEnsureStatus = async (clientId) => {
  const res = await fetch(`${WHATSAPP_BASE}/status/${clientId}`, {
    headers: getAdminHeaders(),
  });
  return handleResponse(res);
};

// Solicita código de pareamento (pairing code) para autenticação sem QR
export const waRequestPairingCode = async (clientId, phoneNumber) => {
  const res = await fetch(`${WHATSAPP_BASE}/pairing-code`, {
    method: "POST",
    headers: getAdminHeaders(),
    body: JSON.stringify({ clientId, phoneNumber }),
  });
  return handleResponse(res);
};
