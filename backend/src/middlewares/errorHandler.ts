import { Request, Response, NextFunction } from "express";
import { ApiResponse } from "../types";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this);
  }
}

export const errorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof AppError) {
    const response: ApiResponse = {
      success: false,
      message: err.message,
    };
    res.status(err.statusCode).json(response);
    return;
  }

  // Handle Prisma unique constraint violations
  if (err.message.includes("Unique constraint")) {
    const response: ApiResponse = {
      success: false,
      message: "A record with the same unique fields already exists.",
    };
    res.status(409).json(response);
    return;
  }

  // Unhandled / unexpected errors — do not leak internals
  console.error("[Unhandled Error]", err);
  const response: ApiResponse = {
    success: false,
    message: "Internal server error",
  };
  res.status(500).json(response);
};

export const notFoundHandler = (req: Request, res: Response): void => {
  const response: ApiResponse = {
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  };
  res.status(404).json(response);
};
