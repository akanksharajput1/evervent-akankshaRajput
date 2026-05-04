import { Router } from "express";
import authRoutes from "../auth/auth.routes";
import subscriptionRoutes from "../subscriptions/subscription.routes";
import userRoutes from "../users/user.routes";
import departmentRoutes from "../departments/department.routes";
import dashboardRoutes from "../dashboard/dashboard.routes";

const router = Router();

// Health check
router.get("/health", (_req, res) => {
  res.json({
    success: true,
    message: "API is running",
    timestamp: new Date().toISOString(),
  });
});

// Modules
router.use("/auth", authRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/subscriptions", subscriptionRoutes);
router.use("/users", userRoutes);
router.use("/departments", departmentRoutes);

export default router;
