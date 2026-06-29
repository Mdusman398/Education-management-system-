import mongoose from "mongoose";

const examSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Class",
    required: true,
  },
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Subject",
    required: true,
  },
  examType: {
    type: String,
    enum: ["quiz", "monthly_test", "mid_term", "final_term"],
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  totalMarks: {
    type: Number,
    required: true,
  }
}, { timestamps: true });

export const Exam = mongoose.model("Exam", examSchema);
