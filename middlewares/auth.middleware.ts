import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

export default function authMiddleware(req: any, res: Response, next: NextFunction) {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) return res.status(401).json({ message: "Token required" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET!);

    req.user = decoded;

    next();

  } catch (error: any) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}
