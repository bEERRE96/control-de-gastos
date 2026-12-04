/**
 * Si el backend devolvió errores de validación por campo (Zod), los mostramos
 * debajo de cada input usando setError de react-hook-form.
 * Si es un error general, lo dejamos en "root.server".
 */
export function aplicarErroresServidor(error, setError) {
  if (error?.errores?.length) {
    for (const { campo, mensaje } of error.errores) {
      setError(campo || "root.server", { type: "server", message: mensaje });
    }
    return;
  }
  setError("root.server", { type: "server", message: error?.message || "Error inesperado" });
}

/** Convierte el valor de un <input type="number"> a number, o undefined si está vacío */
export const aNumero = (v) => (v === "" || v === null ? undefined : Number(v));
