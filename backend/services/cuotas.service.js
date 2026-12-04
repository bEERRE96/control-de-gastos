import { sumarMeses } from "../utils/fechas.js";

/**
 * Genera el plan de cuotas de un gasto.
 *
 * - Un gasto "en 1 pago" también genera 1 cuota: así la conciliación siempre
 *   suma cuotas por fecha de vencimiento, sin casos especiales.
 * - La cuota 1 vence en la fecha del gasto, y cada siguiente un mes después.
 * - Trabajamos en CENTAVOS (enteros) para evitar errores de coma flotante
 *   (0.1 + 0.2 !== 0.3 en JS). La diferencia por redondeo se la lleva la última cuota,
 *   así la suma de cuotas es exactamente el importe total.
 *
 * generarCuotas({ importeTotal: 100, cantidadCuotas: 3, fecha: "2026-12-04" })
 * -> [{numero:1, importe:33.33, ...}, {numero:2, importe:33.33}, {numero:3, importe:33.34}]
 */
function generarCuotas({ importeTotal, cantidadCuotas, fecha }) {
  const totalCentavos = Math.round(importeTotal * 100);
  const baseCentavos = Math.floor(totalCentavos / cantidadCuotas);
  const resto = totalCentavos - baseCentavos * cantidadCuotas;

  return Array.from({ length: cantidadCuotas }, (_, i) => {
    const esUltima = i === cantidadCuotas - 1;
    const centavos = esUltima ? baseCentavos + resto : baseCentavos;

    return {
      numero: i + 1,
      importe: centavos / 100,
      fecha_vencimiento: sumarMeses(fecha, i),
    };
  });
}

export { generarCuotas };
