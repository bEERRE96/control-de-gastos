import { Router } from "express";
import { gastosController } from "../controllers/gastos.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { gastoSchema, gastosFiltrosSchema, idParams } from "../schemas/schemas.js";

const router = Router();

// GET /api/gastos?desde=2026-12-01&hasta=2026-12-31&categoria_id=3&moneda_id=1&q=super&en_cuotas=si
router.get("/", validate({ query: gastosFiltrosSchema }), gastosController.list);
router.get("/:id", validate({ params: idParams }), gastosController.getById);
router.post("/", validate({ body: gastoSchema }), gastosController.create);
router.put("/:id", validate({ params: idParams, body: gastoSchema }), gastosController.update);
router.delete("/:id", validate({ params: idParams }), gastosController.remove);

export default router;
