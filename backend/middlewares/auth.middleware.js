import { verifyToken } from "../auth/jwt.js";
import { handleError } from "../utils/handleErrors.js";

/**
 * Protege rutas: exige el header "Authorization: Bearer <token>".
 * Si el token es válido, deja el usuario en req.user para los controllers.
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    handleError({ msg: "No autenticado", code: "NO_TOKEN", status: 401 });
  }

  const payload = verifyToken(token);
  req.user = { id: payload.id, email: payload.email };
  next();
}

export { requireAuth };
