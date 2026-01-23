import { Request, Response } from "express";
import { z } from "zod";
import { AuthService } from "../services/auth.service";
import { sendSuccess, sendError } from "../utils/response";
import { asyncHandler } from "../middlewares/error.middleware";
import { AuthRequest } from "../middlewares/auth.middleware";
import { Gender } from "../models/user.model";

// Validation schemas
const signupSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  userName: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  dob: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

export class AuthController {
  /**
   * Sign up a new user
   */
  static signup = asyncHandler(async (req: Request, res: Response) => {
    // Validate request body
    const validatedData = signupSchema.parse(req.body);

    // Create user
    const user = await AuthService.signup({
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
    });

    // Return user without password
    const { password, resetToken, resetTokenExpiry, ...userResponse } = user;

    sendSuccess(res, userResponse, "User created successfully", 201);
  });

  /**
   * Login user
   */
  static login = asyncHandler(async (req: Request, res: Response) => {
    // Validate request body
    const validatedData = loginSchema.parse(req.body);

    // Login user
    const result = await AuthService.login(validatedData);

    sendSuccess(res, result, "Login successful");
  });

  /**
   * Logout user
   */
  static logout = asyncHandler(async (req: AuthRequest, res: Response) => {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      sendError(res, "No token provided", 401);
      return;
    }

    const token = authHeader.substring(7);

    // Logout user
    await AuthService.logout(token);

    sendSuccess(res, null, "Logout successful");
  });

  /**
   * Request password reset
   */
  static forgotPassword = asyncHandler(
    async (req: Request, res: Response) => {
      // Validate request body
      const validatedData = forgotPasswordSchema.parse(req.body);

      // Send password reset email
      await AuthService.forgotPassword(validatedData.email);

      // Always return success (don't reveal if email exists)
      sendSuccess(
        res,
        null,
        "If the email exists, a password reset link has been sent"
      );
    }
  );

  /**
   * Reset password with token
   */
  static resetPassword = asyncHandler(async (req: Request, res: Response) => {
    // Validate request body
    const validatedData = resetPasswordSchema.parse(req.body);

    // Reset password
    await AuthService.resetPassword(
      validatedData.token,
      validatedData.newPassword
    );

    sendSuccess(res, null, "Password reset successful");
  });
}
