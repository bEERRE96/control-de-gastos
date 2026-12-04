import { reportesModel } from "../models/models.js";

async function porCategoria(req, res) {
  const data = await reportesModel.porCategoria(req.user.id, req.validated.query);
  res.json({ ok: true, ...data });
}

async function evolucion(req, res) {
  const data = await reportesModel.evolucion(req.user.id, req.validated.query);
  res.json({ ok: true, data });
}

async function conciliacion(req, res) {
  const data = await reportesModel.conciliacion(req.user.id, req.validated.query);
  res.json({ ok: true, ...data });
}

export const reportesController = { porCategoria, evolucion, conciliacion };
