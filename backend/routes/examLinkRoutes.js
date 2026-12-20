
const express = require("express");
const ExamLink = require("../models/ExamLink");

const router = express.Router();

function validateExam(body) {
  const title = String(body.title || "").trim();
  const url = String(body.url || "").trim();
  const description = String(body.description || "").trim();
  const course = String(body.course || "All Courses").trim();

  if (!title || !url) {
    return { error: "Exam title and link are required." };
  }

  if (title.length > 150 || description.length > 1000 || course.length > 120) {
    return { error: "One or more fields exceed the allowed length." };
  }

  try {
    const parsed = new URL(url);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return { error: "Only HTTP and HTTPS links are allowed." };
    }
  } catch {
    return { error: "Please enter a valid exam URL." };
  }

  if (
    body.isPublished !== undefined &&
    typeof body.isPublished !== "boolean"
  ) {
    return { error: "Publish status must be true or false." };
  }

  return {
    fields: {
      title,
      url,
      description,
      course: course || "All Courses",
      isPublished: body.isPublished === true
    }
  };
}

// GET ALL EXAMS - ADMIN
router.get("/", async (req, res, next) => {
  try {
    const exams = await ExamLink.find().sort({ createdAt: -1 });

    res.json({ success: true, exams });
  } catch (error) {
    next(error);
  }
});

// CREATE EXAM
router.post("/", async (req, res, next) => {
  try {
    const result = validateExam(req.body);

    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.error
      });
    }

    const exam = await ExamLink.create(result.fields);

    res.status(201).json({
      success: true,
      message: "Exam link added successfully.",
      exam
    });
  } catch (error) {
    next(error);
  }
});

// UPDATE EXAM
router.put("/:id", async (req, res, next) => {
  try {
    const result = validateExam(req.body);

    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.error
      });
    }

    const exam = await ExamLink.findByIdAndUpdate(
      req.params.id,
      result.fields,
      { new: true, runValidators: true }
    );

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Exam link not found."
      });
    }

    res.json({
      success: true,
      message: "Exam link updated successfully.",
      exam
    });
  } catch (error) {
    next(error);
  }
});

// DELETE EXAM
router.delete("/:id", async (req, res, next) => {
  try {
    const exam = await ExamLink.findByIdAndDelete(req.params.id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Exam link not found."
      });
    }

    res.json({
      success: true,
      message: "Exam link deleted successfully."
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
