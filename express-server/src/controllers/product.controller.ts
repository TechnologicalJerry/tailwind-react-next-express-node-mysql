import { Response } from "express";
import { z } from "zod";
import { ProductService } from "../services/product.service";
import { sendSuccess, sendError } from "../utils/response";
import { asyncHandler } from "../middlewares/error.middleware";
import { AuthRequest } from "../middlewares/auth.middleware";

// Validation schemas
const createProductSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  price: z.number().positive("Price must be positive"),
  stock: z.number().int().min(0, "Stock must be non-negative"),
  category: z.string().min(1, "Category is required"),
});

const updateProductSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  price: z.number().positive().optional(),
  stock: z.number().int().min(0).optional(),
  category: z.string().min(1).optional(),
});

export class ProductController {
  /**
   * Get all products
   */
  static getAllProducts = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const products = await ProductService.getAllProducts();
      sendSuccess(res, products, "Products retrieved successfully");
    }
  );

  /**
   * Get product by ID
   */
  static getProductById = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        sendError(res, "Invalid product ID", 400);
        return;
      }

      const product = await ProductService.getProductById(id);
      if (!product) {
        sendError(res, "Product not found", 404);
        return;
      }

      sendSuccess(res, product, "Product retrieved successfully");
    }
  );

  /**
   * Create product (Admin only)
   */
  static createProduct = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      if (!req.user) {
        sendError(res, "Authentication required", 401);
        return;
      }

      // Validate request body
      const validatedData = createProductSchema.parse(req.body);

      // Create product
      const product = await ProductService.createProduct({
        ...validatedData,
        createdBy: req.user.userId,
      });

      sendSuccess(res, product, "Product created successfully", 201);
    }
  );

  /**
   * Update product (Admin only)
   */
  static updateProduct = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        sendError(res, "Invalid product ID", 400);
        return;
      }

      // Validate request body
      const validatedData = updateProductSchema.parse(req.body);

      // Update product
      const product = await ProductService.updateProduct(id, validatedData);

      sendSuccess(res, product, "Product updated successfully");
    }
  );

  /**
   * Delete product (Admin only)
   */
  static deleteProduct = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        sendError(res, "Invalid product ID", 400);
        return;
      }

      // Delete product
      await ProductService.deleteProduct(id);

      sendSuccess(res, null, "Product deleted successfully");
    }
  );
}
