import mysql from "mysql2/promise";
import { getPool } from "../config/db";
import { CreateSessionInput, Session } from "../models/session.model";

export class SessionService {
  /**
   * Create a new session on login
   */
  static async createSession(input: CreateSessionInput): Promise<Session> {
    const pool = getPool();
    const [result] = await pool.execute(
      `INSERT INTO sessions (user_id, token, status, login_at, created_at, updated_at)
       VALUES (?, ?, true, NOW(), NOW(), NOW())`,
      [input.userId, input.token]
    );

    const insertResult = result as mysql.ResultSetHeader;
    const [sessions] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT * FROM sessions WHERE id = ?`,
      [insertResult.insertId]
    );

    return this.mapRowToSession(sessions[0]);
  }

  /**
   * Update session status to false on logout
   */
  static async logoutSession(token: string): Promise<void> {
    const pool = getPool();
    await pool.execute(
      `UPDATE sessions 
       SET status = false, logout_at = NOW(), updated_at = NOW()
       WHERE token = ? AND status = true`,
      [token]
    );
  }

  /**
   * Find active session by token
   */
  static async findActiveSessionByToken(token: string): Promise<Session | null> {
    const pool = getPool();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT * FROM sessions 
       WHERE token = ? AND status = true`,
      [token]
    );

    if (rows.length === 0) {
      return null;
    }

    return this.mapRowToSession(rows[0]);
  }

  /**
   * Find session by token (any status)
   */
  static async findSessionByToken(token: string): Promise<Session | null> {
    const pool = getPool();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      `SELECT * FROM sessions WHERE token = ?`,
      [token]
    );

    if (rows.length === 0) {
      return null;
    }

    return this.mapRowToSession(rows[0]);
  }

  /**
   * Map database row to Session model
   */
  private static mapRowToSession(row: mysql.RowDataPacket): Session {
    return {
      id: row.id,
      userId: row.user_id,
      token: row.token,
      status: Boolean(row.status),
      loginAt: row.login_at,
      logoutAt: row.logout_at || null,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
