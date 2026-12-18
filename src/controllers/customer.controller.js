import { send } from "../common/send.js";
import {
  createCustomerService,
  deleteCustomerService,
  getCustomersService,
  resetCustomerPasswordService,
  updateCustomerService,
} from "../services/index.js";

export const getCustomers = async (req, res) => {
  send(res, 200, "Customers fetched", await getCustomersService());
};

export const createCustomer = async (req, res) => {
  send(res, 201, "Customer added", await createCustomerService(req.body, req.user));
};

export const updateCustomer = async (req, res) => {
  const customer = await updateCustomerService(req.params.id, req.body, req.user);
  send(res, 200, "Customer updated", customer);
};

export const resetCustomerPassword = async (req, res) => {
  const customer = await resetCustomerPasswordService(req.params.id, req.body, req.user);
  send(res, 200, "Password changed", customer);
};

export const deleteCustomer = async (req, res) => {
  send(res, 200, "Customer deleted", await deleteCustomerService(req.params.id, req.user));
};
