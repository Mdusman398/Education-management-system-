import User from "../models/user.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
import sendEmail from "../utils/sendMail.js";

const cookiesConfig = {
  httpOnly: true,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  sameSite: "None",
  secure: process.env.NODE_ENV === "production",
};

// ─────────────────────────────────────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────────────────────────────────────

export async function login(req, res) {
  try {
    const { email, password, isMobileApp, expoPushToken } = req.body;
    const user = await User.findOne({ email });
    if (!user)
      return res.status(401).json({ success: false, message: "Invalid credentials" });

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch)
      return res.status(401).json({ success: false, message: "Invalid credentials" });

    user.lastLogin = new Date();
    if (expoPushToken) user.expoPushToken = expoPushToken;
    await user.save();

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("authToken", token, cookiesConfig);

    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.otp;
    delete userObj.otpExpiry;

    if (isMobileApp) {
      return res.status(200).json({
        success: true,
        token,
        message: "Logged in successfully",
        role: userObj.role,
        isFirstLogin: userObj.isFirstLogin,
        name: userObj.name,
        email: userObj.email,
        _id: userObj._id,
      });
    }

    res.status(200).json({
      success: true,
      message: "Logged in successfully",
      data: userObj,
      isFirstLogin: userObj.isFirstLogin,
      token,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function logout(req, res) {
  res.cookie("authToken", "", {
    httpOnly: true,
    sameSite: "None",
    secure: true,
    expires: new Date(0),
    maxAge: -1,
  });
  res.clearCookie("authToken", { httpOnly: true, sameSite: "None", secure: true });
  res.setHeader("Clear-Site-Data", '"cookies", "storage"');
  res.status(200).json({ success: true, message: "Logged out successfully" });
}

export async function changePassword(req, res) {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = req.user;

    const isPasswordMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordMatch)
      return res.status(400).json({ success: false, message: "Old password is incorrect" });

    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])(?=.{8,})/;
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 8 characters, contain at least one uppercase letter and one special character.",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.isFirstLogin = false;
    await user.save();

    res.status(200).json({ success: true, message: "Password changed successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function sentOtpForResetPassword(req, res) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ success: false, message: "Email is not registered" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);

    user.otp = hashedOtp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    // Send OTP via email
    try {
      await sendEmail({
        to: email,
        subject: "EduSphere — Password Reset OTP",
        html: `
          <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;border:1px solid #e5e7eb;border-radius:12px;">
            <h2 style="color:#4f46e5;margin-bottom:8px;">EduSphere</h2>
            <p style="color:#374151;font-size:15px;">Your password reset OTP is:</p>
            <div style="font-size:36px;font-weight:bold;letter-spacing:8px;color:#1e293b;padding:16px 0;">${otp}</div>
            <p style="color:#6b7280;font-size:13px;">This OTP expires in <strong>10 minutes</strong>. Do not share it with anyone.</p>
          </div>
        `,
      });
    } catch (emailErr) {
      console.error("OTP email failed:", emailErr.message);
      // Don't block the flow — still respond success so UX isn't broken
    }

    res.status(200).json({ success: true, message: "OTP has been sent to your email" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function verifyOtp(req, res) {
  try {
    const { otp, email, newPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ success: false, message: "User not found" });

    if (!user.otpExpiry || new Date() > new Date(user.otpExpiry))
      return res.status(400).json({ success: false, message: "OTP has expired" });

    const isOtpCorrect = await bcrypt.compare(otp.toString(), user.otp);
    if (!isOtpCorrect)
      return res.status(401).json({ success: false, message: "Wrong OTP" });

    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])(?=.{8,})/;
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 8 characters, contain at least one uppercase letter and one special character.",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    res.status(200).json({ success: true, message: "Password has been reset successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// USER MANAGEMENT (Admin)
// ─────────────────────────────────────────────────────────────────────────────

export const register = async (req, res) => {
  try {
    const {
      name, email, role, password,
      // Student fields
      classId, sectionId, admissionNumber, admissionDate,
      fatherName, motherName, gender, dateOfBirth, phone, address, photo,
      rollNo,
      // Teacher fields
      employeeId, qualification, subject, salary, joiningDate,
    } = req.body;

    if (!name || !email || !role)
      return res.status(400).json({ success: false, message: "Name, email and role are required" });

    if (await User.findOne({ email }))
      return res.status(400).json({ success: false, message: "A user with this email already exists" });

    const generatedPassword = password || "EDU@" + Math.floor(1000 + Math.random() * 9000);
    const hashed = await bcrypt.hash(generatedPassword, 10);

    // Auto-generate IDs if not provided
    const autoRollNo = rollNo || `STU-${Date.now()}`;
    const autoEmployeeId = employeeId || `EMP-${Date.now()}`;

    const newUser = new User({
      name, email, password: hashed, role, isFirstLogin: true,
      // Student
      rollNo: role === "student" ? autoRollNo : undefined,
      admissionNumber, admissionDate, classId: classId || undefined,
      sectionId, fatherName, motherName, gender, dateOfBirth, phone, address, photo,
      // Teacher
      employeeId: role === "teacher" ? autoEmployeeId : undefined,
      qualification, subject, salary, joiningDate,
    });

    const user = await newUser.save();
    const userObj = user.toObject();
    delete userObj.password;

    res.status(201).json({ success: true, message: "User created successfully", data: userObj });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getUsers = async (req, res) => {
  try {
    const { role, classId, sectionId, search, startDate, endDate } = req.query;
    const conditions = [];

    if (role) conditions.push({ role });
    if (classId) conditions.push({ classId });
    if (sectionId) conditions.push({ sectionId });

    if (search) {
      conditions.push({
        $or: [
          { name:  { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { rollNo: { $regex: search, $options: "i" } },
          { admissionNumber: { $regex: search, $options: "i" } },
        ],
      });
    }

    if (startDate || endDate) {
      const dateFilter = {};
      if (startDate) dateFilter.$gte = new Date(startDate);
      if (endDate)   dateFilter.$lte = new Date(endDate);
      conditions.push({ createdAt: dateFilter });
    }

    const filter = conditions.length > 0 ? { $and: conditions } : {};

    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip  = (page - 1) * limit;

    const totalCount = await User.countDocuments(filter);
    const totalPages = Math.ceil(totalCount / limit);

    const users = await User.find(filter)
      .select("-password -otp -otpExpiry")
      .populate("classId", "name sections")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      users,
      pagination: { totalCount, totalPages, currentPage: page, limit },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getSingleUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password -otp -otpExpiry")
      .populate("classId", "name sections");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .select("-password -otp -otpExpiry");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, message: "User deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
