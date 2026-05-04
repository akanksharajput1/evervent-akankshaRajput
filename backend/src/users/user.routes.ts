import { Router, RequestHandler } from "express";
import { body, param } from "express-validator";
import { userController } from "./user.controller";
import { authenticate, requireAdmin } from "../middlewares/authenticate";

const router = Router();

router.use(authenticate as unknown as RequestHandler);

const createRules = [
  body("email").isEmail().withMessage("Valid email required."),
  body("name").trim().notEmpty().withMessage("Name required."),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters."),
  body("role").optional().isIn(["ADMIN", "USER"]).withMessage("Invalid role."),
];

const updateRules = [
  param("id").isUUID().withMessage("Invalid user id."),
  body("email").optional().isEmail().withMessage("Valid email required."),
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty."),
  body("role").optional().isIn(["ADMIN", "USER"]).withMessage("Invalid role."),
];

router.get("/", userController.getAll);
router.get("/:id", userController.getById);
router.post(
  "/",
  requireAdmin as unknown as RequestHandler,
  createRules,
  userController.create,
);
router.put(
  "/:id",
  requireAdmin as unknown as RequestHandler,
  updateRules,
  userController.update,
);
router.delete(
  "/:id",
  requireAdmin as unknown as RequestHandler,
  userController.delete,
);

export default router;
