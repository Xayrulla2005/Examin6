import { Router } from "express";
import ProductController from "../controller/product.controller.js";

const router = Router();

router.post("/", ProductController.create);
router.get("/", ProductController.getAll);
router.get("/best-selling", ProductController.bestSelling);
router.get("/:id", ProductController.getOne);
router.put("/:id", ProductController.update);
router.delete("/:id", ProductController.delete);

export default router;
