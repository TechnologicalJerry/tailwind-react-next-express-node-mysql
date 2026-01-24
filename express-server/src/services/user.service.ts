import mysql from "mysql2/promise";
import bcrypt from "bcrypt";
import { getPool } from "../config/db";
import { User, UserRole, CreateUserInput, UpdateUserInput, UserResponse } from "../models/user.model";

export class UserService {
  /**
   * Get all users (Admin only)
   */
  static async getAllUsers(): Promise<UserResponse[]> {
    const pool = getPool();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT id, first_name, last_name, user_name, email, phone, gender, dob, role, created_at, updated_at
       FROM users
       ORDER BY created_at DESC`
    );

    return rows.map((row) => this.mapRowToUserResponse(row));
  }

  /**
   * Get user by ID
   */
  static async getUserById(id: number): Promise<UserResponse | null> {
    const pool = getPool();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT id, first_name, last_name, user_name, email, phone, gender, dob, role, created_at, updated_at
       FROM users
       WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return null;
    }

    return this.mapRowToUserResponse(rows[0]);
  }

  /**
   * Get user by email
   */
  static async getUserByEmail(email: string): Promise<User | null> {
    const pool = getPool();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT * FROM users WHERE email = ?`,
      [email]
    );

    if (rows.length === 0) {
      return null;
    }

    return this.mapRowToUser(rows[0]);
  }

  /**
   * Create user (Admin only)
   */
  static async createUser(input: CreateUserInput): Promise<UserResponse> {
    const pool = getPool();

    // Check if email already exists
    const [existingEmail] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT id FROM users WHERE email = ?`,
      [input.email]
    );

    if (existingEmail.length > 0) {
      throw new Error("Email already exists");
    }

    // Check if username already exists
    const [existingUsername] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT id FROM users WHERE user_name = ?`,
      [input.userName]
    );

    if (existingUsername.length > 0) {
      throw new Error("Username already exists");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(input.password, 10);

    // Insert user
    const [result] = await pool.execute(
      `INSERT INTO users (
        first_name, last_name, user_name, email, password, 
        phone, gender, dob, role, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        input.firstName,
        input.lastName,
        input.userName,
        input.email,
        hashedPassword,
        input.phone || null,
        input.gender || null,
        input.dob || null,
        input.role || UserRole.USER,
      ]
    );

    const insertResult = result as mysql.ResultSetHeader;
    const user = await this.getUserById(insertResult.insertId);
    
    if (!user) {
      throw new Error("Failed to create user");
    }

    return user;
  }

  /**
   * Update user
   */
  static async updateUser(
    id: number,
    input: UpdateUserInput
  ): Promise<UserResponse> {
    const pool = getPool();

    // Build dynamic update query
    const updates: string[] = [];
    const values: any[] = [];

    if (input.firstName !== undefined) {
      updates.push("first_name = ?");
      values.push(input.firstName);
    }
    if (input.lastName !== undefined) {
      updates.push("last_name = ?");
      values.push(input.lastName);
    }
    if (input.userName !== undefined) {
      // Check if username already exists (excluding current user)
      const [existing] = await pool.execute<mysql.RowDataPacket[]>(
        `SELECT id FROM users WHERE user_name = ? AND id != ?`,
        [input.userName, id]
      );
      if (existing.length > 0) {
        throw new Error("Username already exists");
      }
      updates.push("user_name = ?");
      values.push(input.userName);
    }
    if (input.email !== undefined) {
      // Check if email already exists (excluding current user)
      const [existing] = await pool.execute<mysql.RowDataPacket[]>(
        `SELECT id FROM users WHERE email = ? AND id != ?`,
        [input.email, id]
      );
      if (existing.length > 0) {
        throw new Error("Email already exists");
      }
      updates.push("email = ?");
      values.push(input.email);
    }
    if (input.phone !== undefined) {
      updates.push("phone = ?");
      values.push(input.phone);
    }
    if (input.gender !== undefined) {
      updates.push("gender = ?");
      values.push(input.gender);
    }
    if (input.dob !== undefined) {
      updates.push("dob = ?");
      values.push(input.dob);
    }

    if (updates.length === 0) {
      const user = await this.getUserById(id);
      if (!user) {
        throw new Error("User not found");
      }
      return user;
    }

    updates.push("updated_at = NOW()");
    values.push(id);

    await pool.execute(
      `UPDATE users SET ${updates.join(", ")} WHERE id = ?`,
      values
    );

    const user = await this.getUserById(id);
    if (!user) {
      throw new Error("User not found");
    }

    return user;
  }

  /**
   * Delete user (Admin only)
   */
  static async deleteUser(id: number): Promise<void> {
    const pool = getPool();
    const [result] = await pool.execute(
      `DELETE FROM users WHERE id = ?`,
      [id]
    );

    const deleteResult = result as mysql.ResultSetHeader;
    if (deleteResult.affectedRows === 0) {
      throw new Error("User not found");
    }
  }

  /**
   * Map database row to User model
   */
  private static mapRowToUser(row: mysql.RowDataPacket): User {
    return {
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      userName: row.user_name,
      email: row.email,
      password: row.password,
      phone: row.phone || undefined,
      gender: row.gender || undefined,
      dob: row.dob || undefined,
      role: row.role as UserRole,
      resetToken: row.reset_token || null,
      resetTokenExpiry: row.reset_token_expiry || null,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  /**
   * Map database row to UserResponse (without password)
   */
  private static mapRowToUserResponse(row: mysql.RowDataPacket): UserResponse {
    return {
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      userName: row.user_name,
      email: row.email,
      phone: row.phone || undefined,
      gender: row.gender || undefined,
      dob: row.dob || undefined,
      role: row.role as UserRole,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
