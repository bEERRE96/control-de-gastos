import { monedasModel } from "../models/models.js";

async function list(req, res) {
  res.json({ ok: true, data: await monedasModel.list() });
}

export const monedasController = { list };
