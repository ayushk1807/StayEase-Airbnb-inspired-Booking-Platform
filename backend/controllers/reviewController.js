import Review from "../models/Review.js";
import Listing from "../models/Listing.js";
import Booking from "../models/Booking.js";
import asyncHandler from "../utils/asyncHandler.js";

const updateListingRating = async (listingId) => {
  const [summary] = await Review.aggregate([
    { $match: { listing: listingId } },
    { $group: { _id: "$listing", rating: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await Listing.findByIdAndUpdate(listingId, {
    rating: summary?.rating || 0,
    reviewCount: summary?.count || 0,
  });
};

export const createReview = asyncHandler(async (req, res) => {
  const { listingId, rating, comment } = req.body;
  const eligible = await Booking.exists({
    listing: listingId,
    guest: req.user._id,
    status: "confirmed",
    checkOut: { $lte: new Date() },
  });
  if (!eligible) {
    res.status(403);
    throw new Error("You can review a property after completing a stay");
  }
  const review = await Review.findOneAndUpdate(
    { listing: listingId, user: req.user._id },
    { rating, comment },
    { new: true, upsert: true, runValidators: true },
  ).populate("user", "name avatar");
  await updateListingRating(review.listing);
  res.status(201).json({ review });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error("Review not found");
  }
  if (!review.user.equals(req.user._id)) {
    res.status(403);
    throw new Error("You can only remove your own review");
  }
  const listingId = review.listing;
  await review.deleteOne();
  await updateListingRating(listingId);
  res.json({ message: "Review removed" });
});

