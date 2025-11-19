import { Router } from "express";
import CategoryController from "../controller/category.controller.js";

const router = Router();

router.post("/", CategoryController.create);
router.get("/", CategoryController.getAll);
router.put("/:id", CategoryController.update);
router.delete("/:id", CategoryController.delete);

export default router;
