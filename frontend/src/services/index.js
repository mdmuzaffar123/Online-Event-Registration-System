import api from "./api.js";

export { authService } from "./authService.js";
export { eventService } from "./eventService.js";
export { registrationService } from "./registrationService.js";

export const userService = {
  async profile() {
    const { data } = await api.get("/users/profile");
    return data.data || data;
  },
  async updateProfile(payload) {
    const { data } = await api.put("/users/profile", payload);
    return data.data || data;
  },
  async changePassword(payload) {
    const { data } = await api.put("/users/change-password", payload);
    return data;
  },
  async list(params = {}) {
    const { data } = await api.get("/users", { params });
    return data;
  },
  async setRole(id, role) {
    const { data } = await api.put(`/users/${id}/role`, { role });
    return data.data || data;
  },
  async setStatus(id, isBlocked) {
    const { data } = await api.put(`/users/${id}/status`, { isBlocked });
    return data.data || data;
  },
};

export const categoryService = {
  async list() {
    const { data } = await api.get("/categories");
    return data.data || data;
  },
  async create(payload) {
    const { data } = await api.post("/categories", payload);
    return data.data || data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/categories/${id}`, payload);
    return data.data || data;
  },
  async remove(id) {
    const { data } = await api.delete(`/categories/${id}`);
    return data;
  },
};

export const dashboardService = {
  async adminStats() {
    const { data } = await api.get("/dashboard/admin-stats");
    return data.data || data;
  },
  async userStats() {
    const { data } = await api.get("/dashboard/user-stats");
    return data.data || data;
  },
  async registrationAnalytics() {
    const { data } = await api.get("/dashboard/registration-analytics");
    return data.data || data;
  },
};

export const contactService = {
  async send(payload) {
    const { data } = await api.post("/contact", payload);
    return data;
  },
  async list(params = {}) {
    const { data } = await api.get("/contact", { params });
    return data;
  },
  async setStatus(id, status) {
    const { data } = await api.patch(`/contact/${id}/status`, { status });
    return data.data || data;
  },
};
