import mongoose from "mongoose";

export const AUDIT_ACTIONS = ["CREATE", "UPDATE", "DELETE", "STATUS_CHANGE"];
export const AUDIT_ENTITIES = [
  "MenuItem",
  "Category",
  "Order",
  "Reservation",
  "Customer",
  "Settings",
];

const changeSchema = new mongoose.Schema(
  {
    field: String,
    from: mongoose.Schema.Types.Mixed,
    to: mongoose.Schema.Types.Mixed,
  },
  { _id: false },
);

const auditLogSchema = new mongoose.Schema(
  {
    actor: {
      id: { type: mongoose.Schema.Types.ObjectId, default: null },
      name: { type: String, required: true },
    },
    action: { type: String, enum: AUDIT_ACTIONS, required: true },
    entity: { type: String, enum: AUDIT_ENTITIES, required: true },
    entityId: { type: String, required: true },
    entityName: { type: String, default: "" },
    changes: { type: [changeSchema], default: [] },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

auditLogSchema.index({ createdAt: -1 });

const AuditLog = mongoose.model("AuditLog", auditLogSchema);

export default AuditLog;
