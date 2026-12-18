import express from "express";
import {
  createCustomer,
  deleteCustomer,
  getCustomers,
  resetCustomerPassword,
  updateCustomer,
} from "../controllers/customer.controller.js";
import { requireAdmin } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/index.js";
import {
  registerSchema,
  resetPasswordSchema,
  updateCustomerSchema,
} from "../validationSchema/authValidation.schema.js";

const router = express.Router();

router.use(requireAdmin);
router.get("/", getCustomers);
router.post("/", validate(registerSchema), createCustomer);
router.patch("/:id", validate(updateCustomerSchema), updateCustomer);
router.post("/:id/password", validate(resetPasswordSchema), resetCustomerPassword);
router.delete("/:id", deleteCustomer);

export default router;
