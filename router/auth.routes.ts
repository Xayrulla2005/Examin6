import { Router } from "express";
import AuthController from "../controller/auth.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", AuthController.register);
router.post("/login", AuthController.login);
router.post("/forget-password", AuthController.forgetPassword);


router.post("/change-password", authMiddleware, AuthController.changePassword);

export default router;
