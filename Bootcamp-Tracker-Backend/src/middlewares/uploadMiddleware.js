import multer from "multer";
import cloudinary from "../config/cloudinary.js";
import { Readable } from "stream";

// Memory storage — file disk pe nahi jayegi, buffer mein rahegi
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Sirf image files allowed hain (jpg, jpeg, png, webp)"), false);
  }
};

const limits = { fileSize: 5 * 1024 * 1024 }; // 5MB

// Single file upload middleware
export const uploadSingle = (fieldName) =>
  multer({ storage, limits, fileFilter }).single(fieldName);

// Cloudinary pe upload karo buffer se
export const uploadToCloudinary = (buffer, folder, options = {}) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        transformation: [{ width: 400, height: 400, crop: "fill" }],
        ...options,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);
    readable.pipe(uploadStream);
  });
};

// Cloudinary se delete karo URL se
export const deleteFromCloudinary = async (imageUrl) => {
  if (!imageUrl) return;
  try {
    const publicId = extractPublicId(imageUrl);
    if (publicId) await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error("Cloudinary delete error:", err.message);
  }
};

function extractPublicId(url) {
  if (!url) return null;
  try {
    const parts = url.split("/upload/");
    if (parts.length < 2) return null;
    const withoutVersion = parts[1].replace(/^v\d+\//, "");
    return withoutVersion.replace(/\.[^/.]+$/, "");
  } catch {
    return null;
  }
}