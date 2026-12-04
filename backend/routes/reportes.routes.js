import { Router } from "express";
import { reportesController } from "../controllers/reportes.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { conciliacionSchema, evolucionSchema, reportePorCategoriaSchema } from "../schemas/schemas.js";

const router = Router();

router.get("/por-categoria", validate({ query: reportePorCategoriaSchema }), reportesController.porCategoria);
router.get("/evolucion", validate({ query: evolucionSchema }), reportesController.evolucion);
router.get("/conciliacion", validate({ query: conciliacionSchema }), reportesController.conciliacion);

export default router;
