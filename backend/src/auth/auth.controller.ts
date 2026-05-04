import { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";
import { authService } from "./auth.service";
import { AuthRequest } from "../middlewares/authenticate";

const sendValidationErrors = (req: Request, res: Response): boolean => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(422).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((e) => ({
        field: (e as { path: string }).path,
        message: e.msg,
      })),
    });
    return true;
  }
  return false;
};

export const authController = {
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (sendValidationErrors(req, res)) return;
      const { email, password } = req.body as {
        email: string;
        password: string;
      };
      const result = await authService.login(email, password);
      res.json({ success: true, message: "Login successful.", data: result });
    } catch (err) {
      next(err);
    }
  },

  async me(req: AuthRequest, res: Response): Promise<void> {
    res.json({ success: true, data: req.user });
  },
};
