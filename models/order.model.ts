import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/db.js";

// ----------------------
// Interfaces
// ----------------------
interface ICartItemAttributes {
  id?: number;
  cartId: number;
  productId: number;
  quantity: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ICartAttributes {
  id?: number;
  userId: number;
  cartItems?: CartItem[];
  createdAt?: Date;
  updatedAt?: Date;
}

interface IOrderItemAttributes {
  id?: number;
  orderId: number;
  productId: number;
  quantity: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface IOrderAttributes {
  id?: number;
  userId: number;
  status?: string;
  orderItems?: OrderItem[];
  createdAt?: Date;
  updatedAt?: Date;
}

// ----------------------
// Models
// ----------------------
class Cart extends Model<ICartAttributes> implements ICartAttributes {
  public id!: number;
  public userId!: number;
  public cartItems?: CartItem[];
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

class CartItem extends Model<ICartItemAttributes> implements ICartItemAttributes {
  public id!: number;
  public cartId!: number;
  public productId!: number;
  public quantity!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

class Order extends Model<IOrderAttributes> implements IOrderAttributes {
  public id!: number;
  public userId!: number;
  public status!: string;
  public orderItems?: OrderItem[];
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

class OrderItem extends Model<IOrderItemAttributes> implements IOrderItemAttributes {
  public id!: number;
  public orderId!: number;
  public productId!: number;
  public quantity!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

class Like extends Model {
  public id!: number;
  public userId!: number;
  public productId!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

// ----------------------
// Init Models
// ----------------------
Cart.init({
  userId: { type: DataTypes.INTEGER, allowNull: false },
}, {
  sequelize,
  modelName: "Cart",
  tableName: "carts",
  timestamps: true
});

CartItem.init({
  cartId: { type: DataTypes.INTEGER, allowNull: false },
  productId: { type: DataTypes.INTEGER, allowNull: false },
  quantity: { type: DataTypes.INTEGER, defaultValue: 1 }
}, {
  sequelize,
  modelName: "CartItem",
  tableName: "cart_items",
  timestamps: true
});

Order.init({
  userId: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.STRING, defaultValue: "pending" }
}, {
  sequelize,
  modelName: "Order",
  tableName: "orders",
  timestamps: true
});

OrderItem.init({
  orderId: { type: DataTypes.INTEGER, allowNull: false },
  productId: { type: DataTypes.INTEGER, allowNull: false },
  quantity: { type: DataTypes.INTEGER, defaultValue: 1 }
}, {
  sequelize,
  modelName: "OrderItem",
  tableName: "order_items",
  timestamps: true
});

Like.init({
  userId: { type: DataTypes.INTEGER, allowNull: false },
  productId: { type: DataTypes.INTEGER, allowNull: false },
}, {
  sequelize,
  modelName: "Like",
  tableName: "likes",
  timestamps: true,
  indexes: [
    { unique: true, fields: ["userId", "productId"] } // unique constraint
  ]
});

// ----------------------
// Associations
// ----------------------
Cart.hasMany(CartItem, { foreignKey: "cartId", as: "cartItems" });
CartItem.belongsTo(Cart, { foreignKey: "cartId", as: "cart" });

Order.hasMany(OrderItem, { foreignKey: "orderId", as: "orderItems" });
OrderItem.belongsTo(Order, { foreignKey: "orderId", as: "order" });

// ----------------------
// Exports
// ----------------------
export { Cart, CartItem, Order, OrderItem, Like };
