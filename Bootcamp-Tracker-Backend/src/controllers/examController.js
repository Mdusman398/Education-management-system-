import { Exam } from "../models/examModel.js";

export const createExam = async (req, res) => {
  try {
    const newExam = new Exam({ ...req.body, createdBy: req.user._id });
    const saved = await newExam.save();
    const populated = await Exam.findById(saved._id)
      .populate("classId", "name")
      .populate("subjectId", "name");
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getExams = async (req, res) => {
  try {
    const filter = {};
    if (req.query.classId)   filter.classId   = req.query.classId;
    if (req.query.examType)  filter.examType  = req.query.examType;
    if (req.query.subjectId) filter.subjectId = req.query.subjectId;

    const exams = await Exam.find(filter)
      .populate("classId", "name")
      .populate("subjectId", "name")
      .sort({ date: -1 });
    res.status(200).json({ success: true, data: exams });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateExam = async (req, res) => {
  try {
    const exam = await Exam.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate("classId", "name")
      .populate("subjectId", "name");
    if (!exam) return res.status(404).json({ success: false, message: "Exam not found" });
    res.status(200).json({ success: true, data: exam });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteExam = async (req, res) => {
  try {
    const exam = await Exam.findByIdAndDelete(req.params.id);
    if (!exam) return res.status(404).json({ success: false, message: "Exam not found" });
    res.status(200).json({ success: true, message: "Exam deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
