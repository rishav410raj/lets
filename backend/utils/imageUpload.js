
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const path = require("path");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = multer.memoryStorage();

// Existing image upload — unchanged
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  },
  fileFilter(req, file, callback) {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(
        new Error("Only JPG, PNG and WEBP images are allowed.")
      );
    }

    callback(null, true);
  }
});

// New PDF upload — maximum 10 MB
const pdfUpload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1
  },
  fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();

    if (
      file.mimetype !== "application/pdf" ||
      extension !== ".pdf"
    ) {
      return callback(
        new Error("Only PDF files are allowed.")
      );
    }

    callback(null, true);
  }
});

// Existing image upload helper — unchanged
function uploadToCloudinary(buffer, folder, publicId) {
  return new Promise((resolve, reject) => {
    const options = {
      folder,
      resource_type: "image",
      ...(publicId ? { public_id: publicId } : {})
    };

    const stream = cloudinary.uploader.upload_stream(
      options,
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(buffer);
  });
}

// New PDF upload helper
function uploadPDFToCloudinary(buffer, folder, originalName, publicId) {
  return new Promise((resolve, reject) => {
    const options = {
      folder,
      resource_type: "raw",
      use_filename: true,
      unique_filename: true,
      filename_override: originalName,
      ...(publicId ? { public_id: publicId } : {})
    };

    const stream = cloudinary.uploader.upload_stream(
      options,
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(buffer);
  });
}

// Existing image delete helper — unchanged
async function deleteFromCloudinary(publicId) {
  if (!publicId) return;

  return cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
    invalidate: true
  });
}

// New PDF delete helper
async function deletePDFFromCloudinary(publicId) {
  if (!publicId) return;

  return cloudinary.uploader.destroy(publicId, {
    resource_type: "raw",
    invalidate: true
  });
}

module.exports = {
  upload,
  uploadToCloudinary,
  deleteFromCloudinary,
  pdfUpload,
  uploadPDFToCloudinary,
  deletePDFFromCloudinary
};
