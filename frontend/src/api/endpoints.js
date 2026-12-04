import { api } from "./client";

// Una función por endpoint: los componentes nunca escriben URLs a mano.

export const authApi = {
  login: (datos) => api("/auth/login", { method: "POST", body: datos }),
  register: (datos) => api("/auth/register", { method: "POST", body: datos }),
  me: () => api("/auth/me"),
};

export const monedasApi = {
  list: () => api("/monedas").then((r) => r.data),
};

export const categoriasApi = {
  list: (tipo) => api("/categorias", { params: { tipo } }).then((r) => r.data),
  create: (datos) => api("/categorias", { method: "POST", body: datos }),
  update: (id, datos) => api(`/categorias/${id}`, { method: "PUT", body: datos }),
  remove: (id) => api(`/categorias/${id}`, { method: "DELETE" }),
};

export const gastosApi = {
  list: (filtros) => api("/gastos", { params: filtros }),
  get: (id) => api(`/gastos/${id}`).then((r) => r.data),
  create: (datos) => api("/gastos", { method: "POST", body: datos }),
  update: (id, datos) => api(`/gastos/${id}`, { method: "PUT", body: datos }),
  remove: (id) => api(`/gastos/${id}`, { method: "DELETE" }),
};

export const ingresosApi = {
  list: (filtros) => api("/ingresos", { params: filtros }).then((r) => r.data),
  create: (datos) => api("/ingresos", { method: "POST", body: datos }),
  update: (id, datos) => api(`/ingresos/${id}`, { method: "PUT", body: datos }),
  remove: (id) => api(`/ingresos/${id}`, { method: "DELETE" }),
  copiarMes: (datos) => api("/ingresos/copiar-mes", { method: "POST", body: datos }),
};

export const reportesApi = {
  porCategoria: (params) => api("/reportes/por-categoria", { params }),
  evolucion: (params) => api("/reportes/evolucion", { params }).then((r) => r.data),
  conciliacion: (mes) => api("/reportes/conciliacion", { params: { mes } }),
};

export const cuotasApi = {
  // { ids: [1, 2], pagada: true, fecha_pago?: "2026-12-04" }
  actualizarEstado: (datos) => api("/cuotas/estado", { method: "PATCH", body: datos }),
};
