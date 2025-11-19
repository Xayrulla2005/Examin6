import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import OrderController from "../controller/order.controller.js";
import AdminController from "../controller/admin.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import { roleMiddleware } from "../middlewares/role.middleware.js";
import { User } from "../models/user.model.js";

interface AuthenticatedRequest extends Request {
  user?: User;
  params: {
    [key: string]: string;
    userId?: string;
    orderId?: string;
  };
}

const router = Router();

// Barcha admin yo'llarini himoya qilish
router.use((req: Request, res: Response, next: NextFunction) => {
  authMiddleware(req as any, res, next);
});

// Admin uchun maxsus yo'llar
router.get(
  "/admin/users/:userId/cart",
  roleMiddleware(['admin']),
  AdminController.getCart.bind(AdminController)
);

router.get(
  "/admin/users/:userId/likes",
  roleMiddleware(['admin']),
  AdminController.getLikes.bind(AdminController)
);

router.get(
  "/admin/orders",
  roleMiddleware(['admin']),
  AdminController.getAllOrders.bind(AdminController)
);

// Oddiy foydalanuvchilar uchun yo'llar
router.get(
  "/cart",
  (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Avtorizatsiya talab qilinadi" });
    }
    req.params.userId = String(req.user.id);
    next();
  },
  OrderController.getCart.bind(OrderController)
);

router.get(
  "/likes",
  (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Avtorizatsiya talab qilinadi" });
    }
    req.params.userId = String(req.user.id);
    next();
  },
  OrderController.getLikes.bind(OrderController)
);

router.get(
  "/orders",
  (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Avtorizatsiya talab qilinadi" });
    }
    req.params.userId = String(req.user.id);
    next();
  },
  OrderController.getOrders.bind(OrderController)
);

// Buyurtma statusini yangilash (faqat admin)
router.patch(
  "/orders/:orderId/status",
  (req: Request, res: Response, next: NextFunction) => {
    roleMiddleware(['admin'])(req as any, res, next);
  },
  AdminController.updateOrderStatus.bind(AdminController)
);

export default router;
