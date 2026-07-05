import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendToken } from "../utils/token.js";
import { removeImages, uploadBuffer } from "../utils/cloudinaryUpload.js";

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email, and password are required");
  }
  if (await User.exists({ email: email.toLowerCase() })) {
    res.status(409);
    throw new Error("An account with that email already exists");
  }
  const user = await User.create({ name, email, password });
  sendToken(user, 201, res);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() }).select(
    "+password",
  );
  if (!user || !(await user.comparePassword(password || ""))) {
    res.status(401);
    throw new Error("Incorrect email or password");
  }
  sendToken(user, 200, res);
});

export const logout = (_req, res) => {
  res
    .cookie("token", "", {
      httpOnly: true,
      expires: new Date(0),
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    })
    .json({ message: "Signed out successfully" });
};

export const getMe = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = req.user;
  if (req.body.name) user.name = req.body.name;
  if (req.body.bio !== undefined) user.bio = req.body.bio;

  if (req.file) {
    const previous = user.avatar?.publicId ? [user.avatar] : [];
    user.avatar = await uploadBuffer(req.file.buffer, "stayease/avatars");
    await removeImages(previous);
  }

  await user.save();
  res.json({ user });
});

