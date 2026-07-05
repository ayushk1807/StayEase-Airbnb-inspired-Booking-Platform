import Wishlist from "../models/Wishlist.js";
import Listing from "../models/Listing.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
    path: "listings",
    populate: { path: "host", select: "name avatar" },
  });
  res.json({ listings: wishlist?.listings || [] });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  if (!(await Listing.exists({ _id: req.params.listingId }))) {
    res.status(404);
    throw new Error("Property not found");
  }
  const wishlist = await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $setOnInsert: { user: req.user._id } },
    { new: true, upsert: true },
  );
  const exists = wishlist.listings.some((id) => id.equals(req.params.listingId));
  if (exists) wishlist.listings.pull(req.params.listingId);
  else wishlist.listings.addToSet(req.params.listingId);
  await wishlist.save();
  res.json({
    saved: !exists,
    listingIds: wishlist.listings.map(String),
  });
});

