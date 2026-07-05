import "dotenv/config";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import app from "../app.js";
import connectDB from "../config/db.js";
import Booking from "../models/Booking.js";
import Listing from "../models/Listing.js";
import User from "../models/User.js";

let server;
let guest;
let booking;

const closeServer = () =>
  new Promise((resolve) => {
    if (!server) return resolve();
    server.close(resolve);
  });

try {
  await connectDB();
  const listing = await Listing.findOne();
  if (!listing) throw new Error("No listing exists. Run npm run seed first.");

  guest = await User.create({
    name: "Booking Smoke Test",
    email: `booking-smoke-${crypto.randomUUID()}@stayease.example`,
    password: crypto.randomBytes(24).toString("hex"),
  });

  const token = jwt.sign({ id: guest._id }, process.env.JWT_SECRET, {
    expiresIn: "5m",
  });

  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });

  const checkIn = new Date();
  checkIn.setUTCDate(checkIn.getUTCDate() + 400);
  const checkOut = new Date(checkIn);
  checkOut.setUTCDate(checkOut.getUTCDate() + 2);

  const response = await fetch(
    `http://127.0.0.1:${server.address().port}/api/bookings`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        listingId: listing._id,
        checkIn: checkIn.toISOString(),
        checkOut: checkOut.toISOString(),
        guests: 1,
      }),
    },
  );
  const result = await response.json();

  if (!response.ok) {
    throw new Error(`Booking API returned ${response.status}: ${result.message}`);
  }

  booking = result.booking;
  console.log(
    `Booking smoke test passed: HTTP ${response.status}, listing ${listing._id}.`,
  );
} catch (error) {
  console.error(`Booking smoke test failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  if (booking?._id) await Booking.deleteOne({ _id: booking._id });
  if (guest?._id) await User.deleteOne({ _id: guest._id });
  await closeServer();
  await mongoose.disconnect();
}

