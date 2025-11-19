import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

export const sequelize = new Sequelize({
  dialect: "postgres",
  host: String(process.env.DB_HOST as string),
  port: Number(process.env.DB_PORT as string) || 5432,
  username: String(process.env.DB_USER as string),
  password: String(process.env.DB_PASSWORD as string),
  database: String(process.env.DB_DATABASE as string),
  logging: false,
});

// DB ga ulanish
export async function connectDB() {
  try {
    await sequelize.authenticate();
    console.log("DB connected");
  } catch (error) {
    console.error("DB error:", error);
    process.exit(1);
  }
}
