import { Response, NextFunction } from "express";
import { dashboardService } from "./dashboard.service";
import { AuthRequest } from "../middlewares/authenticate";

export const dashboardController = {
  async getStats(
    _req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = await dashboardService.getStats();
      res.json({ success: true, message: "Dashboard stats retrieved.", data });
    } catch (err) {
      next(err);
    }
  },
};
