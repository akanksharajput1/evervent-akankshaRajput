import { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";
import { userService } from "./user.service";

const sendValidationErrors = (req: Request, res: Response): boolean => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(422).json({
      success: false,
      message: "Validation failed",
      errors: errors
        .array()
        .map((e) => ({ field: (e as { path: string }).path, message: e.msg })),
    });
    return true;
  }
  return false;
};

export const userController = {
  async getAll(
    _req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = await userService.getAll();
      res.json({ success: true, message: "Users retrieved.", data });
    } catch (err) {
      next(err);
    }
  },

  async getById(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = await userService.getById(req.params.id);
      res.json({ success: true, message: "User retrieved.", data });
    } catch (err) {
      next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (sendValidationErrors(req, res)) return;
      const data = await userService.create(req.body);
      res.status(201).json({ success: true, message: "User created.", data });
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (sendValidationErrors(req, res)) return;
      const data = await userService.update(req.params.id, req.body);
      res.json({ success: true, message: "User updated.", data });
    } catch (err) {
      next(err);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await userService.delete(req.params.id);
      res.json({ success: true, message: "User deleted." });
    } catch (err) {
      next(err);
    }
  },
};
