import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/db.js";

export class Product extends Model {
  public id!: number;
  public name!: string;
  public price!: number;
  public category!: string;
  public soldCount!: number;
}

Product.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    name: { type: DataTypes.STRING, allowNull: false },
    price: { type: DataTypes.FLOAT, allowNull: false },
    category: { type: DataTypes.STRING, allowNull: false },
    soldCount: { type: DataTypes.INTEGER, defaultValue: 0 }
  },
  { sequelize, modelName: "product" }
);
