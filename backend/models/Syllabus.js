
const mongoose = require("mongoose");

const syllabusSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },
    course: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    board: {
      type: String,
      trim: true,
      maxlength: 100,
      default: ""
    },
    academicSession: {
      type: String,
      trim: true,
      maxlength: 50,
      default: ""
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ""
    },
    pdfUrl: {
      type: String,
      required: true
    },
    pdfPublicId: {
      type: String,
      required: true
    },
    isPublished: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Syllabus", syllabusSchema);
