import express from "express";
import connectDB from "./config/db.js";
import dotenv from "dotenv";
import dns from "node:dns";
import cookieParser from "cookie-parser";
import cors from "cors";

// ── Middlewares ───────────────────────────────────────────────────────────────
import checkAuth from "./middlewares/checkAuth.js";
import checkAdmin from "./middlewares/checkAdmin.js";

// ── Routers ───────────────────────────────────────────────────────────────────
import authRouter            from "./routes/authRouter.js";
import userRouter            from "./routes/userRouter.js";
import adminDashboardRouter  from "./routes/adminDashboardRouter.js";
import announcementRouter    from "./routes/announcementRouter.js";
import notificationRouter    from "./routes/notificationRouter.js";
import attendanceRouter      from "./routes/attendanceRouter.js";
import classRouter           from "./routes/classRouter.js";
import subjectRouter         from "./routes/subjectRouter.js";
import schoolUserRouter      from "./routes/schoolUserRouter.js";
import feeRouter             from "./routes/feeRouter.js";
import examRouter            from "./routes/examRouter.js";
import resultRouter          from "./routes/resultRouter.js";
import timetableRouter       from "./routes/timetableRouter.js";
import assignmentRouter      from "./routes/assignmentRouter.js";

dns.setServers(["1.1.1.1", "8.8.8.8"]);
dotenv.config();

const PORT = process.env.PORT || 5000;
const app  = express();

// ── Allowed Origins ───────────────────────────────────────────────────────────
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:5176",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://127.0.0.1:5175",
  "http://127.0.0.1:5176",
];

if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    // Allow any localhost / 127.0.0.1 port in development
    if (
      origin.startsWith("http://localhost:") ||
      origin.startsWith("http://127.0.0.1:") ||
      allowedOrigins.includes(origin)
    ) {
      return callback(null, true);
    }
    // In production allow explicit FRONTEND_URL
    if (process.env.FRONTEND_URL && origin === process.env.FRONTEND_URL) {
      return callback(null, true);
    }
    callback(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
  allowedHeaders: [
    "Content-Type", "Authorization", "X-Requested-With",
    "Accept", "Origin", "mobiletoken", "ismobileapp",
  ],
};

// ── Core Middleware ───────────────────────────────────────────────────────────
// cors() with credentials + dynamic origin handles all preflight automatically.
app.use(cors(corsOptions));
// Explicit preflight handler for Express 5 (no wildcard "*" — use regex pattern)
app.use((req, res, next) => {
  if (req.method === "OPTIONS") {
    res.header("Access-Control-Allow-Origin", req.headers.origin || "*");
    res.header("Access-Control-Allow-Credentials", "true");
    res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS,PATCH");
    res.header(
      "Access-Control-Allow-Headers",
      "Content-Type,Authorization,X-Requested-With,Accept,Origin,mobiletoken,ismobileapp"
    );
    return res.sendStatus(204);
  }
  next();
});
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ── DB connection (lazy for serverless) ──────────────────────────────────────
const ensureDB = async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
};
app.use(ensureDB);

// ── Health Check ──────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ success: true, message: "EduSphere API is running", version: "1.0.0" });
});

// ── Public Routes ─────────────────────────────────────────────────────────────
app.use("/auth",          authRouter);

// ── Protected Routes (auth required) ─────────────────────────────────────────
app.use("/user",          checkAuth, userRouter);
app.use("/admin-dashboard", checkAuth, checkAdmin, adminDashboardRouter);
app.use("/announcement",  announcementRouter);
app.use("/notifications", notificationRouter);
app.use("/schoolUsers",   checkAuth, schoolUserRouter);

// ── School Endpoints (auth applied inside routers) ────────────────────────────
app.use("/attendance",    checkAuth, attendanceRouter);
app.use("/classes",       classRouter);
app.use("/subjects",      subjectRouter);
app.use("/fees",          feeRouter);
app.use("/exams",         examRouter);
app.use("/results",       resultRouter);
app.use("/timetables",    timetableRouter);
app.use("/assignments",   assignmentRouter);

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Global Error:", err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// ── Start Server ──────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== "production") {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`✅ EduSphere server running → http://localhost:${PORT}`);
    });
  });
}

export default app;
