import express from "express";
import {
  cancelReservation,
  createReservation,
  deleteReservation,
  getMyReservations,
  getReservations,
  updateReservation,
} from "../controllers/reservation.controller.js";
import { requireAdmin, requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/index.js";
import {
  createReservationSchema,
  updateReservationSchema,
} from "../validationSchema/reservationValidation.schema.js";

const router = express.Router();

// Customers
router.post("/", requireAuth, validate(createReservationSchema), createReservation);
router.get("/mine", requireAuth, getMyReservations);
router.patch("/:id/cancel", requireAuth, cancelReservation);

// Admin
router.get("/", requireAdmin, getReservations);
router.patch("/:id", requireAdmin, validate(updateReservationSchema), updateReservation);
router.delete("/:id", requireAdmin, deleteReservation);

export default router;
