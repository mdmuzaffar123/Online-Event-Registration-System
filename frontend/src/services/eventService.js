import api from "./api.js";

export const eventService = {
  async list(params = {}) {
    const { data } = await api.get("/events", { params });
    return data; // { data: [...], page, total, totalPages }
  },
  async get(id) {
    const { data } = await api.get(`/events/${id}`);
    return data.data || data;
  },
  async create(payload) {
    const { data } = await api.post("/events", payload);
    return data.data || data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/events/${id}`, payload);
    return data.data || data;
  },
  async remove(id) {
    const { data } = await api.delete(`/events/${id}`);
    return data;
  },
  async togglePublish(id) {
    const { data } = await api.patch(`/events/${id}/publish`);
    return data.data || data;
  },
};
