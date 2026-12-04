const pad = (n) => String(n).padStart(2, "0");

// Creamos los formateadores una sola vez (crearlos en cada render es caro)
const formateadores = {
  ARS: new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }),
  USD: new Intl.NumberFormat("es-AR", { style: "currency", currency: "USD" }),
};

/** formatMoney(1500.5, "ARS") -> "$ 1.500,50" | formatMoney(10, "USD") -> "US$ 10,00" */
export function formatMoney(valor, moneda = "ARS") {
  const fmt = formateadores[moneda] ?? formateadores.ARS;
  return fmt.format(Number(valor) || 0);
}

/** Versión corta para ejes de gráficos: 1500000 -> "1,5 M" */
const compacto = new Intl.NumberFormat("es-AR", { notation: "compact", maximumFractionDigits: 1 });
export const formatCompact = (valor) => compacto.format(valor);

/** "2026-12-04" -> "04/12/2026" (sin pasar por Date, para no tener problemas de zona horaria) */
export function formatFecha(fechaISO) {
  if (!fechaISO) return "";
  const [a, m, d] = fechaISO.split("-");
  return `${d}/${m}/${a}`;
}

const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
/** "2026-12" -> "Dic 26" */
export function formatMesCorto(mesISO) {
  const [a, m] = mesISO.split("-");
  return `${MESES[Number(m) - 1]} ${a.slice(2)}`;
}

const MESES_LARGOS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];
/** "2026-12" -> "diciembre 2026" */
export function formatMesLargo(mesISO) {
  const [a, m] = mesISO.split("-");
  return `${MESES_LARGOS[Number(m) - 1]} ${a}`;
}

// ---------- fechas en formato ISO (hora local) ----------
export function hoyISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function mesActualISO() {
  return hoyISO().slice(0, 7);
}

/** sumarMesesAMes("2026-01", -1) -> "2025-12" */
export function sumarMesesAMes(mesISO, cantidad) {
  const [a, m] = mesISO.split("-").map(Number);
  const total = a * 12 + (m - 1) + cantidad;
  return `${Math.floor(total / 12)}-${pad((total % 12) + 1)}`;
}

/** rangoMes("2026-02") -> { desde: "2026-02-01", hasta: "2026-02-28" } */
export function rangoMes(mesISO) {
  const [a, m] = mesISO.split("-").map(Number);
  const ultimo = new Date(a, m, 0).getDate();
  return { desde: `${mesISO}-01`, hasta: `${mesISO}-${pad(ultimo)}` };
}
