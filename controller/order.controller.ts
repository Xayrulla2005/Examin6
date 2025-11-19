import type { NextFunction, Request, Response } from "express";
import { sequelize } from "../config/db.js";
import { Cart, CartItem, Like, Order, OrderItem } from "../models/order.model.js";
import { ApiError } from "../utils/error.js";

class OrderController {

  // SAVATGA MAHSULOT QO'SHISH
  async addToCart(req: Request, res: Response, next: NextFunction) {
    const transaction = await sequelize.transaction();
    
    try {
      const { productId: productIdStr, quantity = 1 } = req.body;
      const { userId: userIdParam } = req.params;

      if (!userIdParam || !productIdStr) {
        throw ApiError.badRequest("Foydalanuvchi ID va mahsulot ID kiritilishi shart");
      }

      const userId = Number(userIdParam);
      const productId = Number(productIdStr);

      if (isNaN(userId) || isNaN(productId)) {
        throw ApiError.badRequest("Foydalanuvchi ID va mahsulot ID raqam bo'lishi kerak");
      }

      let cart = await Cart.findOne({ 
        where: { userId },
        transaction
      });

      if (!cart) {
        cart = await Cart.create({ userId }, { transaction });
      }

      let cartItem = await CartItem.findOne({
        where: { 
          cartId: cart.id,
          productId
        },
        transaction
      });

      if (cartItem) {
        cartItem.quantity += quantity;
        await cartItem.save({ transaction });
      } else {
        cartItem = await CartItem.create({
          cartId: cart.id,
          productId,
          quantity
        }, { transaction });
      }

      await transaction.commit();

     
      const updatedCart = await Cart.findOne({
        where: { id: cart.id },
        include: [{ model: CartItem, as: 'items' }]
      });

      res.status(200).json({
        success: true,
        message: "Mahsulot muvaffaqiyatli savatga qo'shildi",
        data: updatedCart
      });
      
    } catch (error) {
      await transaction.rollback();
      next(error);
    }
  }

  // SAVATNI OLISH
  async getCart(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      
      if (!userId) {
        throw ApiError.badRequest("Foydalanuvchi ID kiritilishi shart");
      }

      const cart = await Cart.findOne({ 
        where: { userId },
        include: [{
          model: CartItem,
          as: 'items'
        }]
      });

      if (!cart) {
        return res.status(200).json({ success: true, data: { items: [] } });
      }

      res.status(200).json({ 
        success: true, 
        data: cart 
      });
      
    } catch (error) {
      next(error);
    }
  }

  // LIKE LARNI OLISH
  async getLikes(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      
      if (!userId) {
        throw ApiError.badRequest("Foydalanuvchi ID kiritilishi shart");
      }

      const likes = await Like.findAll({ 
        where: { userId },
        attributes: ['productId']
      });

      res.status(200).json({ 
        success: true, 
        data: likes 
      });
      
    } catch (error) {
      next(error);
    }
  }

  // BUYURTMA HOLATINI YANGILASH
  async updateOrderStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { orderId } = req.params;
      const { status } = req.body;
      
      if (!orderId || !status) {
        throw ApiError.badRequest("Buyurtma ID va yangi holat kiritilishi shart");
      }

      const order = await Order.findByPk(orderId);
      
      if (!order) {
        throw ApiError.notFound("Bunday buyurtma topilmadi");
      }

      order.status = status;
      await order.save();

      res.status(200).json({ 
        success: true, 
        message: "Buyurtma holati yangilandi",
        data: order
      });
      
    } catch (error) {
      next(error);
    }
  }

  // LIKE QILISH
  async like(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, productId } = req.body;
      
      if (!userId || !productId) {
        throw ApiError.badRequest("Foydalanuvchi ID va mahsulot ID kiritilishi shart");
      }

      const transaction = await sequelize.transaction();
      
      try {
        const exist = await Like.findOne({ 
          where: { userId, productId },
          transaction
        });
        
        if (exist) {
          throw ApiError.conflict("Bu mahsulot allaqachon yoqtirilgan");
        }

        const like = await Like.create({ userId, productId }, { transaction });
        await transaction.commit();
        
        res.status(201).json({
          success: true,
          message: "Mahsulot yoqtirildi",
          data: like
        });
        
      } catch (error) {
        await transaction.rollback();
        throw error;
      }
    } catch (error) {
      next(error);
    }
  }

 
  // BUYURTMA YARATISH
  async createOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        throw ApiError.badRequest("Foydalanuvchi ID kiritilishi shart");
      }

      const transaction = await sequelize.transaction();
      
      try {
        const cart = await Cart.findOne({
          where: { userId },
          include: [{ 
            model: CartItem, 
            as: 'cartItems',
            attributes: ['id', 'productId', 'quantity']
          }],
          transaction
        });

        if (!cart) {
          throw ApiError.notFound('Savat topilmadi');
        }

        if (!cart.cartItems || cart.cartItems.length === 0) {
          throw ApiError.badRequest("Savat bo'sh, buyurtma berish uchun mahsulot qo'shing");
        }

        const order = await Order.create({ 
          userId, 
          status: 'pending' 
        }, { transaction });

        await OrderItem.bulkCreate(
          cart.cartItems.map(item => ({
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity
          })),
          { transaction }
        );

        await CartItem.destroy({ 
          where: { cartId: cart.id }, 
          transaction 
        });

        await transaction.commit();
        
        res.status(201).json({
          success: true,
          message: "Buyurtma muvaffaqiyatli yaratildi",
          data: {
            orderId: order.id,
            status: order.status,
            totalItems: cart.cartItems.length
          }
        });
        
      } catch (error) {
        await transaction.rollback();
        throw error;
      }
    } catch (error) {
      next(error);
    }
  }

  // BUYURTMALAR RO‘YXATI
  async getOrders(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = Number(req.params.userId);
      
      if (isNaN(userId) || userId <= 0) {
        throw ApiError.badRequest("Noto'g'ri foydalanuvchi ID formati");
      }

      const orders = await Order.findAll({
        where: { userId },
        include: [{ 
          model: OrderItem, 
          as: 'orderItems',
          attributes: ['id', 'productId', 'quantity', 'createdAt']
        }],
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'status', 'createdAt']
      });

      if (!orders || orders.length === 0) {
        return res.status(200).json({
          success: true,
          message: "Hozircha buyurtmalar mavjud emas",
          data: []
        });
      }

      res.status(200).json({
        success: true,
        count: orders.length,
        data: orders
      });
      
    } catch (error) {
      next(error);
    }
  }
}

export default new OrderController();
