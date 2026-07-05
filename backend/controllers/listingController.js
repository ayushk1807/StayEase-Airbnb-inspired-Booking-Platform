import Listing from "../models/Listing.js";
import Booking from "../models/Booking.js";
import Review from "../models/Review.js";
import asyncHandler from "../utils/asyncHandler.js";
import { removeImages, uploadBuffer } from "../utils/cloudinaryUpload.js";

const normalizeImages = (images) => {
  if (!images) return [];
  const parsed = typeof images === "string" ? JSON.parse(images) : images;
  return parsed.map((image) =>
    typeof image === "string" ? { url: image } : image,
  );
};

export const getListings = asyncHandler(async (req, res) => {
  const {
    city,
    minPrice,
    maxPrice,
    guests,
    bedrooms,
    sort = "newest",
    page = 1,
    limit = 12,
  } = req.query;
  const filter = {};

  if (city) {
    filter.$or = [
      { city: { $regex: city, $options: "i" } },
      { country: { $regex: city, $options: "i" } },
      { title: { $regex: city, $options: "i" } },
    ];
  }
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (guests) filter.guests = { $gte: Number(guests) };
  if (bedrooms) filter.bedrooms = { $gte: Number(bedrooms) };

  const sortMap = {
    lowest: { price: 1 },
    highest: { price: -1 },
    newest: { createdAt: -1 },
    rating: { rating: -1 },
  };
  const safeLimit = Math.min(Number(limit), 40);
  const currentPage = Math.max(Number(page), 1);
  const [listings, total] = await Promise.all([
    Listing.find(filter)
      .populate("host", "name avatar")
      .sort(sortMap[sort] || sortMap.newest)
      .skip((currentPage - 1) * safeLimit)
      .limit(safeLimit),
    Listing.countDocuments(filter),
  ]);

  res.json({
    listings,
    pagination: {
      page: currentPage,
      pages: Math.ceil(total / safeLimit),
      total,
      limit: safeLimit,
    },
  });
});

export const getListing = asyncHandler(async (req, res) => {
  const [listing, reviews] = await Promise.all([
    Listing.findById(req.params.id).populate("host", "name avatar bio createdAt"),
    Review.find({ listing: req.params.id })
      .populate("user", "name avatar")
      .sort({ createdAt: -1 }),
  ]);
  if (!listing) {
    res.status(404);
    throw new Error("Property not found");
  }
  res.json({ listing, reviews });
});

export const getHostListings = asyncHandler(async (req, res) => {
  const listings = await Listing.find({ host: req.user._id }).sort({
    createdAt: -1,
  });
  res.json({ listings });
});

export const createListing = asyncHandler(async (req, res) => {
  const uploaded = req.files?.length
    ? await Promise.all(
        req.files.map((file) =>
          uploadBuffer(file.buffer, "stayease/properties"),
        ),
      )
    : [];
  const bodyImages = normalizeImages(req.body.images);
  const amenities =
    typeof req.body.amenities === "string"
      ? req.body.amenities.split(",").map((item) => item.trim()).filter(Boolean)
      : req.body.amenities || [];

  const listing = await Listing.create({
    ...req.body,
    host: req.user._id,
    amenities,
    images: [...bodyImages, ...uploaded],
  });
  res.status(201).json({ listing });
});

export const updateListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    res.status(404);
    throw new Error("Property not found");
  }
  if (!listing.host.equals(req.user._id)) {
    res.status(403);
    throw new Error("You can only edit your own properties");
  }

  const allowed = [
    "title",
    "description",
    "city",
    "country",
    "address",
    "price",
    "bedrooms",
    "bathrooms",
    "guests",
  ];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) listing[field] = req.body[field];
  });
  if (req.body.amenities !== undefined) {
    listing.amenities =
      typeof req.body.amenities === "string"
        ? req.body.amenities.split(",").map((item) => item.trim()).filter(Boolean)
        : req.body.amenities;
  }
  if (req.body.images !== undefined) listing.images = normalizeImages(req.body.images);
  if (req.files?.length) {
    const uploaded = await Promise.all(
      req.files.map((file) => uploadBuffer(file.buffer, "stayease/properties")),
    );
    listing.images.push(...uploaded);
  }

  await listing.save();
  res.json({ listing });
});

export const deleteListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    res.status(404);
    throw new Error("Property not found");
  }
  if (!listing.host.equals(req.user._id)) {
    res.status(403);
    throw new Error("You can only delete your own properties");
  }
  await Promise.all([
    removeImages(listing.images),
    Booking.deleteMany({ listing: listing._id }),
    Review.deleteMany({ listing: listing._id }),
  ]);
  await listing.deleteOne();
  res.json({ message: "Property deleted" });
});

