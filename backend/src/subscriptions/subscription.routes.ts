import { Router } from "express";
import { body, param } from "express-validator";
import { subscriptionController } from "./subscription.controller";
import { BillingCycle, SubscriptionStatus } from "@prisma/client";

const router = Router();

const validStatuses = Object.values(SubscriptionStatus);
const validCycles = Object.values(BillingCycle);

// ── Validation rules ──────────────────────────────────────────────────────

const createRules = [
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("vendorName").trim().notEmpty().withMessage("Vendor name is required."),
  body("cost")
    .isFloat({ min: 0 })
    .withMessage("Cost must be a non-negative number."),
  body("billingCycle")
    .isIn(validCycles)
    .withMessage(`billingCycle must be one of: ${validCycles.join(", ")}.`),
  body("status")
    .optional()
    .isIn(validStatuses)
    .withMessage(`status must be one of: ${validStatuses.join(", ")}.`),
  body("startDate")
    .isISO8601()
    .withMessage("startDate must be a valid ISO 8601 date."),
  body("renewalDate")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("renewalDate must be a valid ISO 8601 date."),
  body("expiryDate")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("expiryDate must be a valid ISO 8601 date."),
  body("seatCount")
    .optional()
    .isInt({ min: 1 })
    .withMessage("seatCount must be a positive integer."),
  body("userId").isUUID().withMessage("userId must be a valid UUID."),
  body("departmentIds")
    .optional()
    .isArray()
    .withMessage("departmentIds must be an array."),
  body("departmentIds.*")
    .optional()
    .isUUID()
    .withMessage("Each departmentId must be a valid UUID."),
];

const updateRules = [
  param("id").isUUID().withMessage("id must be a valid UUID."),
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty."),
  body("vendorName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Vendor name cannot be empty."),
  body("cost")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Cost must be a non-negative number."),
  body("billingCycle")
    .optional()
    .isIn(validCycles)
    .withMessage(`billingCycle must be one of: ${validCycles.join(", ")}.`),
  body("startDate")
    .optional()
    .isISO8601()
    .withMessage("startDate must be a valid ISO 8601 date."),
  body("renewalDate")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("renewalDate must be a valid ISO 8601 date."),
  body("expiryDate")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("expiryDate must be a valid ISO 8601 date."),
  body("seatCount")
    .optional()
    .isInt({ min: 1 })
    .withMessage("seatCount must be a positive integer."),
  body("departmentIds")
    .optional()
    .isArray()
    .withMessage("departmentIds must be an array."),
  body("departmentIds.*")
    .optional()
    .isUUID()
    .withMessage("Each departmentId must be a valid UUID."),
];

const idRule = [param("id").isUUID().withMessage("id must be a valid UUID.")];

const statusRule = [
  param("id").isUUID().withMessage("id must be a valid UUID."),
  body("status")
    .isIn(validStatuses)
    .withMessage(`status must be one of: ${validStatuses.join(", ")}.`),
];

// ── Routes ────────────────────────────────────────────────────────────────

router.post("/", createRules, subscriptionController.create);
router.get("/", subscriptionController.getAll);
router.get("/expiring", subscriptionController.getExpiring);
router.post("/expire-overdue", subscriptionController.expireOverdue);
router.get("/:id", idRule, subscriptionController.getById);
router.put("/:id", updateRules, subscriptionController.update);
router.patch("/:id/status", statusRule, subscriptionController.updateStatus);
router.delete("/:id", idRule, subscriptionController.delete);

export default router;
