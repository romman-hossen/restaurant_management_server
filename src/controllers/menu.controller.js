import { send } from "../common/send.js";
import { parseQuery } from "../middlewares/index.js";
import {
  createMenuItemService,
  deleteMenuItemService,
  getMenuImageService,
  getMenuItemService,
  getMenuItemsService,
  rateItemService,
  updateMenuItemService,
} from "../services/index.js";
import { listMenuSchema } from "../validationSchema/menuValidation.schema.js";

export const createMenuItem = async (req, res) => {
  const item = await createMenuItemService(req.body, req.user);
  send(res, 201, "Item created", item);
};

export const getMenuItems = async (req, res) => {
  const query = parseQuery(listMenuSchema, req.query);
  send(res, 200, "Items fetched", await getMenuItemsService(query));
};

export const getMenuItem = async (req, res) => {
  send(res, 200, "Item fetched", await getMenuItemService(req.params.id));
};

export const getMenuImage = async (req, res) => {
  const { data, contentType } = await getMenuImageService(req.params.id);

  res.set({
    "Content-Type": contentType,
    "Cache-Control": "public, max-age=86400",
    "X-Content-Type-Options": "nosniff",
  });
  res.send(data);
};

export const rateMenuItem = async (req, res) => {
  const result = await rateItemService(req.params.id, req.body.stars, req.user);
  send(res, 200, "Thank you for rating", result);
};

export const updateMenuItem = async (req, res) => {
  const item = await updateMenuItemService(req.params.id, req.body, req.user);
  send(res, 200, "Item updated", item);
};

export const deleteMenuItem = async (req, res) => {
  const result = await deleteMenuItemService(req.params.id, req.user);
  send(res, 200, "Item deleted", result);
};
