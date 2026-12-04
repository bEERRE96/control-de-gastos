import { pool } from "../database/db.js";
import { handleError } from "../utils/handleErrors.js";
import { handleSqlErrors } from "../utils/sqlErrors.js";

async function list(usuarioId, { tipo } = {}) {
  let sql = `SELECT id, descripcion, tipo FROM categorias WHERE usuario_id = ?`;
  const params = [usuarioId];

  if (tipo) {
    sql += ` AND tipo = ?`;
    params.push(tipo);
  }

  sql += ` ORDER BY tipo, descripcion`;
  const [rows] = await pool.execute(sql, params);
  return rows;
}

/**
 * IMPORTANTE (seguridad): la FK solo verifica que la categoría EXISTA,
 * no que sea del usuario. Sin este chequeo, alguien podría cargar un gasto
 * con la categoría de otro usuario mandando otro id (vulnerabilidad IDOR).
 */
async function assertPerteneceAlUsuario(categoriaId, usuarioId, tipo, conn = pool) {
  const [rows] = await conn.execute(
    `SELECT id FROM categorias WHERE id = ? AND usuario_id = ? AND tipo = ?`,
    [categoriaId, usuarioId, tipo],
  );

  if (rows.length === 0) {
    handleError({ msg: "Categoría inválida", code: "INVALID_CATEGORY", status: 400 });
  }
}

async function create(usuarioId, { descripcion, tipo }) {
  try {
    const [result] = await pool.execute(
      `INSERT INTO categorias (usuario_id, descripcion, tipo) VALUES (?, ?, ?)`,
      [usuarioId, descripcion, tipo],
    );
    return { id: result.insertId, descripcion, tipo };
  } catch (error) {
    if (error.errno === 1062) {
      handleError({ msg: "Ya tenés una categoría con ese nombre", code: "DUPLICATE_ERROR", status: 409 });
    }
    handleSqlErrors(error);
  }
}

async function update(usuarioId, id, { descripcion }) {
  try {
    // El WHERE usuario_id = ? asegura que solo edite sus propias categorías
    const [result] = await pool.execute(
      `UPDATE categorias SET descripcion = ? WHERE id = ? AND usuario_id = ?`,
      [descripcion, id, usuarioId],
    );
    if (result.affectedRows === 0) {
      handleError({ msg: "Categoría no encontrada", code: "NOT_FOUND", status: 404 });
    }
    return { id, descripcion };
  } catch (error) {
    if (error.errno === 1062) {
      handleError({ msg: "Ya tenés una categoría con ese nombre", code: "DUPLICATE_ERROR", status: 409 });
    }
    handleSqlErrors(error);
  }
}

async function remove(usuarioId, id) {
  try {
    const [result] = await pool.execute(`DELETE FROM categorias WHERE id = ? AND usuario_id = ?`, [
      id,
      usuarioId,
    ]);
    if (result.affectedRows === 0) {
      handleError({ msg: "Categoría no encontrada", code: "NOT_FOUND", status: 404 });
    }
  } catch (error) {
    // 1451 = la FK con ON DELETE RESTRICT no deja borrar si hay gastos/ingresos usándola
    if (error.errno === 1451) {
      handleError({
        msg: "No se puede eliminar: hay gastos o ingresos con esta categoría",
        code: "DELETE_RESTRICTED",
        status: 409,
      });
    }
    handleSqlErrors(error);
  }
}

export const categoriasModel = { list, create, update, remove, assertPerteneceAlUsuario };
