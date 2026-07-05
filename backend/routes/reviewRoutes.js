import { Router } from "express";
import {
  createReview,
  deleteReview,
} from "../controllers/reviewController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = Router();
router.post("/", protect, createReview);
router.delete("/:id", protect, deleteReview);

export default router;

