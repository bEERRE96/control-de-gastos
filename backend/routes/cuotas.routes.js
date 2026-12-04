import { Router } from "express";
import { cuotasController } from "../controllers/cuotas.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { cuotasEstadoSchema } from "../schemas/schemas.js";

const router = Router();

/*
 * PATCH (y no PUT) porque modificamos PARTE del recurso (solo estado y fecha de pago).
 * Recibe una lista de ids: sirve tanto para una cuota como para "marcar todas".
 * Body: { "ids": [12, 13], "pagada": true, "fecha_pago": "2026-12-04" }
 */
router.patch("/estado", validate({ body: cuotasEstadoSchema }), cuotasController.actualizarEstado);

export default router;
