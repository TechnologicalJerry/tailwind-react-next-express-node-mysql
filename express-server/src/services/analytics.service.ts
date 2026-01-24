import mysql from "mysql2/promise";
import { getPool } from "../config/db";

export interface DashboardAnalytics {
  totalProducts: number;
  totalStockValue: number;
  averagePrice: number;
  minPrice: number;
  maxPrice: number;
  productsByCategory: Array<{
    category: string;
    count: number;
  }>;
  recentProducts: Array<{
    id: number;
    name: string;
    price: number;
    category: string;
    createdAt: Date;
    creator: {
      id: number;
      firstName: string;
      lastName: string;
      userName: string;
      email: string;
    };
  }>;
}

export interface PriceDistribution {
  budget: number;
  midRange: number;
  premium: number;
}

export class AnalyticsService {
  /**
   * Get dashboard analytics
   */
  static async getDashboardAnalytics(): Promise<DashboardAnalytics> {
    const pool = getPool();

    // Execute all queries in parallel for better performance
    const [
      totalProductsResult,
      stockValueResult,
      priceStatsResult,
      categoryGroupResult,
      recentProductsResult,
    ] = await Promise.all([
      // Total product count
      pool.execute<mysql.RowDataPacket[]>(
        `SELECT COUNT(*) as count FROM products`
      ),
      // Total stock value
      pool.execute<mysql.RowDataPacket[]>(
        `SELECT SUM(price * stock) as total FROM products`
      ),
      // Price statistics
      pool.execute<mysql.RowDataPacket[]>(
        `SELECT 
          AVG(price) as avg_price,
          MIN(price) as min_price,
          MAX(price) as max_price
         FROM products`
      ),
      // Products by category
      pool.execute<mysql.RowDataPacket[]>(
        `SELECT category, COUNT(*) as count
         FROM products
         GROUP BY category
         ORDER BY count DESC`
      ),
      // Recent products with creator details
      pool.execute<mysql.RowDataPacket[]>(
        `SELECT 
          p.id, p.name, p.price, p.category, p.created_at,
          u.id as creator_id, u.first_name, u.last_name, u.user_name, u.email
         FROM products p
         LEFT JOIN users u ON p.created_by = u.id
         ORDER BY p.created_at DESC
         LIMIT 10`
      ),
    ]);

    const totalProducts = totalProductsResult[0][0]?.count || 0;
    const totalStockValue = parseFloat(stockValueResult[0][0]?.total || "0");
    const priceStats = priceStatsResult[0][0];
    const categoryGroups = categoryGroupResult[0];
    const recentProducts = recentProductsResult[0];

    return {
      totalProducts,
      totalStockValue,
      averagePrice: parseFloat(priceStats?.avg_price || "0"),
      minPrice: parseFloat(priceStats?.min_price || "0"),
      maxPrice: parseFloat(priceStats?.max_price || "0"),
      productsByCategory: categoryGroups.map((row: mysql.RowDataPacket) => ({
        category: row.category,
        count: row.count,
      })),
      recentProducts: recentProducts.map((row: mysql.RowDataPacket) => ({
        id: row.id,
        name: row.name,
        price: parseFloat(row.price),
        category: row.category,
        createdAt: row.created_at,
        creator: {
          id: row.creator_id,
          firstName: row.first_name,
          lastName: row.last_name,
          userName: row.user_name,
          email: row.email,
        },
      })),
    };
  }

  /**
   * Get price distribution
   * Buckets: Budget (< 100), Mid-range (100-500), Premium (> 500)
   */
  static async getPriceDistribution(): Promise<PriceDistribution> {
    const pool = getPool();

    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT 
        SUM(CASE WHEN price < 100 THEN 1 ELSE 0 END) as budget,
        SUM(CASE WHEN price >= 100 AND price <= 500 THEN 1 ELSE 0 END) as mid_range,
        SUM(CASE WHEN price > 500 THEN 1 ELSE 0 END) as premium
       FROM products`
    );

    const result = rows[0];
    return {
      budget: result.budget || 0,
      midRange: result.mid_range || 0,
      premium: result.premium || 0,
    };
  }
}
