import { pool } from "../database/db.js";
import { handleError } from "../utils/handleErrors.js";

async function list() {
  const [rows] = await pool.execute(
    `SELECT id, descripcion, abreviatura FROM monedas ORDER BY id`,
  );
  return rows;
}

async function assertExiste(monedaId, conn = pool) {
  const [rows] = await conn.execute(`SELECT id FROM monedas WHERE id = ?`, [monedaId]);
  if (rows.length === 0) {
    handleError({ msg: "Moneda inválida", code: "INVALID_CURRENCY", status: 400 });
  }
}

export const monedasModel = { list, assertExiste };
