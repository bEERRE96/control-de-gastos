import { Router } from "express";
import { ingresosController } from "../controllers/ingresos.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { copiarMesSchema, idParams, ingresoSchema, ingresosFiltrosSchema } from "../schemas/schemas.js";

const router = Router();

router.get("/", validate({ query: ingresosFiltrosSchema }), ingresosController.list);
// OJO: esta ruta va ANTES de "/:id" para que "copiar-mes" no se tome como un id
router.post("/copiar-mes", validate({ body: copiarMesSchema }), ingresosController.copiarMes);
router.post("/", validate({ body: ingresoSchema }), ingresosController.create);
router.put("/:id", validate({ params: idParams, body: ingresoSchema }), ingresosController.update);
router.delete("/:id", validate({ params: idParams }), ingresosController.remove);

export default router;
