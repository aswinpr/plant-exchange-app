import api from "./axios";

export const plantsAPI = {
  list: (params) => api.get("/plants/", { params }),

  detail: (id) => api.get(`/plants/${id}/`),

  searchPerenual: (q, page = 1) =>
    api.get("/plants/search/perenual/", {
      params: {
        q,
        page,
      },
    }),
};