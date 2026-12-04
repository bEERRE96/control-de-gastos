import { createContext, useContext } from "react";

// El contexto y el hook viven en un archivo aparte del Provider porque
// Vite (Fast Refresh) necesita que los archivos .jsx exporten solo componentes.
export const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
