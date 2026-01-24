import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { nanoid } from "nanoid";
import { getPool } from "../config/db";
import { env } from "../config/env";
import { User, UserRole, CreateUserInput } from "../models/user.model";
import { SessionService } from "./session.service";
import { sendPasswordResetEmail } from "../utils/mailer";
import mysql from "mysql2/promise";

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: {
    id: number;
    firstName: string;
    lastName: string;
    userName: string;
    email: string;
    role: UserRole;
  };
  token: string;
}

export class AuthService {
  /**
   * Sign up a new user
   */
  static async signup(input: CreateUserInput): Promise<User> {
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
    const [users] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT * FROM users WHERE id = ?`,
      [insertResult.insertId]
    );

    return this.mapRowToUser(users[0]);
  }

  /**
   * Login user
   */
  static async login(input: LoginInput): Promise<LoginResponse> {
    const pool = getPool();

    // Find user by email
    const [users] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT * FROM users WHERE email = ?`,
      [input.email]
    );

    if (users.length === 0) {
      throw new Error("Invalid email or password");
    }

    const user = this.mapRowToUser(users[0]);

    // Verify password
    const isPasswordValid = await bcrypt.compare(input.password, user.password);
    if (!isPasswordValid) {
      throw new Error("Invalid email or password");
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN }
    );

    // Create session
    await SessionService.createSession({
      userId: user.id,
      token,
    });

    return {
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        userName: user.userName,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }

  /**
   * Logout user
   */
  static async logout(token: string): Promise<void> {
    await SessionService.logoutSession(token);
  }

  /**
   * Request password reset
   */
  static async forgotPassword(email: string): Promise<void> {
    const pool = getPool();

    // Find user by email
    const [users] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT * FROM users WHERE email = ?`,
      [email]
    );

    if (users.length === 0) {
      // Don't reveal if email exists for security
      return;
    }

    const user = this.mapRowToUser(users[0]);

    // Generate reset token
    const resetToken = nanoid(32);
    const resetTokenExpiry = new Date();
    resetTokenExpiry.setHours(resetTokenExpiry.getHours() + 1); // 1 hour expiry

    // Update user with reset token
    await pool.execute(
      `UPDATE users 
       SET reset_token = ?, reset_token_expiry = ?, updated_at = NOW()
       WHERE id = ?`,
      [resetToken, resetTokenExpiry, user.id]
    );

    // Send email
    await sendPasswordResetEmail(email, resetToken);
  }

  /**
   * Reset password with token
   */
  static async resetPassword(
    token: string,
    newPassword: string
  ): Promise<void> {
    const pool = getPool();

    // Find user by reset token
    const [users] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT * FROM users 
       WHERE reset_token = ? 
       AND reset_token_expiry > NOW()`,
      [token]
    );

    if (users.length === 0) {
      throw new Error("Invalid or expired reset token");
    }

    const user = this.mapRowToUser(users[0]);

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear reset token
    await pool.execute(
      `UPDATE users 
       SET password = ?, reset_token = NULL, reset_token_expiry = NULL, updated_at = NOW()
       WHERE id = ?`,
      [hashedPassword, user.id]
    );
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
}
