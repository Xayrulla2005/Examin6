import type { Request, Response, NextFunction } from "express";
import { Cart, CartItem, Like, Order, OrderItem } from "../models/order.model.js";
import { ApiError } from "../utils/error.js";

import { User } from "../models/user.model.js";

interface AuthenticatedRequest extends Request {
  user?: User;
  params: {
    [key: string]: string;
    userId?: string;
    orderId?: string;
  };
}

class AdminController {

  async getCart(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const userId = Number(req.params.userId);
    if (isNaN(userId)) throw ApiError.badRequest("Noto‘g‘ri userId");

    const cart = await Cart.findOne({ where: { userId }, include: [{ model: CartItem, as: "cartItems" }] });
    res.json(cart);
  }

  async getLikes(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const userId = Number(req.params.userId);
    if (isNaN(userId)) throw ApiError.badRequest("Noto‘g‘ri userId");

    const likes = await Like.findAll({ where: { userId } });
    res.json(likes);
  }

  async getAllOrders(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const orders = await Order.findAll({
        include: [
          { model: OrderItem, as: 'orderItems' },
          { model: Cart, include: [{ model: CartItem, as: 'cartItems' }] }
        ],
        order: [['createdAt', 'DESC']]
      });
      res.json(orders);
    } catch (error) {
      next(error);
    }
  }

  async updateOrderStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const orderId = Number(req.params.orderId);
    const { status } = req.body;
    if (!status) throw ApiError.badRequest("Status kerak");

    const order = await Order.findByPk(orderId);
    if (!order) throw ApiError.notFound("Buyurtma topilmadi");

    order.status = status;
    await order.save();
    res.json({ message: "Status yangilandi", order });
  }
}

export default new AdminController();
