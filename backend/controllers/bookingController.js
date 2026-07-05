import Booking from "../models/Booking.js";
import Listing from "../models/Listing.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createBooking = asyncHandler(async (req, res) => {
  const { listingId, checkIn, checkOut, guests = 1 } = req.body;
  const listing = await Listing.findById(listingId);
  if (!listing) {
    res.status(404);
    throw new Error("Property not found");
  }
  if (listing.host.equals(req.user._id)) {
    res.status(400);
    throw new Error("You cannot reserve your own property");
  }

  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const nights = Math.ceil((end - start) / 86400000);
  if (!Number.isFinite(nights) || nights < 1 || start < new Date().setHours(0, 0, 0, 0)) {
    res.status(400);
    throw new Error("Choose valid future dates with checkout after check-in");
  }
  if (Number(guests) > listing.guests) {
    res.status(400);
    throw new Error(`This property accommodates up to ${listing.guests} guests`);
  }

  const conflict = await Booking.exists({
    listing: listingId,
    status: "confirmed",
    checkIn: { $lt: end },
    checkOut: { $gt: start },
  });
  if (conflict) {
    res.status(409);
    throw new Error("Those dates are no longer available");
  }

  const booking = await Booking.create({
    guest: req.user._id,
    listing: listingId,
    checkIn: start,
    checkOut: end,
    guests,
    nights,
    totalAmount: nights * listing.price,
  });
  await booking.populate("listing");
  res.status(201).json({ booking });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ guest: req.user._id })
    .populate({ path: "listing", populate: { path: "host", select: "name" } })
    .sort({ createdAt: -1 });
  res.json({ bookings });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error("Booking not found");
  }
  if (!booking.guest.equals(req.user._id)) {
    res.status(403);
    throw new Error("You can only cancel your own bookings");
  }
  if (booking.status === "cancelled") {
    res.status(400);
    throw new Error("This booking is already cancelled");
  }
  booking.status = "cancelled";
  await booking.save();
  res.json({ booking });
});

