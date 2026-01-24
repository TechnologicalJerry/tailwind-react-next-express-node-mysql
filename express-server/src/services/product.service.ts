import mysql from "mysql2/promise";
import { getPool } from "../config/db";
import {
  Product,
  CreateProductInput,
  UpdateProductInput,
  ProductResponse,
} from "../models/product.model";

export class ProductService {
  /**
   * Get all products
   */
  static async getAllProducts(): Promise<ProductResponse[]> {
    const pool = getPool();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT 
        p.id, p.name, p.description, p.price, p.stock, p.category, 
        p.created_by, p.created_at, p.updated_at,
        u.id as creator_id, u.first_name as creator_first_name, 
        u.last_name as creator_last_name, u.user_name as creator_user_name, 
        u.email as creator_email
       FROM products p
       LEFT JOIN users u ON p.created_by = u.id
       ORDER BY p.created_at DESC`
    );

    return rows.map((row) => this.mapRowToProductResponse(row));
  }

  /**
   * Get product by ID
   */
  static async getProductById(id: number): Promise<ProductResponse | null> {
    const pool = getPool();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT 
        p.id, p.name, p.description, p.price, p.stock, p.category, 
        p.created_by, p.created_at, p.updated_at,
        u.id as creator_id, u.first_name as creator_first_name, 
        u.last_name as creator_last_name, u.user_name as creator_user_name, 
        u.email as creator_email
       FROM products p
       LEFT JOIN users u ON p.created_by = u.id
       WHERE p.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return null;
    }

    return this.mapRowToProductResponse(rows[0]);
  }

  /**
   * Create product (Admin only)
   */
  static async createProduct(
    input: CreateProductInput
  ): Promise<ProductResponse> {
    const pool = getPool();

    // Verify creator exists
    const [users] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT id FROM users WHERE id = ?`,
      [input.createdBy]
    );

    if (users.length === 0) {
      throw new Error("Creator user not found");
    }

    // Insert product
    const [result] = await pool.execute(
      `INSERT INTO products (name, description, price, stock, category, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        input.name,
        input.description || null,
        input.price,
        input.stock,
        input.category,
        input.createdBy,
      ]
    );

    const insertResult = result as mysql.ResultSetHeader;
    const product = await this.getProductById(insertResult.insertId);

    if (!product) {
      throw new Error("Failed to create product");
    }

    return product;
  }

  /**
   * Update product (Admin only)
   */
  static async updateProduct(
    id: number,
    input: UpdateProductInput
  ): Promise<ProductResponse> {
    const pool = getPool();

    // Build dynamic update query
    const updates: string[] = [];
    const values: any[] = [];

    if (input.name !== undefined) {
      updates.push("name = ?");
      values.push(input.name);
    }
    if (input.description !== undefined) {
      updates.push("description = ?");
      values.push(input.description);
    }
    if (input.price !== undefined) {
      updates.push("price = ?");
      values.push(input.price);
    }
    if (input.stock !== undefined) {
      updates.push("stock = ?");
      values.push(input.stock);
    }
    if (input.category !== undefined) {
      updates.push("category = ?");
      values.push(input.category);
    }

    if (updates.length === 0) {
      const product = await this.getProductById(id);
      if (!product) {
        throw new Error("Product not found");
      }
      return product;
    }

    updates.push("updated_at = NOW()");
    values.push(id);

    await pool.execute(
      `UPDATE products SET ${updates.join(", ")} WHERE id = ?`,
      values
    );

    const product = await this.getProductById(id);
    if (!product) {
      throw new Error("Product not found");
    }

    return product;
  }

  /**
   * Delete product (Admin only)
   */
  static async deleteProduct(id: number): Promise<void> {
    const pool = getPool();
    const [result] = await pool.execute(
      `DELETE FROM products WHERE id = ?`,
      [id]
    );

    const deleteResult = result as mysql.ResultSetHeader;
    if (deleteResult.affectedRows === 0) {
      throw new Error("Product not found");
    }
  }

  /**
   * Map database row to ProductResponse
   */
  private static mapRowToProductResponse(
    row: mysql.RowDataPacket
  ): ProductResponse {
    const product: ProductResponse = {
      id: row.id,
      name: row.name,
      description: row.description || undefined,
      price: parseFloat(row.price),
      stock: row.stock,
      category: row.category,
      createdBy: row.created_by,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };

    // Add creator info if available
    if (row.creator_id) {
      product.creator = {
        id: row.creator_id,
        firstName: row.creator_first_name,
        lastName: row.creator_last_name,
        userName: row.creator_user_name,
        email: row.creator_email,
      };
    }

    return product;
  }
}
