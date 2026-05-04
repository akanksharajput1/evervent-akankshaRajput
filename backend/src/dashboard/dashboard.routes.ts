import { Router, RequestHandler } from "express";
import { dashboardController } from "./dashboard.controller";
import { authenticate } from "../middlewares/authenticate";

const router = Router();

router.get(
  "/",
  authenticate as unknown as RequestHandler,
  dashboardController.getStats as unknown as RequestHandler,
);

export default router;
