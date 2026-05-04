import { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";
import { departmentService } from "./department.service";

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

export const departmentController = {
  async getAll(
    _req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = await departmentService.getAll();
      res.json({ success: true, message: "Departments retrieved.", data });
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
      const data = await departmentService.getById(req.params.id);
      res.json({ success: true, message: "Department retrieved.", data });
    } catch (err) {
      next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (sendValidationErrors(req, res)) return;
      const data = await departmentService.create(req.body.name as string);
      res
        .status(201)
        .json({ success: true, message: "Department created.", data });
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (sendValidationErrors(req, res)) return;
      const data = await departmentService.update(
        req.params.id,
        req.body.name as string,
      );
      res.json({ success: true, message: "Department updated.", data });
    } catch (err) {
      next(err);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await departmentService.delete(req.params.id);
      res.json({ success: true, message: "Department deleted." });
    } catch (err) {
      next(err);
    }
  },
};
