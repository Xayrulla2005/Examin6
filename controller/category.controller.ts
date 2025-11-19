import type { Request, Response } from "express";
import { Category } from "../models/category.model.js";

class CategoryController {

  async create(req: Request, res: Response) {
    const category = await Category.create(req.body);
    res.status(201).json(category);
  }

  async getAll(req: Request, res: Response) {
    const categories = await Category.findAll();
    res.json(categories);
  }

  async update(req: Request, res: Response) {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found" });

    await category.update(req.body);
    res.json(category);
  }

  async delete(req: Request, res: Response) {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found" });

    await category.destroy();
    res.json({ message: "Category deleted" });
  }
}

export default new CategoryController();
