import User from "../models/user.js";
import jwt from "jsonwebtoken";
import cloudinary from "../config/cloudinary.js";
import fs from "fs";

// ─────────────────────────────────────────────────────────────────────────────
// GET PROFILE  (used by /auth/get-profile)
// ─────────────────────────────────────────────────────────────────────────────
export async function getProfile(req, res) {
  try {
    const user = req.user.toObject ? req.user.toObject() : { ...req.user };
    delete user.password;
    delete user.otp;
    delete user.otpExpiry;

    const newToken = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("authToken", newToken, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "None",
      secure: process.env.NODE_ENV === "production",
    });

    const { ismobileapp: isMobileApp } = req.headers;
    if (isMobileApp === "true") {
      return res.status(200).json({
        success: true,
        message: "Profile fetched",
        data: user,
        token: newToken,
      });
    }

    res.status(200).json({ success: true, data: user, token: newToken });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// UPDATE PROFILE  (self)
// ─────────────────────────────────────────────────────────────────────────────
export async function updateProfile(req, res) {
  try {
    const userId = req.user._id;
    const { name, phone, bio, location } = req.body;
    let avatar = req.body.avatar;

    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "edusphere-avatars",
      });
      avatar = result.secure_url;
      try { fs.unlinkSync(req.file.path); } catch (_) {}
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { name, phone, bio, location, ...(avatar && { avatar }) },
      { new: true, runValidators: true }
    ).select("-password -otp -otpExpiry");

    if (!updatedUser) {
      if (req.file) try { fs.unlinkSync(req.file.path); } catch (_) {}
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({ success: true, message: "Profile updated successfully", data: updatedUser });
  } catch (error) {
    if (req.file) try { fs.unlinkSync(req.file.path); } catch (_) {}
    res.status(500).json({ success: false, message: error.message });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GET USERS BY ROLE  (simple list for dropdowns)
// ─────────────────────────────────────────────────────────────────────────────
export async function getUsersByRole(req, res) {
  try {
    const { role, search } = req.query;
    if (!role)
      return res.status(400).json({ success: false, message: "Role is required" });

    const query = { role };
    if (search) {
      query.$or = [
        { name:  { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(query).select("name email _id rollNo admissionNumber photo avatar");
    res.status(200).json({ success: true, users, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SAVE EXPO PUSH TOKEN
// ─────────────────────────────────────────────────────────────────────────────
export async function savePushToken(req, res) {
  try {
    const { expoPushToken } = req.body;
    if (!expoPushToken)
      return res.status(400).json({ success: false, message: "Push token is required" });

    await User.findByIdAndUpdate(req.user._id, { expoPushToken });
    res.status(200).json({ success: true, message: "Push token saved successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}
