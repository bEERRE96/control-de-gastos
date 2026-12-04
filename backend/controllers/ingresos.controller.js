import { ingresosModel } from "../models/models.js";

async function list(req, res) {
  const data = await ingresosModel.list(req.user.id, req.validated.query);
  res.json({ ok: true, data });
}

async function create(req, res) {
  const data = await ingresosModel.create(req.user.id, req.validated.body);
  res.status(201).json({ ok: true, data });
}

async function update(req, res) {
  const data = await ingresosModel.update(req.user.id, req.validated.params.id, req.validated.body);
  res.json({ ok: true, data });
}

async function remove(req, res) {
  await ingresosModel.remove(req.user.id, req.validated.params.id);
  res.status(204).end();
}

async function copiarMes(req, res) {
  const data = await ingresosModel.copiarMes(req.user.id, req.validated.body);
  res.status(201).json({ ok: true, data });
}

export const ingresosController = { list, create, update, remove, copiarMes };
