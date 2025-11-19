import jwt from "jsonwebtoken";

export const generateToken = (data: object) => {
  return jwt.sign(data, String(process.env.JWT_SECRET), {
    expiresIn: "7d",
  });
};
