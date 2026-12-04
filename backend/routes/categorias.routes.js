import { Router } from "express";
import { categoriasController } from "../controllers/categorias.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { categoriaQuery, categoriaSchema, idParams } from "../schemas/schemas.js";

const router = Router();

router.get("/", validate({ query: categoriaQuery }), categoriasController.list);
router.post("/", validate({ body: categoriaSchema }), categoriasController.create);
router.put("/:id", validate({ params: idParams, body: categoriaSchema.pick({ descripcion: true }) }), categoriasController.update);
router.delete("/:id", validate({ params: idParams }), categoriasController.remove);

export default router;
