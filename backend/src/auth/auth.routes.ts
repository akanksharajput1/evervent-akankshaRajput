import { Router } from "express";
import { body } from "express-validator";
import { authController } from "./auth.controller";
import { authenticate } from "../middlewares/authenticate";

const router = Router();

const loginRules = [
  body("email").isEmail().withMessage("Valid email is required."),
  body("password").notEmpty().withMessage("Password is required."),
];

router.post("/login", loginRules, authController.login);
router.get(
  "/me",
  authenticate,
  authController.me as Parameters<typeof router.get>[1],
);

export default router;
