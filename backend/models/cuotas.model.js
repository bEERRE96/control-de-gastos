import { pool } from "../database/db.js";
import { handleError } from "../utils/handleErrors.js";

/**
 * Estado que ve el usuario. En la base solo guardamos PENDIENTE o PAGADA;
 * "VENCIDA" se CALCULA al consultar (pendiente + fecha de vencimiento pasada).
 * Si la guardáramos, necesitaríamos un proceso que todas las noches actualice
 * las cuotas que se vencieron (un cron job). Calculándola, siempre está al día.
 */
const ESTADO_CALCULADO = `
  CASE
    WHEN cu.estado = 'PAGADA' THEN 'PAGADA'
    WHEN cu.fecha_vencimiento < CURDATE() THEN 'VENCIDA'
    ELSE 'PENDIENTE'
  END`;

/**
 * Marca (o desmarca) como pagadas una o varias cuotas en un solo UPDATE.
 * El JOIN con gastos + "g.usuario_id = ?" garantiza que solo toque cuotas propias:
 * si mandás ids de otro usuario, simplemente no se actualizan.
 */
async function actualizarEstado(usuarioId, { ids, pagada, fecha_pago }) {
  // Un "?" por id: IN (?, ?, ?). Nunca concatenar los ids en el SQL.
  const placeholders = ids.map(() => "?").join(", ");

  const [result] = await pool.execute(
    `UPDATE cuotas cu
     JOIN gastos g ON g.id = cu.gasto_id
     SET cu.estado = ?, cu.fecha_pago = ?
     WHERE g.usuario_id = ? AND cu.id IN (${placeholders})`,
    [pagada ? "PAGADA" : "PENDIENTE", pagada ? fecha_pago : null, usuarioId, ...ids],
  );

  // affectedRows cuenta las filas que matchearon el WHERE (aunque ya tuvieran ese estado)
  if (result.affectedRows === 0) {
    handleError({ msg: "Cuotas no encontradas", code: "NOT_FOUND", status: 404 });
  }

  return { actualizadas: result.affectedRows };
}

export const cuotasModel = { actualizarEstado, ESTADO_CALCULADO };
