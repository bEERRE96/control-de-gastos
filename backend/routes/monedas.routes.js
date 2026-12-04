import { Router } from "express";
import { monedasController } from "../controllers/monedas.controller.js";

const router = Router();
router.get("/", monedasController.list);

export default router;
