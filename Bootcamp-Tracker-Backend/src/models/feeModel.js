import mongoose from "mongoose";

const feeSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Class",
    required: true,
  },
  feeType: {
    type: String,
    enum: ["monthly", "admission", "exam", "transport"],
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  paidAmount: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ["paid", "unpaid", "partially_paid"],
    default: "unpaid",
  },
  month: {
    type: String,
  },
  year: {
    type: String,
  },
  paidDate: {
    type: Date,
  }
}, { timestamps: true });

export const Fee = mongoose.model("Fee", feeSchema);
