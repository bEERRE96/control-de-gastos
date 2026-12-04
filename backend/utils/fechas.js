/**
 * Helpers de fechas trabajando con strings "YYYY-MM-DD".
 * Evitamos new Date("2026-12-01") porque JS lo interpreta como UTC
 * y en Argentina (UTC-3) te puede devolver el día anterior.
 */

const pad = (n) => String(n).padStart(2, "0");

/** Último día de un mes (mes 1-12). Truco: el día 0 del mes siguiente es el último del actual. */
function ultimoDiaDelMes(anio, mes) {
  return new Date(Date.UTC(anio, mes, 0)).getUTCDate();
}

/**
 * Suma meses a una fecha ISO respetando fin de mes:
 * sumarMeses("2026-01-31", 1) -> "2026-02-28"
 */
function sumarMeses(fechaISO, meses) {
  const [anio, mes, dia] = fechaISO.split("-").map(Number);
  const totalMeses = mes - 1 + meses; // mes en base 0
  const nuevoAnio = anio + Math.floor(totalMeses / 12);
  const nuevoMes = (((totalMeses % 12) + 12) % 12) + 1; // vuelve a base 1
  const nuevoDia = Math.min(dia, ultimoDiaDelMes(nuevoAnio, nuevoMes));
  return `${nuevoAnio}-${pad(nuevoMes)}-${pad(nuevoDia)}`;
}

/** rangoDelMes("2026-12") -> { desde: "2026-12-01", hasta: "2026-12-31" } */
function rangoDelMes(mesISO) {
  const [anio, mes] = mesISO.split("-").map(Number);
  return {
    desde: `${anio}-${pad(mes)}-01`,
    hasta: `${anio}-${pad(mes)}-${pad(ultimoDiaDelMes(anio, mes))}`,
  };
}

/** Mes actual en formato "YYYY-MM" (hora local del servidor) */
function mesActual() {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${pad(hoy.getMonth() + 1)}`;
}

/** Lista de los últimos N meses terminando en mesFin: ["2026-07", ..., "2026-12"] */
function ultimosMeses(mesFin, cantidad) {
  const meses = [];
  for (let i = cantidad - 1; i >= 0; i--) {
    meses.push(sumarMeses(`${mesFin}-01`, -i).slice(0, 7));
  }
  return meses;
}

export { sumarMeses, rangoDelMes, mesActual, ultimosMeses, ultimoDiaDelMes };
