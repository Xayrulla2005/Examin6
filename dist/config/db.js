import { Sequelize } from "sequelize";
import dotenv from "dotenv";
dotenv.config();
export const sequelize = new Sequelize({
    dialect: "postgres",
    host: String(process.env.DB_HOST),
    port: Number(process.env.DB_PORT) || 5432,
    username: String(process.env.DB_USER),
    password: String(process.env.DB_PASSWORD),
    database: String(process.env.DB_DATABASE),
    logging: false,
});
// DB ga ulanish
export async function connectDB() {
    try {
        await sequelize.authenticate();
        console.log("DB connected");
    }
    catch (error) {
        console.error("DB error:", error);
        process.exit(1);
    }
}
//# sourceMappingURL=db.js.map