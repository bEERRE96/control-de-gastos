import { pool } from "../database/db.js";
import { mesActual, rangoDelMes, ultimosMeses } from "../utils/fechas.js";
import { monedasModel } from "./monedas.model.js";
import { cuotasModel } from "./cuotas.model.js";

/**
 * Criterio de la app: lo que "impacta" en un período son las CUOTAS que vencen
 * en ese período (no el importe total del gasto). Un TV de $120.000 en 12 cuotas
 * pesa $10.000 por mes, que es lo que realmente sale de tu bolsillo.
 */

const redondear = (n) => Math.round(n * 100) / 100;

/** Total por categoría en un rango de fechas, para una moneda (gráfico de torta) */
async function porCategoria(usuarioId, { desde, hasta, moneda_id }) {
  const rango = desde && hasta ? { desde, hasta } : rangoDelMes(mesActual());
  const desdeFinal = desde || rango.desde;
  const hastaFinal = hasta || rango.hasta;

  const [rows] = await pool.execute(
    `SELECT c.id AS categoria_id, c.descripcion AS categoria, SUM(cu.importe) AS total
     FROM cuotas cu
     JOIN gastos g ON g.id = cu.gasto_id
     JOIN categorias c ON c.id = g.categoria_id
     WHERE g.usuario_id = ? AND cu.moneda_id = ? AND cu.fecha_vencimiento BETWEEN ? AND ?
     GROUP BY c.id, c.descripcion
     ORDER BY total DESC`,
    [usuarioId, moneda_id, desdeFinal, hastaFinal],
  );

  const total = redondear(rows.reduce((acc, r) => acc + r.total, 0));

  return {
    desde: desdeFinal,
    hasta: hastaFinal,
    total,
    data: rows.map((r) => ({ ...r, total: redondear(r.total) })),
  };
}

/** Gastos vs ingresos de los últimos N meses, para una moneda (gráfico de barras) */
async function evolucion(usuarioId, { moneda_id, meses = 6 }) {
  const listaMeses = ultimosMeses(mesActual(), meses);
  const desde = rangoDelMes(listaMeses[0]).desde;
  const hasta = rangoDelMes(listaMeses.at(-1)).hasta;

  const [gastos] = await pool.execute(
    `SELECT DATE_FORMAT(cu.fecha_vencimiento, '%Y-%m') AS mes, SUM(cu.importe) AS total
     FROM cuotas cu
     JOIN gastos g ON g.id = cu.gasto_id
     WHERE g.usuario_id = ? AND cu.moneda_id = ? AND cu.fecha_vencimiento BETWEEN ? AND ?
     GROUP BY mes`,
    [usuarioId, moneda_id, desde, hasta],
  );

  const [ingresos] = await pool.execute(
    `SELECT DATE_FORMAT(fecha, '%Y-%m') AS mes, SUM(importe) AS total
     FROM ingresos
     WHERE usuario_id = ? AND moneda_id = ? AND fecha BETWEEN ? AND ?
     GROUP BY mes`,
    [usuarioId, moneda_id, desde, hasta],
  );

  // Pasamos los resultados a un objeto { "2026-12": 1500 } para buscarlos rápido,
  // y completamos con 0 los meses sin movimientos (si no, el gráfico tendría huecos)
  const gastosPorMes = Object.fromEntries(gastos.map((r) => [r.mes, r.total]));
  const ingresosPorMes = Object.fromEntries(ingresos.map((r) => [r.mes, r.total]));

  return listaMeses.map((mes) => ({
    mes,
    gastos: redondear(gastosPorMes[mes] || 0),
    ingresos: redondear(ingresosPorMes[mes] || 0),
  }));
}

/**
 * Conciliación de un mes: por cada moneda, ingresos - cuotas que vencen ese mes.
 */
async function conciliacion(usuarioId, { mes = mesActual() } = {}) {
  const { desde, hasta } = rangoDelMes(mes);

  const monedas = await monedasModel.list();

  const [cuotas] = await pool.execute(
    `SELECT
       cu.id, cu.gasto_id, cu.numero, g.cantidad_cuotas, cu.importe, cu.fecha_vencimiento,
       cu.fecha_pago, ${cuotasModel.ESTADO_CALCULADO} AS estado,
       g.descripcion, c.descripcion AS categoria, cu.moneda_id, m.abreviatura AS moneda
     FROM cuotas cu
     JOIN gastos g ON g.id = cu.gasto_id
     JOIN categorias c ON c.id = g.categoria_id
     JOIN monedas m ON m.id = cu.moneda_id
     WHERE g.usuario_id = ? AND cu.fecha_vencimiento BETWEEN ? AND ?
     ORDER BY cu.fecha_vencimiento DESC, cu.id DESC`,
    [usuarioId, desde, hasta],
  );

  const [ingresos] = await pool.execute(
    `SELECT i.id, i.descripcion, i.importe, i.fecha, i.observaciones,
            i.categoria_id, c.descripcion AS categoria, i.moneda_id, m.abreviatura AS moneda
     FROM ingresos i
     JOIN categorias c ON c.id = i.categoria_id
     JOIN monedas m ON m.id = i.moneda_id
     WHERE i.usuario_id = ? AND i.fecha BETWEEN ? AND ?
     ORDER BY i.fecha DESC, i.id DESC`,
    [usuarioId, desde, hasta],
  );

  const resumen = monedas.map((moneda) => {
    const cuotasMoneda = cuotas.filter((c) => c.moneda_id === moneda.id);
    const totalIngresos = redondear(
      ingresos.filter((i) => i.moneda_id === moneda.id).reduce((acc, i) => acc + i.importe, 0),
    );
    const sumar = (lista) => redondear(lista.reduce((acc, c) => acc + c.importe, 0));
    const totalGastos = sumar(cuotasMoneda);
    const pagado = sumar(cuotasMoneda.filter((c) => c.estado === "PAGADA"));
    const vencidas = cuotasMoneda.filter((c) => c.estado === "VENCIDA");

    return {
      moneda_id: moneda.id,
      moneda: moneda.abreviatura,
      ingresos: totalIngresos,
      gastos: totalGastos,
      pagado,
      pendiente: redondear(totalGastos - pagado), // lo que todavía falta pagar este mes
      vencido_impago: sumar(vencidas), // de lo pendiente, lo que ya se venció
      cuotas_vencidas: vencidas.length,
      disponible: redondear(totalIngresos - totalGastos),
    };
  });

  return { mes, desde, hasta, resumen, cuotas, ingresos };
}

export const reportesModel = { porCategoria, evolucion, conciliacion };
