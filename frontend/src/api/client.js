const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";
const TOKEN_KEY = "gastos_token";

/** Error con la info que devuelve el backend: status, code y errores de validación */
export class ApiError extends Error {
  constructor({ msg, status, code, errores }) {
    super(msg);
    this.status = status;
    this.code = code;
    this.errores = errores || [];
  }
}

// El AuthProvider registra acá qué hacer cuando el backend responde 401 (cerrar sesión)
let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Convierte { desde: "2026-12-01", q: "" } en "?desde=2026-12-01" (descarta vacíos) */
function toQueryString(params = {}) {
  const limpio = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "");
  return limpio.length ? `?${new URLSearchParams(limpio)}` : "";
}

/**
 * Wrapper de fetch: agrega el token, serializa JSON y unifica el manejo de errores.
 * fetch NO lanza error con 4xx/5xx (solo si se cae la red), por eso chequeamos res.ok.
 */
export async function api(path, { method = "GET", body, params } = {}) {
  const token = tokenStorage.get();

  let res;
  try {
    res = await fetch(`${API_URL}${path}${toQueryString(params)}`, {
      method,
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError({ msg: "No se pudo conectar con el servidor", status: 0, code: "NETWORK_ERROR" });
  }

  if (res.status === 204) return null; // DELETE exitoso, sin cuerpo

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized();
    throw new ApiError({ ...data, msg: data.msg || "Error inesperado", status: res.status });
  }

  return data;
}
