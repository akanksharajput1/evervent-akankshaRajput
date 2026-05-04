import { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";
import { subscriptionService } from "./subscription.service";
import { SubscriptionFilterDto } from "./subscription.dto";
import { BillingCycle, SubscriptionStatus } from "@prisma/client";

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

export const subscriptionController = {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (sendValidationErrors(req, res)) return;
      const subscription = await subscriptionService.create(req.body);
      res.status(201).json({
        success: true,
        message: "Subscription created.",
        data: subscription,
      });
    } catch (err) {
      next(err);
    }
  },

  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filter: SubscriptionFilterDto = {
        status: req.query.status as SubscriptionStatus | undefined,
        billingCycle: req.query.billingCycle as BillingCycle | undefined,
        userId: req.query.userId as string | undefined,
        page: req.query.page
          ? parseInt(req.query.page as string, 10)
          : undefined,
        limit: req.query.limit
          ? parseInt(req.query.limit as string, 10)
          : undefined,
      };
      const result = await subscriptionService.getAll(filter);
      res.json({
        success: true,
        message: "Subscriptions retrieved.",
        ...result,
      });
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
      const subscription = await subscriptionService.getById(req.params.id);
      res.json({
        success: true,
        message: "Subscription retrieved.",
        data: subscription,
      });
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (sendValidationErrors(req, res)) return;
      const subscription = await subscriptionService.update(
        req.params.id,
        req.body,
      );
      res.json({
        success: true,
        message: "Subscription updated.",
        data: subscription,
      });
    } catch (err) {
      next(err);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await subscriptionService.delete(req.params.id);
      res.json({ success: true, message: "Subscription deleted." });
    } catch (err) {
      next(err);
    }
  },

  async updateStatus(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      if (sendValidationErrors(req, res)) return;
      const subscription = await subscriptionService.updateStatus(
        req.params.id,
        req.body.status as SubscriptionStatus,
      );
      res.json({
        success: true,
        message: "Subscription status updated.",
        data: subscription,
      });
    } catch (err) {
      next(err);
    }
  },

  async getExpiring(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const days = req.query.days ? parseInt(req.query.days as string, 10) : 30;
      const data = await subscriptionService.getExpiring(days);
      res.json({
        success: true,
        message: `Subscriptions expiring within ${days} day(s).`,
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async expireOverdue(
    _req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await subscriptionService.expireOverdue();
      res.json({
        success: true,
        message: `Marked ${result.expired} subscription(s) as EXPIRED.`,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  },
};
