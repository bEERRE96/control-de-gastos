import { useEffect, useState } from "react";

/**
 * Devuelve el valor recién cuando dejó de cambiar durante `delay` ms.
 * Lo usamos en el buscador: sin esto, cada tecla dispararía una request.
 */
export function useDebouncedValue(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // si cambia antes de tiempo, cancelamos el timer anterior
  }, [value, delay]);

  return debounced;
}
