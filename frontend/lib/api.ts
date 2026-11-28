import axios from "axios";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "https://healthvault-ai-live-project.onrender.com")
  .replace(/\/+$/, "")
  .replace(/\/api\/v1$/, "");

const api = axios.create({
  baseURL: `${API_BASE}/api/v1`,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("hv_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      if (originalRequest.url?.includes("/auth/refresh") || originalRequest.url?.includes("/auth/login")) {
        return Promise.reject(error);
      }
      originalRequest._retry = true;
      const refreshToken = typeof window !== "undefined" ? localStorage.getItem("hv_refresh_token") : null;
      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE}/api/v1/auth/refresh`, null, {
            params: { refresh_token: refreshToken },
          });
          const newToken = res.data.access_token;
          localStorage.setItem("hv_access_token", newToken);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api.request(originalRequest);
        } catch {
          localStorage.removeItem("hv_access_token");
          localStorage.removeItem("hv_refresh_token");
          if (typeof window !== "undefined") window.location.href = "/auth/login";
        }
      } else {
        if (typeof window !== "undefined") window.location.href = "/auth/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// --- Typed API helpers ---

export const documentsApi = {
  upload: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post("/documents/upload", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  list: (params?: Record<string, unknown>) => api.get("/documents", { params }),
  get: (id: string) => api.get(`/documents/${id}`),
  getUrl: (id: string) => api.get(`/documents/${id}/url`),
  delete: (id: string) => api.delete(`/documents/${id}`),
  reprocess: (id: string) => api.post(`/documents/${id}/reprocess`),
};

export const metricsApi = {
  list: (params?: Record<string, unknown>) => api.get("/metrics", { params }),
  unverified: () => api.get("/metrics/unverified"),
  series: (id: string) => api.get(`/metrics/${id}/series`),
  getSeries: async (id: string) => (await api.get(`/metrics/${id}/series`)).data,
  verify: (id: string, data: { action: string; value?: number; unit?: string; notes?: string }) =>
    api.post(`/metrics/${id}/verify`, data),
  createManual: (data: {
    metric_name: string;
    metric_category?: string;
    value: number;
    unit: string;
    measured_at?: string;
    reference_range_low?: number;
    reference_range_high?: number;
    notes?: string;
  }) => api.post("/metrics/manual", data),
  update: (
    id: string,
    data: {
      metric_name?: string;
      metric_category?: string;
      value?: number;
      unit?: string;
      measured_at?: string;
      reference_range_low?: number;
      reference_range_high?: number;
      notes?: string;
    }
  ) => api.patch(`/metrics/${id}`, data),
  delete: (id: string) => api.delete(`/metrics/${id}`),
};

export const assistantApi = {
  listConversations: () => api.get("/assistant/conversations"),
  getMessages: (convId: string) => api.get(`/assistant/conversations/${convId}/messages`),
  chat: (message: string, conversationId?: string) =>
    api.post("/assistant/chat", { message, conversation_id: conversationId }),
  deleteConversation: (convId: string) => api.delete(`/assistant/conversations/${convId}`),
};

export const timelineApi = {
  get: (params?: Record<string, unknown>) => api.get("/timeline", { params }),
};

export const searchApi = {
  search: (q: string) => api.get("/search", { params: { q } }),
};

export const settingsApi = {
  getProfile: () => api.get("/settings/profile"),
  updateProfile: (data: Record<string, unknown>) => api.patch("/settings/profile", data),
  updateNotificationEmail: (notification_email: string | null) =>
    api.patch("/settings/notification-email", { notification_email }),
  sendTestEmail: () => api.post("/settings/send-test-email"),
  changePassword: (data: { current_password: string; new_password: string }) =>
    api.post("/settings/change-password", data),
  getDataSummary: () => api.get("/settings/data-summary"),
  deleteAccount: () => api.delete("/settings/account"),
};

export const medicationsApi = {
  list: (params?: { category?: string; status?: string }) => api.get("/medications", { params }),
  create: (data: {
    name: string;
    category?: string;
    dosage: string;
    frequency?: string;
    status?: string;
    started_at?: string;
    ended_at?: string;
    prescribing_doctor?: string;
    generic_name?: string;
    manufacturer?: string;
    packaging_info?: string;
    notes?: string;
  }) => api.post("/medications", data),
  update: (
    id: string,
    data: {
      name?: string;
      category?: string;
      dosage?: string;
      frequency?: string;
      status?: string;
      started_at?: string;
      ended_at?: string;
      prescribing_doctor?: string;
      generic_name?: string;
      manufacturer?: string;
      packaging_info?: string;
      notes?: string;
    }
  ) => api.patch(`/medications/${id}`, data),
  delete: (id: string) => api.delete(`/medications/${id}`),
  classifyImage: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post("/medications/classify-image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

export const remindersApi = {
  list: (params?: { is_active?: boolean; category?: string; due_soon?: boolean }) =>
    api.get("/reminders", { params }),
  create: (data: {
    title: string;
    category?: string;
    reminder_type?: string;
    frequency_value?: number;
    frequency_unit?: string;
    next_due_date: string;
    notes?: string;
    notify_before_days?: number;
    is_active?: boolean;
  }) => api.post("/reminders", data),
  get: (id: string) => api.get(`/reminders/${id}`),
  update: (
    id: string,
    data: {
      title?: string;
      category?: string;
      reminder_type?: string;
      frequency_value?: number;
      frequency_unit?: string;
      next_due_date?: string;
      notes?: string;
      notify_before_days?: number;
      is_active?: boolean;
    }
  ) => api.patch(`/reminders/${id}`, data),
  complete: (id: string) => api.post(`/reminders/${id}/complete`),
  delete: (id: string) => api.delete(`/reminders/${id}`),
};

export const feedbackApi = {
  submit: (data: {
    feedback_type?: string;
    rating?: number;
    subject: string;
    message: string;
  }) => api.post("/feedback", data),
  list: () => api.get("/feedback"),
};
