import { Response } from "express";
import { AnalyticsService } from "../services/analytics.service";
import { sendSuccess } from "../utils/response";
import { asyncHandler } from "../middlewares/error.middleware";
import { AuthRequest } from "../middlewares/auth.middleware";

export class AnalyticsController {
  /**
   * Get dashboard analytics (Admin only)
   */
  static getDashboard = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const analytics = await AnalyticsService.getDashboardAnalytics();
      sendSuccess(res, analytics, "Dashboard analytics retrieved successfully");
    }
  );

  /**
   * Get price distribution (Admin only)
   */
  static getPriceDistribution = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const distribution = await AnalyticsService.getPriceDistribution();
      sendSuccess(
        res,
        distribution,
        "Price distribution retrieved successfully"
      );
    }
  );
}
