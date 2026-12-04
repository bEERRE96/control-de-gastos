// IMPORTANTE: dotenv tiene que ser el PRIMER import.
// Los imports de ES Modules se ejecutan en orden, y database/db.js lee process.env
// al cargarse: si dotenv viene después, las variables todavía no existen.
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { getSecret } from "./auth/jwt.js";
import apiRoutes from "./routes/index.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";

// Si falta JWT_SECRET, mejor cortar al arrancar que fallar en el primer login
getSecret();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  // Antes era 100: una SPA con React Query hace varias requests por pantalla
  // y te bloqueaba enseguida usándola normalmente.
  limit: 1000,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  ipv6Subnet: 56,
});

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
app.use(helmet());
app.use(express.json());
app.use(limiter);

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api", apiRoutes);

// Siempre al final: primero el 404 y después el manejador de errores
app.use(notFound);
app.use(errorHandler);

// CORREGIDO: antes leía DB_SERVER, que no es una variable del servidor HTTP
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
});
