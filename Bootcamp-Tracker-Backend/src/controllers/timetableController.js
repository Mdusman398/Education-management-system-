import { Timetable } from "../models/timetableModel.js";

export const createTimetable = async (req, res) => {
  try {
    const { classId, day, periods, sectionId } = req.body;
    const savedTimetable = await Timetable.findOneAndUpdate(
      { classId, day },
      { classId, day, periods, sectionId },
      { new: true, upsert: true }
    );
    res.status(201).json({ success: true, data: savedTimetable });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getTimetables = async (req, res) => {
  try {
    const filter = {};
    if (req.query.classId) filter.classId = req.query.classId;
    if (req.query.day) filter.day = req.query.day;

    const timetables = await Timetable.find(filter)
      .populate('classId', 'name')
      .populate('periods.subjectId', 'name')
      .populate('periods.teacherId', 'name');
    res.status(200).json({ success: true, data: timetables });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
