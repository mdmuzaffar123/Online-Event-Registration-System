import api from "./api.js";

export const registrationService = {
  async create(payload) {
    const { data } = await api.post("/registrations", payload);
    return data.data || data;
  },
  async myRegistrations(params = {}) {
    const { data } = await api.get("/registrations/my-registrations", { params });
    return data;
  },
  async get(id) {
    const { data } = await api.get(`/registrations/${id}`);
    return data.data || data;
  },
  async cancel(id) {
    const { data } = await api.patch(`/registrations/${id}/cancel`);
    return data.data || data;
  },
  async ticket(id) {
    const { data } = await api.get(`/registrations/${id}/ticket`);
    return data.data || data;
  },
  // admin
  async listAll(params = {}) {
    const { data } = await api.get("/registrations", { params });
    return data;
  },
  async updateStatus(id, status) {
    const { data } = await api.patch(`/registrations/${id}/status`, { status });
    return data.data || data;
  },
  async checkIn(id) {
    const { data } = await api.post(`/registrations/${id}/check-in`);
    return data.data || data;
  },
};
