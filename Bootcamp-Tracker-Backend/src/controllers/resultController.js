import { Result } from "../models/resultModel.js";

const calcGrade = (percentage) => {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B";
  if (percentage >= 60) return "C";
  if (percentage >= 50) return "D";
  return "F";
};

// POST /results — Enter or update marks (upsert)
export const enterMarks = async (req, res) => {
  try {
    const { studentId, examId, subjectId, classId, marksObtained, totalMarks } = req.body;

    if (marksObtained > totalMarks)
      return res.status(400).json({ success: false, message: "Obtained marks cannot exceed total marks" });

    const percentage = Number(((marksObtained / totalMarks) * 100).toFixed(2));
    const grade      = calcGrade(percentage);

    const saved = await Result.findOneAndUpdate(
      { studentId, examId, subjectId, classId },
      { studentId, examId, subjectId, classId, marksObtained, totalMarks, percentage, grade },
      { new: true, upsert: true }
    );

    // Recalculate positions for this exam
    await recalcPositions(examId, classId);

    const populated = await Result.findById(saved._id)
      .populate("studentId", "name rollNo admissionNumber photo")
      .populate("examId", "name examType date totalMarks")
      .populate("subjectId", "name")
      .populate("classId", "name");

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /results — Query results
export const getResults = async (req, res) => {
  try {
    const filter = {};
    if (req.query.studentId) filter.studentId = req.query.studentId;
    if (req.query.examId)    filter.examId    = req.query.examId;
    if (req.query.classId)   filter.classId   = req.query.classId;
    if (req.query.subjectId) filter.subjectId = req.query.subjectId;

    // Students can only see their own results
    if (req.user.role === "student") {
      filter.studentId = req.user._id;
    }

    const results = await Result.find(filter)
      .populate("studentId", "name rollNo admissionNumber photo")
      .populate("examId", "name examType date totalMarks")
      .populate("subjectId", "name")
      .populate("classId", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /results/report-card/:studentId — Full result card
export const getResultCard = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { examId, classId } = req.query;

    // Students can only view their own result card
    if (req.user.role === "student" && req.user._id.toString() !== studentId) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const filter = { studentId };
    if (examId)  filter.examId  = examId;
    if (classId) filter.classId = classId;

    const results = await Result.find(filter)
      .populate("studentId", "name rollNo admissionNumber fatherName classId sectionId")
      .populate("examId", "name examType date totalMarks")
      .populate("subjectId", "name code")
      .populate("classId", "name sections");

    if (!results.length)
      return res.status(404).json({ success: false, message: "No results found" });

    // Aggregate totals
    const totalMarks     = results.reduce((a, r) => a + r.totalMarks, 0);
    const marksObtained  = results.reduce((a, r) => a + r.marksObtained, 0);
    const overallPct     = totalMarks > 0 ? Number(((marksObtained / totalMarks) * 100).toFixed(2)) : 0;
    const overallGrade   = calcGrade(overallPct);

    res.status(200).json({
      success: true,
      data: {
        student: results[0].studentId,
        exam:    results[0].examId,
        class:   results[0].classId,
        subjects: results.map(r => ({
          subject:       r.subjectId,
          marksObtained: r.marksObtained,
          totalMarks:    r.totalMarks,
          percentage:    r.percentage,
          grade:         r.grade,
          position:      r.position,
        })),
        summary: { totalMarks, marksObtained, overallPct, overallGrade, position: results[0].position },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Internal helper — recalculate positions after marks update
async function recalcPositions(examId, classId) {
  try {
    const results = await Result.find({ examId, classId }).sort({ percentage: -1 });
    const bulkOps = results.map((r, i) => ({
      updateOne: {
        filter: { _id: r._id },
        update: { $set: { position: i + 1 } },
      },
    }));
    if (bulkOps.length) await Result.bulkWrite(bulkOps);
  } catch (_) {}
}
