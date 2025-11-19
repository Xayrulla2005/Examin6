import type { Request, Response } from "express";
import { Product } from "../models/product.model.js";

class ProductController {

  async create(req: Request, res: Response) {
    try {
      const product = await Product.create(req.body);
      res.status(201).json(product);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAll(req: Request, res: Response) {
    const products = await Product.findAll();
    res.json(products);
  }

  async getOne(req: Request, res: Response) {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  }

  async update(req: Request, res: Response) {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    await product.update(req.body);
    res.json(product);
  }

  async delete(req: Request, res: Response) {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    await product.destroy();
    res.json({ message: "Product deleted" });
  }

  async bestSelling(req: Request, res: Response) {
    const products = await Product.findAll({
      order: [["soldCount", "DESC"]],
      limit: 5
    });
    res.json(products);
  }
}

export default new ProductController();
