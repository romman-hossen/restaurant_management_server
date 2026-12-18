import { dayEnd, dayStart } from "../common/dates.js";
import AuditLog from "../models/audit-log-model.js";

// Compares the same record before and after an edit
export const findChanges = (before, after, fields) =>
  fields
    .filter((field) => JSON.stringify(before[field]) !== JSON.stringify(after[field]))
    .map((field) => ({ field, from: before[field], to: after[field] }));

// The change itself has already happened, so a failed log must not fail it.
export const recordChange = async (user, entry) => {
  try {
    const actor = { id: user._id, name: `${user.first_name} ${user.last_name}` };
    await AuditLog.create({ ...entry, actor });
  } catch (error) {
    console.error("Could not write the audit log", error.message);
  }
};

export const getAuditLogsService = async ({ user, action, entity, from, to }) => {
  const filter = {};
  if (user) filter["actor.id"] = user === "unknown" ? null : user;
  if (action) filter.action = action;
  if (entity) filter.entity = entity;
  if (from || to) {
    filter.createdAt = {
      ...(from && { $gte: dayStart(from) }),
      ...(to && { $lte: dayEnd(to) }),
    };
  }

  const logs = await AuditLog.find(filter).sort({ createdAt: -1 }).limit(200);

  return logs.map((log) => ({
    id: log._id.toString(),
    createdAt: log.createdAt,
    user: log.actor.name,
    action: log.action,
    entity: log.entity,
    entityName: log.entityName,
    changes: log.changes.map(({ field, from, to }) => ({ field, from, to })),
  }));
};

export const getAuditUsersService = async () => {
  const actors = await AuditLog.aggregate([
    { $group: { _id: "$actor.id", name: { $last: "$actor.name" } } },
    { $sort: { name: 1 } },
  ]);

  return actors.map(({ _id, name }) => ({ id: _id?.toString() ?? "unknown", name }));
};
