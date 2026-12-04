import { AlertCircle, CheckCircle2, Circle } from "lucide-react";
import { formatFecha } from "../utils/format";

const CONFIG = {
  PAGADA: { icon: CheckCircle2, label: "Pagada", className: "estado-pagada" },
  VENCIDA: { icon: AlertCircle, label: "Vencida", className: "estado-vencida" },
  PENDIENTE: { icon: Circle, label: "Pendiente", className: "estado-pendiente" },
};

/** Etiqueta de estado: siempre ícono + texto (nunca solo color, por accesibilidad) */
export function EstadoCuotaBadge({ estado, fechaPago }) {
  const { icon: Icon, label, className } = CONFIG[estado] ?? CONFIG.PENDIENTE;
  return (
    <span className={`estado ${className}`} title={fechaPago ? `Pagada el ${formatFecha(fechaPago)}` : undefined}>
      <Icon size={14} aria-hidden /> {label}
    </span>
  );
}

/**
 * Checkbox para marcar/desmarcar una cuota como pagada.
 *
 * Es "controlado": el valor sale de los datos del servidor (estado === "PAGADA").
 * Problema: hasta que el servidor responde, el check no cambiaría y se sentiría lento.
 * Solución ("optimistic update via the UI" de React Query v5): mientras la mutación
 * de ESTA cuota está en curso, mostramos el valor que mandamos (mutacion.variables).
 * Cuando termina, la query ya se refrescó y el valor real reemplaza al optimista.
 * Si falla, variables deja de aplicarse y el check vuelve solo a su estado real.
 */
export function CheckPagada({ cuota, mutacion, onToggle }) {
  const enCurso = mutacion.isPending && mutacion.variables?.ids.includes(cuota.id);
  const pagada = enCurso ? mutacion.variables.pagada : cuota.estado === "PAGADA";

  return (
    <input
      type="checkbox"
      className="check-pagada"
      checked={pagada}
      disabled={mutacion.isPending}
      onChange={() => onToggle(cuota, !pagada)}
      aria-label={pagada ? "Marcar como no pagada" : "Marcar como pagada"}
    />
  );
}
