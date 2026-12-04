import { pool, withTransaction } from "../database/db.js";
import { handleError } from "../utils/handleErrors.js";
import { handleSqlErrors } from "../utils/sqlErrors.js";
import { rangoDelMes, sumarMeses } from "../utils/fechas.js";
import { categoriasModel } from "./categorias.model.js";
import { monedasModel } from "./monedas.model.js";

const SELECT_INGRESO = `
  SELECT
    i.id, i.descripcion, i.importe, i.fecha, i.observaciones,
    i.categoria_id, c.descripcion AS categoria,
    i.moneda_id, m.abreviatura AS moneda
  FROM ingresos i
  JOIN categorias c ON c.id = i.categoria_id
  JOIN monedas m ON m.id = i.moneda_id
`;

async function list(usuarioId, { mes, moneda_id } = {}) {
  const condiciones = ["i.usuario_id = ?"];
  const params = [usuarioId];

  if (mes) {
    const { desde, hasta } = rangoDelMes(mes);
    condiciones.push("i.fecha BETWEEN ? AND ?");
    params.push(desde, hasta);
  }
  if (moneda_id) {
    condiciones.push("i.moneda_id = ?");
    params.push(moneda_id);
  }

  const [rows] = await pool.execute(
    `${SELECT_INGRESO} WHERE ${condiciones.join(" AND ")} ORDER BY i.fecha DESC, i.id DESC`,
    params,
  );
  return rows;
}

async function getById(usuarioId, id) {
  const [rows] = await pool.execute(`${SELECT_INGRESO} WHERE i.id = ? AND i.usuario_id = ?`, [id, usuarioId]);
  if (rows.length === 0) {
    handleError({ msg: "Ingreso no encontrado", code: "NOT_FOUND", status: 404 });
  }
  return rows[0];
}

async function create(usuarioId, ingreso) {
  try {
    await categoriasModel.assertPerteneceAlUsuario(ingreso.categoria_id, usuarioId, "INGRESO");
    await monedasModel.assertExiste(ingreso.moneda_id);

    const [result] = await pool.execute(
      `INSERT INTO ingresos (usuario_id, categoria_id, moneda_id, descripcion, importe, fecha, observaciones)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        usuarioId,
        ingreso.categoria_id,
        ingreso.moneda_id,
        ingreso.descripcion,
        ingreso.importe,
        ingreso.fecha,
        ingreso.observaciones,
      ],
    );
    return getById(usuarioId, result.insertId);
  } catch (error) {
    handleSqlErrors(error);
  }
}

async function update(usuarioId, id, ingreso) {
  try {
    await categoriasModel.assertPerteneceAlUsuario(ingreso.categoria_id, usuarioId, "INGRESO");
    await monedasModel.assertExiste(ingreso.moneda_id);

    const [result] = await pool.execute(
      `UPDATE ingresos SET categoria_id = ?, moneda_id = ?, descripcion = ?, importe = ?, fecha = ?, observaciones = ?
       WHERE id = ? AND usuario_id = ?`,
      [
        ingreso.categoria_id,
        ingreso.moneda_id,
        ingreso.descripcion,
        ingreso.importe,
        ingreso.fecha,
        ingreso.observaciones,
        id,
        usuarioId,
      ],
    );
    if (result.affectedRows === 0) {
      handleError({ msg: "Ingreso no encontrado", code: "NOT_FOUND", status: 404 });
    }
    return getById(usuarioId, id);
  } catch (error) {
    handleSqlErrors(error);
  }
}

async function remove(usuarioId, id) {
  const [result] = await pool.execute(`DELETE FROM ingresos WHERE id = ? AND usuario_id = ?`, [id, usuarioId]);
  if (result.affectedRows === 0) {
    handleError({ msg: "Ingreso no encontrado", code: "NOT_FOUND", status: 404 });
  }
}

/**
 * Copia los ingresos de un mes a otro (ej: el sueldo de noviembre a diciembre),
 * manteniendo el mismo día del mes (ajustado si el mes destino es más corto).
 */
async function copiarMes(usuarioId, { desde_mes, hacia_mes }) {
  const origen = await list(usuarioId, { mes: desde_mes });

  if (origen.length === 0) {
    handleError({ msg: "El mes de origen no tiene ingresos", code: "EMPTY_MONTH", status: 400 });
  }

  // Diferencia en meses entre origen y destino
  const [a1, m1] = desde_mes.split("-").map(Number);
  const [a2, m2] = hacia_mes.split("-").map(Number);
  const diferencia = (a2 - a1) * 12 + (m2 - m1);

  await withTransaction(async (conn) => {
    await conn.query(
      `INSERT INTO ingresos (usuario_id, categoria_id, moneda_id, descripcion, importe, fecha, observaciones) VALUES ?`,
      [
        origen.map((i) => [
          usuarioId,
          i.categoria_id,
          i.moneda_id,
          i.descripcion,
          i.importe,
          sumarMeses(i.fecha, diferencia),
          i.observaciones,
        ]),
      ],
    );
  });

  return { copiados: origen.length };
}

export const ingresosModel = { list, getById, create, update, remove, copiarMes };
