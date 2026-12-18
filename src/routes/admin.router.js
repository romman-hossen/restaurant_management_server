import express from "express";
import {
  getAlerts,
  getAuditLogs,
  getAuditUsers,
  getSettings,
  getStats,
  updateSettings,
} from "../controllers/admin.controller.js";
import { requireAdmin } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/index.js";
import { updateSettingsSchema } from "../validationSchema/settingsValidation.schema.js";

const router = express.Router();

router.get("/stats", requireAdmin, getStats);
router.get("/alerts", requireAdmin, getAlerts);
router.get("/audit-logs", requireAdmin, getAuditLogs);
router.get("/audit-logs/users", requireAdmin, getAuditUsers);

// The website shows the restaurant's name, address and hours to everyone
router.get("/settings", getSettings);
router.patch("/settings", requireAdmin, validate(updateSettingsSchema), updateSettings);

export default router;
