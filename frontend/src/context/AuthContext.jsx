import { useCallback, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api/endpoints";
import { setUnauthorizedHandler, tokenStorage } from "../api/client";
import { AuthContext } from "./auth-context";

const USER_KEY = "gastos_usuario";

function leerUsuarioGuardado() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

/**
 * Guarda la sesión (token + usuario) y la comparte con toda la app vía Context.
 * Nota: guardar el JWT en localStorage es simple y suficiente para una app personal;
 * en apps más expuestas se prefiere una cookie httpOnly (no accesible desde JS).
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [usuario, setUsuario] = useState(() => (tokenStorage.get() ? leerUsuarioGuardado() : null));

  const guardarSesion = useCallback(({ token, usuario }) => {
    tokenStorage.set(token);
    localStorage.setItem(USER_KEY, JSON.stringify(usuario));
    setUsuario(usuario);
  }, []);

  const logout = useCallback(() => {
    tokenStorage.clear();
    localStorage.removeItem(USER_KEY);
    setUsuario(null);
    queryClient.clear(); // borra la caché: el próximo usuario no ve datos del anterior
  }, [queryClient]);

  // Si cualquier request devuelve 401 (token vencido), cerramos sesión
  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  const login = useCallback(async (datos) => guardarSesion(await authApi.login(datos)), [guardarSesion]);
  const register = useCallback(async (datos) => guardarSesion(await authApi.register(datos)), [guardarSesion]);

  // useMemo evita que todos los consumidores se re-rendericen en cada render del provider
  const value = useMemo(
    () => ({ usuario, isAuthenticated: Boolean(usuario), login, register, logout }),
    [usuario, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
