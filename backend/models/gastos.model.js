import { pool, withTransaction } from "../database/db.js";
import { handleError } from "../utils/handleErrors.js";
import { handleSqlErrors } from "../utils/sqlErrors.js";
import { generarCuotas } from "../services/cuotas.service.js";
import { categoriasModel } from "./categorias.model.js";
import { monedasModel } from "./monedas.model.js";
import { cuotasModel } from "./cuotas.model.js";

const SELECT_GASTO = `
  SELECT
    g.id,
    g.descripcion,
    g.importe_total,
    g.fecha,
    g.cantidad_cuotas,
    ROUND(g.importe_total / g.cantidad_cuotas, 2) AS importe_cuota,
    g.observaciones,
    g.categoria_id,
    c.descripcion AS categoria,
    g.moneda_id,
    m.abreviatura AS moneda,
    (SELECT MAX(cu.fecha_vencimiento) FROM cuotas cu WHERE cu.gasto_id = g.id) AS ultima_cuota,
    (SELECT COUNT(*) FROM cuotas cu WHERE cu.gasto_id = g.id AND cu.estado = 'PAGADA') AS cuotas_pagadas
  FROM gastos g
  JOIN categorias c ON c.id = g.categoria_id
  JOIN monedas m ON m.id = g.moneda_id
`;

/**
 * Listado con filtros dinámicos.
 * Patrón: arrancamos con un array de condiciones y otro de parámetros,
 * y vamos agregando SOLO los filtros que vinieron. Siempre con "?"
 * (nunca concatenando valores en el SQL) para evitar SQL injection.
 */
async function list(usuarioId, filtros = {}) {
  const condiciones = ["g.usuario_id = ?"];
  const params = [usuarioId];

  if (filtros.desde) {
    condiciones.push("g.fecha >= ?");
    params.push(filtros.desde);
  }
  if (filtros.hasta) {
    condiciones.push("g.fecha <= ?");
    params.push(filtros.hasta);
  }
  if (filtros.categoria_id) {
    condiciones.push("g.categoria_id = ?");
    params.push(filtros.categoria_id);
  }
  if (filtros.moneda_id) {
    condiciones.push("g.moneda_id = ?");
    params.push(filtros.moneda_id);
  }
  if (filtros.q) {
    condiciones.push("(g.descripcion LIKE CONCAT('%', ?, '%') OR g.observaciones LIKE CONCAT('%', ?, '%'))");
    params.push(filtros.q, filtros.q);
  }
  if (filtros.en_cuotas === "si") condiciones.push("g.cantidad_cuotas > 1");
  if (filtros.en_cuotas === "no") condiciones.push("g.cantidad_cuotas = 1");

  // EXISTS: "existe al menos una cuota de este gasto que..." (más eficiente que contar)
  if (filtros.estado_pago === "pendiente") {
    condiciones.push("EXISTS (SELECT 1 FROM cuotas cu WHERE cu.gasto_id = g.id AND cu.estado <> 'PAGADA')");
  }
  if (filtros.estado_pago === "pagado") {
    condiciones.push("NOT EXISTS (SELECT 1 FROM cuotas cu WHERE cu.gasto_id = g.id AND cu.estado <> 'PAGADA')");
  }

  const sql = `${SELECT_GASTO} WHERE ${condiciones.join(" AND ")} ORDER BY g.fecha DESC, g.id DESC`;
  const [rows] = await pool.execute(sql, params);

  // Totales por moneda (nunca sumamos ARS con USD)
  const totales = {};
  for (const gasto of rows) {
    totales[gasto.moneda] = Math.round(((totales[gasto.moneda] || 0) + gasto.importe_total) * 100) / 100;
  }

  return { data: rows, totales, cantidad: rows.length };
}

async function getById(usuarioId, id) {
  const [rows] = await pool.execute(`${SELECT_GASTO} WHERE g.id = ? AND g.usuario_id = ?`, [id, usuarioId]);

  if (rows.length === 0) {
    handleError({ msg: "Gasto no encontrado", code: "NOT_FOUND", status: 404 });
  }

  const [cuotas] = await pool.execute(
    `SELECT cu.id, cu.numero, cu.importe, cu.fecha_vencimiento, cu.fecha_pago,
            ${cuotasModel.ESTADO_CALCULADO} AS estado
     FROM cuotas cu WHERE cu.gasto_id = ? ORDER BY cu.numero`,
    [id],
  );

  return { ...rows[0], cuotas };
}

async function insertarCuotas(conn, gastoId, gasto) {
  const cuotas = generarCuotas({
    importeTotal: gasto.importe_total,
    cantidadCuotas: gasto.cantidad_cuotas,
    fecha: gasto.fecha,
  });

  await conn.query(
    `INSERT INTO cuotas (gasto_id, moneda_id, numero, importe, fecha_vencimiento) VALUES ?`,
    [cuotas.map((c) => [gastoId, gasto.moneda_id, c.numero, c.importe, c.fecha_vencimiento])],
  );
}

async function create(usuarioId, gasto) {
  try {
    const id = await withTransaction(async (conn) => {
      await categoriasModel.assertPerteneceAlUsuario(gasto.categoria_id, usuarioId, "GASTO", conn);
      await monedasModel.assertExiste(gasto.moneda_id, conn);

      const [result] = await conn.execute(
        `INSERT INTO gastos
          (usuario_id, categoria_id, moneda_id, descripcion, importe_total, fecha, cantidad_cuotas, observaciones)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          usuarioId,
          gasto.categoria_id,
          gasto.moneda_id,
          gasto.descripcion,
          gasto.importe_total,
          gasto.fecha,
          gasto.cantidad_cuotas,
          gasto.observaciones,
        ],
      );

      // Gasto + cuotas en la MISMA transacción: o se guarda todo o nada
      await insertarCuotas(conn, result.insertId, gasto);
      return result.insertId;
    });

    return getById(usuarioId, id);
  } catch (error) {
    handleSqlErrors(error);
  }
}

async function update(usuarioId, id, gasto) {
  try {
    await withTransaction(async (conn) => {
      await categoriasModel.assertPerteneceAlUsuario(gasto.categoria_id, usuarioId, "GASTO", conn);
      await monedasModel.assertExiste(gasto.moneda_id, conn);

      const [result] = await conn.execute(
        `UPDATE gastos SET
           categoria_id = ?, moneda_id = ?, descripcion = ?, importe_total = ?,
           fecha = ?, cantidad_cuotas = ?, observaciones = ?
         WHERE id = ? AND usuario_id = ?`,
        [
          gasto.categoria_id,
          gasto.moneda_id,
          gasto.descripcion,
          gasto.importe_total,
          gasto.fecha,
          gasto.cantidad_cuotas,
          gasto.observaciones,
          id,
          usuarioId,
        ],
      );

      if (result.affectedRows === 0) {
        handleError({ msg: "Gasto no encontrado", code: "NOT_FOUND", status: 404 });
      }

      // Si cambió el importe, la fecha o la cantidad de cuotas, el plan anterior ya no sirve:
      // lo regeneramos completo. PERO antes guardamos qué cuotas ya estaban pagadas,
      // para no perder esa info (se reaplica por número de cuota).
      const [pagadas] = await conn.execute(
        `SELECT numero, fecha_pago FROM cuotas WHERE gasto_id = ? AND estado = 'PAGADA'`,
        [id],
      );

      await conn.execute(`DELETE FROM cuotas WHERE gasto_id = ?`, [id]);
      await insertarCuotas(conn, id, gasto);

      for (const { numero, fecha_pago } of pagadas) {
        // Si pasó de 6 a 3 cuotas, las pagadas 4..6 ya no existen y este UPDATE no afecta nada
        await conn.execute(
          `UPDATE cuotas SET estado = 'PAGADA', fecha_pago = ? WHERE gasto_id = ? AND numero = ?`,
          [fecha_pago, id, numero],
        );
      }
    });

    return getById(usuarioId, id);
  } catch (error) {
    handleSqlErrors(error);
  }
}

async function remove(usuarioId, id) {
  // Las cuotas se borran solas por el ON DELETE CASCADE
  const [result] = await pool.execute(`DELETE FROM gastos WHERE id = ? AND usuario_id = ?`, [id, usuarioId]);
  if (result.affectedRows === 0) {
    handleError({ msg: "Gasto no encontrado", code: "NOT_FOUND", status: 404 });
  }
}

export const gastosModel = { list, getById, create, update, remove };
