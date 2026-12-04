import { cuotasModel } from "../models/models.js";

async function actualizarEstado(req, res) {
  const { ids, pagada, fecha_pago } = req.validated.body;
  // Fecha local del servidor en formato YYYY-MM-DD ("sv-SE" usa ese formato)
  const hoy = new Date().toLocaleDateString("sv-SE");

  const data = await cuotasModel.actualizarEstado(req.user.id, {
    ids,
    pagada,
    fecha_pago: fecha_pago ?? hoy,
  });
  res.json({ ok: true, data });
}

export const cuotasController = { actualizarEstado };
