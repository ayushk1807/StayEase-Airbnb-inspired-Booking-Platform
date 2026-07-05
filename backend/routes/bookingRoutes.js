import { Router } from "express";
import {
  cancelBooking,
  createBooking,
  getMyBookings,
} from "../controllers/bookingController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = Router();
router.use(protect);
router.get("/", getMyBookings);
router.post("/", createBooking);
router.patch("/:id/cancel", cancelBooking);

export default router;

