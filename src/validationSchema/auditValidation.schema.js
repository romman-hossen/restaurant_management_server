import { z } from "zod";
import { AUDIT_ACTIONS, AUDIT_ENTITIES } from "../models/audit-log-model.js";

export const listAuditSchema = z.object({
  user: z.union([z.literal("unknown"), z.string().regex(/^[a-f0-9]{24}$/i)]).optional(),
  action: z.enum(AUDIT_ACTIONS).optional(),
  entity: z.enum(AUDIT_ENTITIES).optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
});
