import User from "../models/user.js";

// GET /schoolUsers/students
export const getStudents = async (req, res) => {
  try {
    const filter = { role: "student" };
    if (req.query.classId)   filter.classId   = req.query.classId;
    if (req.query.sectionId) filter.sectionId = req.query.sectionId;

    if (req.query.search) {
      filter.$or = [
        { name:  { $regex: req.query.search, $options: "i" } },
        { email: { $regex: req.query.search, $options: "i" } },
        { rollNo: { $regex: req.query.search, $options: "i" } },
        { admissionNumber: { $regex: req.query.search, $options: "i" } },
        { fatherName: { $regex: req.query.search, $options: "i" } },
      ];
    }

    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip  = (page - 1) * limit;

    const totalCount = await User.countDocuments(filter);
    const totalPages = Math.ceil(totalCount / limit);

    const students = await User.find(filter)
      .select("-password -otp -otpExpiry")
      .populate("classId", "name sections")
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: students,
      pagination: { totalCount, totalPages, currentPage: page, limit },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /schoolUsers/teachers
export const getTeachers = async (req, res) => {
  try {
    const filter = { role: "teacher" };

    if (req.query.search) {
      filter.$or = [
        { name:  { $regex: req.query.search, $options: "i" } },
        { email: { $regex: req.query.search, $options: "i" } },
        { subject: { $regex: req.query.search, $options: "i" } },
        { employeeId: { $regex: req.query.search, $options: "i" } },
      ];
    }

    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip  = (page - 1) * limit;

    const totalCount = await User.countDocuments(filter);
    const totalPages = Math.ceil(totalCount / limit);

    const teachers = await User.find(filter)
      .select("-password -otp -otpExpiry")
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: teachers,
      pagination: { totalCount, totalPages, currentPage: page, limit },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
