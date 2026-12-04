import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import authRoutes from "./auth.routes.js";
import categoriasRoutes from "./categorias.routes.js";
import monedasRoutes from "./monedas.routes.js";
import gastosRoutes from "./gastos.routes.js";
import ingresosRoutes from "./ingresos.routes.js";
import reportesRoutes from "./reportes.routes.js";
import cuotasRoutes from "./cuotas.routes.js";

const router = Router();

// Rutas públicas
router.use("/auth", authRoutes);

// A partir de acá, todo requiere token
router.use(requireAuth);
router.use("/monedas", monedasRoutes);
router.use("/categorias", categoriasRoutes);
router.use("/gastos", gastosRoutes);
router.use("/ingresos", ingresosRoutes);
router.use("/reportes", reportesRoutes);
router.use("/cuotas", cuotasRoutes);

export default router;
