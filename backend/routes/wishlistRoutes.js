import { Router } from "express";
import {
  getWishlist,
  toggleWishlist,
} from "../controllers/wishlistController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = Router();
router.use(protect);
router.get("/", getWishlist);
router.put("/:listingId", toggleWishlist);

export default router;

