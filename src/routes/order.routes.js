import { requireAuth, requireRole } from "../middlewares/auth.js";
import { Router } from "express";
import * as orderController from "../controllers/order.controller.js";
import { validate } from "../middlewares/validate.js";
import { orderSchema, statusBody, statusQuery } from "../validators/order.schema.js";
import { idParamSchema } from "../validators/product.schema.js";

const router = Router();
router.use(requireAuth);

router.post("/", validate(orderSchema), orderController.create);
router.get("/my", orderController.getMine);
router.get("/:id", validate(idParamSchema, "params"), orderController.getById);

router.get("/", requireRole("admin"), validate(statusQuery, "query"), orderController.getAll);
router.patch("/:id/status", requireRole("admin"), validate(idParamSchema, "params"), validate(statusBody), orderController.changeStatus);
router.patch("/:id/cancel", validate(idParamSchema, "params"), orderController.cancelOwnOrder);
export default router;
