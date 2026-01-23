import { Response, NextFunction } from "express";
import { UserRole } from "../models/user.model";
import { AuthRequest } from "./auth.middleware";
import { sendError } from "../utils/response";

export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, "Authentication required", 401);
      return;
    }

    if (!allowedRoles.includes(req.user.role as UserRole)) {
      sendError(
        res,
        "Insufficient permissions. Admin access required.",
        403
      );
      return;
    }

    next();
  };
};

export const requireAdmin = requireRole(UserRole.ADMIN);
