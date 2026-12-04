import jwt from "jsonwebtoken";
import { handleError } from "../utils/handleErrors.js";

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "8h";

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Falta la variable JWT_SECRET en el archivo .env");
  }
  return secret;
}

function signToken(usuario) {
  // En el payload guardamos solo lo mínimo: nunca datos sensibles
  return jwt.sign({ id: usuario.id, email: usuario.email }, getSecret(), {
    expiresIn: JWT_EXPIRES_IN,
  });
}

function verifyToken(token) {
  try {
    return jwt.verify(token, getSecret());
  } catch {
    handleError({
      msg: "Sesión inválida o expirada",
      code: "INVALID_TOKEN",
      status: 401,
    });
  }
}

export { signToken, verifyToken, getSecret };
