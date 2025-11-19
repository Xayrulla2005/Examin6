import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import nodemailer from "nodemailer";
import type {
  RegisterDTO,
  LoginDTO,
  ForgetPasswordDTO,
  ChangePasswordDTO
} from "../DTO/auth.dto.js";


class AuthController {

  // REGISTER
  async register(req: Request, res: Response) {
    try {
      const { email, password } = req.body as RegisterDTO;

      const existing = await User.findOne({ where: { email } });
      if (existing) return res.status(400).json({ message: "Email already exists" });

      const hashed = await bcrypt.hash(password, 10);

      const user = await User.create({
        email,
        password: hashed,
        role: "user",
      });

      res.status(201).json({ message: "User registered", user });

    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }


  // LOGIN
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body as LoginDTO;

      const user = await User.findOne({ where: { email } });
      if (!user) return res.status(404).json({ message: "User not found" });

      const check = await bcrypt.compare(password, user.password);
      if (!check) return res.status(400).json({ message: "Invalid password" });

      const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET!
      );

      res.json({ message: "Login success", token });

    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }


  // FORGET PASSWORD → Emailga reset token yuboradi
  async forgetPassword(req: Request, res: Response) {
    try {
      const { email } = req.body as ForgetPasswordDTO;

      const user = await User.findOne({ where: { email } });
      if (!user) return res.status(404).json({ message: "User not found" });

      const resetToken = jwt.sign(
        { id: user.id },
        process.env.JWT_SECRET!,
        { expiresIn: "10m" }
      );

      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.SMTP_EMAIL,
          pass: process.env.SMTP_PASSWORD
        }
      });

      const resetLink = `http://localhost:3000/reset-password/${resetToken}`;

      await transporter.sendMail({
        from: process.env.SMTP_EMAIL,
        to: user.email,
        subject: "Reset Password",
        text: `Click the link to reset your password: ${resetLink}`
      });

      res.json({ message: "Reset link sent to email" });

    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }


  // CHANGE PASSWORD (Tizimga kirgan foydalanuvchi o‘zgartiradi)
  async changePassword(req: any, res: Response) {
    try {
      const { oldPassword, newPassword } = req.body;
      const userId = req.user.id; // middleware orqali keladi

      const user = await User.findByPk(userId);
      if (!user) return res.status(404).json({ message: "User not found" });

      const check = await bcrypt.compare(oldPassword, user.password);
      if (!check) return res.status(400).json({ message: "Old password incorrect" });

      const hashed = await bcrypt.hash(newPassword, 10);

      user.password = hashed;
      await user.save();

      res.json({ message: "Password updated" });

    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}

export default new AuthController();
