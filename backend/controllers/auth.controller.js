import { usuariosModel } from "../models/models.js";
import { signToken } from "../auth/jwt.js";

// Los controllers son "finitos": toman los datos validados, llaman al model y responden.
// No hace falta try/catch: Express 5 manda los errores de funciones async al errorHandler.

async function register(req, res) {
  const usuario = await usuariosModel.register(req.validated.body);
  res.status(201).json({ ok: true, token: signToken(usuario), usuario });
}

async function login(req, res) {
  const usuario = await usuariosModel.login(req.validated.body);
  res.json({ ok: true, token: signToken(usuario), usuario });
}

async function me(req, res) {
  const usuario = await usuariosModel.findById(req.user.id);
  if (!usuario) return res.status(401).json({ ok: false, code: "INVALID_TOKEN", msg: "Usuario inexistente" });
  res.json({ ok: true, usuario });
}

export const authController = { register, login, me };
