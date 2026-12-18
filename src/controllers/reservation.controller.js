import { send } from "../common/send.js";
import {
  cancelReservationService,
  createReservationService,
  deleteReservationService,
  getReservationsService,
  updateReservationService,
} from "../services/index.js";

export const createReservation = async (req, res) => {
  send(res, 201, "Table requested", await createReservationService(req.body, req.user));
};

export const getReservations = async (req, res) => {
  send(res, 200, "Reservations fetched", await getReservationsService());
};

export const getMyReservations = async (req, res) => {
  send(res, 200, "Reservations fetched", await getReservationsService(req.user._id));
};

export const updateReservation = async (req, res) => {
  const reservation = await updateReservationService(req.params.id, req.body, req.user);
  send(res, 200, "Reservation updated", reservation);
};

export const cancelReservation = async (req, res) => {
  const reservation = await cancelReservationService(req.params.id, req.user);
  send(res, 200, "Reservation cancelled", reservation);
};

export const deleteReservation = async (req, res) => {
  const reservation = await deleteReservationService(req.params.id, req.user);
  send(res, 200, "Reservation deleted", reservation);
};
