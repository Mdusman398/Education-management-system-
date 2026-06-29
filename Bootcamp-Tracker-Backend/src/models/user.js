import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["admin", "teacher", "student"],
      required: true,
    },

    // ── Teacher fields ────────────────────────────────────────────────────
    employeeId:   { type: String, unique: true, sparse: true },
    qualification: { type: String, default: "" },
    subject:       { type: String, default: "" },        // subject specialization
    salary:        { type: Number, default: 0 },
    joiningDate:   { type: Date },

    // ── Student fields ────────────────────────────────────────────────────
    rollNo:          { type: String, unique: true, sparse: true },
    admissionNumber: { type: String, unique: true, sparse: true },
    admissionDate:   { type: Date },
    classId:  { type: mongoose.Schema.Types.ObjectId, ref: "Class" },
    sectionId: { type: String, default: "" },
    fatherName:  { type: String, default: "" },
    motherName:  { type: String, default: "" },
    gender:      { type: String, enum: ["male", "female", "other"], default: "male" },
    dateOfBirth: { type: Date },
    address:     { type: String, default: "" },
    photo:       { type: String, default: "" },  // student/teacher photo (Cloudinary)

    // ── Shared profile fields ─────────────────────────────────────────────
    phone:    { type: String, default: "" },
    bio:      { type: String, default: "" },
    location: { type: String, default: "" },
    avatar:   { type: String, default: "" },

    // ── Auth & system fields ──────────────────────────────────────────────
    otp:       { type: String, default: null },
    otpExpiry: { type: Date,   default: null },
    isFirstLogin: { type: Boolean, default: true },
    lastNotificationCheck: { type: Date, default: Date.now },
    lastLogin: { type: Date, default: Date.now },

    // ── Mobile push ───────────────────────────────────────────────────────
    expoPushToken: { type: String, default: null },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
