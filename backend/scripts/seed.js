import "dotenv/config";
import crypto from "node:crypto";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Listing from "../models/Listing.js";
import User from "../models/User.js";

const listings = [
  {
    title: "Cliffside hideaway with an endless sea view",
    city: "Varkala",
    country: "India",
    address: "North Cliff, Varkala",
    description:
      "Wake to the sound of the Arabian Sea in a calm, light-filled home perched above the palms. Designed for unhurried mornings, long lunches, and sunset swims.",
    price: 7800,
    bedrooms: 2,
    bathrooms: 2,
    guests: 4,
    rating: 4.94,
    reviewCount: 86,
    amenities: ["Ocean view", "Pool", "Breakfast", "Wi-Fi", "Air conditioning"],
    images: [
      "https://images.unsplash.com/photo-1601918774946-25832a4be0d6?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=85",
    ],
  },
  {
    title: "Design-led cabin tucked into the pines",
    city: "Manali",
    country: "India",
    address: "Naggar Road, Manali",
    description:
      "A warm timber cabin made for mountain weather, with a wood stove, deep window seats, and trails beginning just beyond the garden.",
    price: 6200,
    bedrooms: 2,
    bathrooms: 1,
    guests: 4,
    rating: 4.88,
    reviewCount: 54,
    amenities: ["Mountain view", "Fireplace", "Kitchen", "Wi-Fi", "Workspace"],
    images: [
      "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1520984032042-162d526883e0?auto=format&fit=crop&w=1200&q=85",
    ],
  },
  {
    title: "Quiet courtyard haveli in the old city",
    city: "Jaipur",
    country: "India",
    address: "Johari Bazaar, Jaipur",
    description:
      "An intimate restored haveli where hand-painted walls, shaded courtyards, and local craft sit comfortably alongside modern details.",
    price: 5400,
    bedrooms: 1,
    bathrooms: 1,
    guests: 2,
    rating: 4.91,
    reviewCount: 112,
    amenities: ["Courtyard", "Breakfast", "Air conditioning", "Wi-Fi", "Terrace"],
    images: [
      "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=1200&q=85",
    ],
  },
  {
    title: "Sun-washed villa close to quiet beaches",
    city: "Goa",
    country: "India",
    address: "Assagao, North Goa",
    description:
      "A relaxed Indo-Portuguese villa with a private pool, leafy garden, and plenty of room to gather after days spent by the sea.",
    price: 12500,
    bedrooms: 3,
    bathrooms: 3,
    guests: 6,
    rating: 4.97,
    reviewCount: 39,
    amenities: ["Private pool", "Garden", "Kitchen", "Wi-Fi", "Housekeeping"],
    images: [
      "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85",
    ],
  },
  {
    title: "Minimal lake house for slow weekends",
    city: "Udaipur",
    country: "India",
    address: "Badi Lake, Udaipur",
    description:
      "A serene contemporary retreat overlooking the Aravalli hills, built around the changing light and a wide, peaceful lake.",
    price: 8900,
    bedrooms: 2,
    bathrooms: 2,
    guests: 4,
    rating: 4.85,
    reviewCount: 27,
    amenities: ["Lake view", "Kayaks", "Kitchen", "Wi-Fi", "Patio"],
    images: [
      "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=85",
    ],
  },
  {
    title: "Tea estate bungalow above the clouds",
    city: "Munnar",
    country: "India",
    address: "Pothamedu, Munnar",
    description:
      "A century-old planter's bungalow surrounded by tea gardens, with home-cooked meals and mist rolling past the veranda.",
    price: 6800,
    bedrooms: 2,
    bathrooms: 2,
    guests: 4,
    rating: 4.92,
    reviewCount: 73,
    amenities: ["Valley view", "Breakfast", "Fireplace", "Guided walks", "Wi-Fi"],
    images: [
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1600566753051-f0b89df2dd90?auto=format&fit=crop&w=1200&q=85",
    ],
  },
];

const seed = async () => {
  await connectDB();

  let host = await User.findOne({ email: "demo-host@stayease.example" });
  if (!host) {
    host = await User.create({
      name: "StayEase Host",
      email: "demo-host@stayease.example",
      password: crypto.randomBytes(24).toString("hex"),
      bio: "A dedicated host for StayEase's curated sample properties.",
    });
  }

  let created = 0;
  for (const listing of listings) {
    const result = await Listing.updateOne(
      { host: host._id, title: listing.title },
      {
        $setOnInsert: {
          ...listing,
          host: host._id,
          images: listing.images.map((url) => ({ url })),
        },
      },
      { upsert: true, runValidators: true },
    );
    if (result.upsertedCount) created += 1;
  }

  console.log(
    `Seed complete: ${created} created, ${listings.length - created} already present.`,
  );
};

seed()
  .catch((error) => {
    console.error(`Seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

