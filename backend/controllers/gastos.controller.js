import { gastosModel } from "../models/models.js";

async function list(req, res) {
  const result = await gastosModel.list(req.user.id, req.validated.query);
  res.json({ ok: true, ...result });
}

async function getById(req, res) {
  const data = await gastosModel.getById(req.user.id, req.validated.params.id);
  res.json({ ok: true, data });
}

async function create(req, res) {
  const data = await gastosModel.create(req.user.id, req.validated.body);
  res.status(201).json({ ok: true, data });
}

async function update(req, res) {
  const data = await gastosModel.update(req.user.id, req.validated.params.id, req.validated.body);
  res.json({ ok: true, data });
}

async function remove(req, res) {
  await gastosModel.remove(req.user.id, req.validated.params.id);
  res.status(204).end();
}

export const gastosController = { list, getById, create, update, remove };
