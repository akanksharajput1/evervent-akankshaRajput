import { Router, RequestHandler } from "express";
import { body, param } from "express-validator";
import { departmentController } from "./department.controller";
import { authenticate } from "../middlewares/authenticate";

const router = Router();

router.use(authenticate as unknown as RequestHandler);

const nameRules = [
  body("name").trim().notEmpty().withMessage("Department name required."),
];

router.get("/", departmentController.getAll);
router.get("/:id", departmentController.getById);
router.post("/", nameRules, departmentController.create);
router.put(
  "/:id",
  [param("id").isUUID(), ...nameRules],
  departmentController.update,
);
router.delete(
  "/:id",
  [param("id").isUUID().withMessage("Invalid department id.")],
  departmentController.delete,
);

export default router;
