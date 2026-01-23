import { Response } from "express";
import { z } from "zod";
import { UserService } from "../services/user.service";
import { sendSuccess, sendError } from "../utils/response";
import { asyncHandler } from "../middlewares/error.middleware";
import { AuthRequest } from "../middlewares/auth.middleware";
import { Gender, UserRole } from "../models/user.model";

// Validation schemas
const createUserSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  userName: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  dob: z.string().optional(),
  role: z.enum(["USER", "ADMIN"]).optional(),
});

const updateUserSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  userName: z.string().min(3).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  dob: z.string().optional(),
});

export class UserController {
  /**
   * Get all users (Admin only)
   */
  static getAllUsers = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const users = await UserService.getAllUsers();
      sendSuccess(res, users, "Users retrieved successfully");
    }
  );

  /**
   * Get user by ID
   */
  static getUserById = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        sendError(res, "Invalid user ID", 400);
        return;
      }

      // Users can only view their own profile unless they're admin
      if (req.user?.role !== "ADMIN" && req.user?.userId !== id) {
        sendError(res, "Access denied", 403);
        return;
      }

      const user = await UserService.getUserById(id);
      if (!user) {
        sendError(res, "User not found", 404);
        return;
      }

      sendSuccess(res, user, "User retrieved successfully");
    }
  );

  /**
   * Create user (Admin only)
   */
  static createUser = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      // Validate request body
      const validatedData = createUserSchema.parse(req.body);

      // Create user
      const user = await UserService.createUser({
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        userName: validatedData.userName,
        email: validatedData.email,
        password: validatedData.password,
        phone: validatedData.phone,
        gender: validatedData.gender
          ? (Gender[validatedData.gender.toUpperCase() as keyof typeof Gender] as Gender)
          : undefined,
        dob: validatedData.dob,
        role: validatedData.role
          ? (UserRole[validatedData.role as keyof typeof UserRole] as UserRole)
          : undefined,
      });

      sendSuccess(res, user, "User created successfully", 201);
    }
  );

  /**
   * Update user
   */
  static updateUser = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        sendError(res, "Invalid user ID", 400);
        return;
      }

      // Users can only update their own profile unless they're admin
      if (req.user?.role !== "ADMIN" && req.user?.userId !== id) {
        sendError(res, "Access denied", 403);
        return;
      }

      // Validate request body
      const validatedData = updateUserSchema.parse(req.body);

      // Update user
      const user = await UserService.updateUser(id, {
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        userName: validatedData.userName,
        email: validatedData.email,
        phone: validatedData.phone,
        gender: validatedData.gender
          ? (Gender[validatedData.gender.toUpperCase() as keyof typeof Gender] as Gender)
          : undefined,
        dob: validatedData.dob,
      });

      sendSuccess(res, user, "User updated successfully");
    }
  );

  /**
   * Delete user (Admin only)
   */
  static deleteUser = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        sendError(res, "Invalid user ID", 400);
        return;
      }

      // Prevent self-deletion
      if (req.user?.userId === id) {
        sendError(res, "Cannot delete your own account", 400);
        return;
      }

      // Delete user
      await UserService.deleteUser(id);

      sendSuccess(res, null, "User deleted successfully");
    }
  );
}
