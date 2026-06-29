import { Class } from "../models/classModel.js";

export const createClass = async (req, res) => {
  try {
    const newClass = new Class({ ...req.body, createdBy: req.user._id });
    const savedClass = await newClass.save();
    res.status(201).json({ success: true, data: savedClass });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getClasses = async (req, res) => {
  try {
    const classes = await Class.find().populate('createdBy', 'name');
    res.status(200).json({ success: true, data: classes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateClass = async (req, res) => {
  try {
    const updatedClass = await Class.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, data: updatedClass });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteClass = async (req, res) => {
  try {
    await Class.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Class deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
