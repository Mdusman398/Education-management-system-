import { Assignment } from "../models/assignmentModel.js";

// POST /assignments
export const createAssignment = async (req, res) => {
  try {
    const { title, description, classId, subjectId, dueDate, totalMarks } = req.body;
    if (!title || !classId || !subjectId || !dueDate)
      return res.status(400).json({ success: false, message: "title, classId, subjectId and dueDate are required" });

    const assignment = await Assignment.create({
      title, description, classId, subjectId, dueDate, totalMarks,
      teacherId: req.user._id,
      fileUrl: req.body.fileUrl || "",
    });

    const populated = await Assignment.findById(assignment._id)
      .populate("classId", "name")
      .populate("subjectId", "name")
      .populate("teacherId", "name");

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /assignments
export const getAssignments = async (req, res) => {
  try {
    const filter = {};
    if (req.query.classId)   filter.classId   = req.query.classId;
    if (req.query.subjectId) filter.subjectId = req.query.subjectId;

    // Teacher sees only their own assignments
    if (req.user.role === "teacher") {
      filter.teacherId = req.user._id;
    }

    // Student: filter by their class
    if (req.user.role === "student" && req.user.classId) {
      filter.classId = req.user.classId;
    }

    const assignments = await Assignment.find(filter)
      .populate("classId", "name")
      .populate("subjectId", "name")
      .populate("teacherId", "name")
      .sort({ dueDate: 1 });

    res.status(200).json({ success: true, data: assignments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /assignments/:id
export const updateAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ success: false, message: "Assignment not found" });

    // Only the creating teacher or admin can update
    if (req.user.role === "teacher" && assignment.teacherId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "You can only edit your own assignments" });

    const updated = await Assignment.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate("classId", "name")
      .populate("subjectId", "name")
      .populate("teacherId", "name");

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /assignments/:id
export const deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ success: false, message: "Assignment not found" });

    if (req.user.role === "teacher" && assignment.teacherId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "You can only delete your own assignments" });

    await assignment.deleteOne();
    res.status(200).json({ success: true, message: "Assignment deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
