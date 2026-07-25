import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("access_token");
        document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        
        const path = window.location.pathname;
        const isPublicPath = path === "/" || path === "/login" || path === "/register";
        if (!isPublicPath) {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  login: (email: string, password: string) =>
    api.post("/auth/login", { email, password }),
  register: (data: any) =>
    api.post("/auth/register", data),
  getProfile: () => api.get("/auth/me"),
  updateProfile: (data: Record<string, unknown>) => api.put("/auth/me", data),
  getDoctors: () => api.get("/auth/doctors"),
};

// Scan endpoints
export const scanAPI = {
  upload: (file: File, patientAge?: number | string, patientGender?: string) => {
    const formData = new FormData();
    formData.append("file", file);
    if (patientAge !== undefined && patientAge !== "") {
      formData.append("patient_age", patientAge.toString());
    }
    if (patientGender !== undefined && patientGender !== "") {
      formData.append("patient_gender", patientGender);
    }
    return api.post("/scans/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  getResult: (id: string) => api.get(`/scans/${id}`),
  getHistory: (page = 1, limit = 10) =>
    api.get(`/scans?page=${page}&limit=${limit}`),
  delete: (id: string) => api.delete(`/scans/${id}`),
};

// Report endpoints
export const reportAPI = {
  getAll: (page = 1, limit = 10) =>
    api.get(`/reports?page=${page}&limit=${limit}`),
  getById: (id: string) => api.get(`/reports/${id}`),
  download: (id: string) =>
    api.get(`/reports/${id}/download`, { responseType: "blob" }),
  sendToDoctor: (id: string, doctorId: string) =>
    api.post(`/reports/${id}/send`, { doctor_id: doctorId }),
};

// Chat endpoints
export const chatAPI = {
  sendMessage: (message: string, language: string = "en") =>
    api.post("/chat/message", { message, language }),
  getHistory: () => api.get("/chat/history"),
};

// Doctor endpoints
export const doctorAPI = {
  getPendingReviews: () => api.get("/doctor/reports"),
  getReview: (id: string) => api.get(`/doctor/reports/${id}`),
  submitReview: (
    id: string,
    data: any
  ) => api.post(`/doctor/reports/${id}/review`, data),
};

// Admin endpoints
export const adminAPI = {
  getStats: () => api.get("/admin/stats"),
  getUsers: (page = 1, limit = 20) =>
    api.get(`/admin/users?page=${page}&limit=${limit}`),
  updateUserRole: (userId: string, role: string) =>
    api.put(`/admin/users/${userId}/role`, { role }),
  deleteUser: (userId: string) => api.delete(`/admin/users/${userId}`),
  getAnalytics: () => api.get("/admin/analytics"),
};

// Notification endpoints
export const notificationAPI = {
  getAll: () => api.get("/notifications"),
  markAsRead: (id: string) => api.post(`/notifications/${id}/read`),
  markAllAsRead: () => api.post("/notifications/read-all"),
};

// Appointment endpoints
export const appointmentAPI = {
  createAppointment: (data: { doctor_id: string; appointment_date: string; notes?: string }) => 
    api.post("/appointments/", data),
  getPatientAppointments: () => api.get("/appointments/patient"),
  getDoctorAppointments: () => api.get("/appointments/doctor"),
  updateAppointmentStatus: (id: string, status: string) => 
    api.patch(`/appointments/${id}/status`, { status }),
};

export default api;
