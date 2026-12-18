import { send } from "../common/send.js";
import { parseQuery } from "../middlewares/index.js";
import {
  getAlertsService,
  getAuditLogsService,
  getAuditUsersService,
  getSettingsService,
  getStatsService,
  updateSettingsService,
} from "../services/index.js";
import { listAuditSchema } from "../validationSchema/auditValidation.schema.js";

export const getStats = async (req, res) => {
  send(res, 200, "Stats fetched", await getStatsService());
};

export const getAlerts = async (req, res) => {
  send(res, 200, "Alerts fetched", await getAlertsService());
};

export const getAuditLogs = async (req, res) => {
  const query = parseQuery(listAuditSchema, req.query);
  send(res, 200, "Logs fetched", await getAuditLogsService(query));
};

export const getAuditUsers = async (req, res) => {
  send(res, 200, "Users fetched", await getAuditUsersService());
};

export const getSettings = async (req, res) => {
  send(res, 200, "Settings fetched", await getSettingsService());
};

export const updateSettings = async (req, res) => {
  send(res, 200, "Settings saved", await updateSettingsService(req.body, req.user));
};
