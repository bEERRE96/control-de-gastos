import { categoriasModel } from "../models/models.js";

async function list(req, res) {
  const data = await categoriasModel.list(req.user.id, req.validated.query);
  res.json({ ok: true, data });
}

async function create(req, res) {
  const data = await categoriasModel.create(req.user.id, req.validated.body);
  res.status(201).json({ ok: true, data });
}

async function update(req, res) {
  const data = await categoriasModel.update(req.user.id, req.validated.params.id, req.validated.body);
  res.json({ ok: true, data });
}

async function remove(req, res) {
  await categoriasModel.remove(req.user.id, req.validated.params.id);
  res.status(204).end();
}

export const categoriasController = { list, create, update, remove };
