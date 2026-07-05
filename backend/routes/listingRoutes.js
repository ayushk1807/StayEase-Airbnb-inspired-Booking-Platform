import { Router } from "express";
import {
  createListing,
  deleteListing,
  getHostListings,
  getListing,
  getListings,
  updateListing,
} from "../controllers/listingController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { uploadImages } from "../middlewares/uploadMiddleware.js";

const router = Router();
router.get("/", getListings);
router.get("/mine", protect, getHostListings);
router.get("/:id", getListing);
router.post("/", protect, uploadImages.array("images", 8), createListing);
router.patch("/:id", protect, uploadImages.array("images", 8), updateListing);
router.delete("/:id", protect, deleteListing);

export default router;

