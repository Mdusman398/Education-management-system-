import { Fee } from "../models/feeModel.js";
import User from "../models/user.js";

export const createFee = async (req, res) => {
  try {
    const newFee = new Fee(req.body);
    const saved = await newFee.save();
    const populated = await Fee.findById(saved._id)
      .populate("studentId", "name rollNo admissionNumber")
      .populate("classId", "name");
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getFees = async (req, res) => {
  try {
    const filter = {};
    if (req.query.studentId) filter.studentId = req.query.studentId;
    if (req.query.classId)   filter.classId   = req.query.classId;
    if (req.query.status)    filter.status     = req.query.status;
    if (req.query.feeType)   filter.feeType    = req.query.feeType;
    if (req.query.month)     filter.month      = req.query.month;
    if (req.query.year)      filter.year       = req.query.year;

    // Students can only see their own fees
    if (req.user.role === "student") {
      filter.studentId = req.user._id;
    }

    // Search by roll number or name (admin)
    if (req.query.search && req.user.role === "admin") {
      const students = await User.find({
        role: "student",
        $or: [
          { name:  { $regex: req.query.search, $options: "i" } },
          { rollNo: { $regex: req.query.search, $options: "i" } },
          { admissionNumber: { $regex: req.query.search, $options: "i" } },
        ],
      }).select("_id");
      filter.studentId = { $in: students.map(s => s._id) };
    }

    const fees = await Fee.find(filter)
      .populate("studentId", "name rollNo admissionNumber photo")
      .populate("classId", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: fees });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateFee = async (req, res) => {
  try {
    const updateData = { ...req.body };
    // Auto-set paidDate when marking as paid
    if (updateData.status === "paid" && !updateData.paidDate) {
      updateData.paidDate = new Date();
      if (!updateData.paidAmount) {
        // fetch original to get amount
        const existing = await Fee.findById(req.params.id);
        if (existing) updateData.paidAmount = existing.amount;
      }
    }
    const fee = await Fee.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate("studentId", "name rollNo admissionNumber")
      .populate("classId", "name");
    if (!fee) return res.status(404).json({ success: false, message: "Fee record not found" });
    res.status(200).json({ success: true, data: fee });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteFee = async (req, res) => {
  try {
    const fee = await Fee.findByIdAndDelete(req.params.id);
    if (!fee) return res.status(404).json({ success: false, message: "Fee record not found" });
    res.status(200).json({ success: true, message: "Fee record deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /fees/generate-monthly — Auto-generate monthly fees for all students
export const generateMonthlyFees = async (req, res) => {
  try {
    const { month, year, amount, feeType = "monthly" } = req.body;
    if (!month || !year || !amount)
      return res.status(400).json({ success: false, message: "month, year and amount are required" });

    const students = await User.find({ role: "student" }).populate("classId", "_id");
    const created = [];

    for (const student of students) {
      const existing = await Fee.findOne({
        studentId: student._id, month, year, feeType,
      });
      if (!existing) {
        const fee = await Fee.create({
          studentId: student._id,
          classId: student.classId?._id,
          feeType, amount, month, year, status: "unpaid",
        });
        created.push(fee);
      }
    }

    res.status(201).json({
      success: true,
      message: `Generated ${created.length} fee records`,
      data: created,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
