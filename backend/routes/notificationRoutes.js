
const express = require("express");
const mongoose = require("mongoose");
const Notification = require("../models/Notification");

const router = express.Router();

function validateNotification(body) {
  const title = String(body.title || "").trim();
  const message = String(body.message || "").trim();
  const linkText = String(body.linkText || "").trim();
  const linkUrl = String(body.linkUrl || "").trim();

  if (!title || !message) {
    return "Title and message are required.";
  }

  if (title.length > 100 || message.length > 1000) {
    return "Title or message is too long.";
  }

  if (linkText.length > 40 || linkUrl.length > 500) {
    return "Button text or URL is too long.";
  }

  if (linkUrl) {
    try {
      const url = new URL(linkUrl);

      if (!["http:", "https:"].includes(url.protocol)) {
        return "Only HTTP and HTTPS links are allowed.";
      }
    } catch {
      return "Please enter a valid button URL.";
    }

    if (!linkText) {
      return "Button text is required when a URL is provided.";
    }
  }

  if (
    body.isActive !== undefined &&
    typeof body.isActive !== "boolean"
  ) {
    return "Publish status must be true or false.";
  }

  return null;
}

function notificationFields(body) {
  return {
    title: String(body.title).trim(),
    message: String(body.message).trim(),
    isActive: body.isActive === true
  };
}

// GET all notifications for admin
router.get("/", async (req, res, next) => {
  try {
    const notifications = await Notification.find()
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      notifications
    });
  } catch (error) {
    next(error);
  }
});

// CREATE notification
router.post("/", async (req, res, next) => {
  try {
    const errorMessage = validateNotification(req.body);

    if (errorMessage) {
      return res.status(400).json({
        success: false,
        message: errorMessage
      });
    }

    const notification = await Notification.create(
      notificationFields(req.body)
    );

    res.status(201).json({
      success: true,
      message: "Notification created successfully.",
      notification
    });
  } catch (error) {
    next(error);
  }
});

// EDIT notification / publish / deactivate
router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID."
      });
    }

    const errorMessage = validateNotification(req.body);

    if (errorMessage) {
      return res.status(400).json({
        success: false,
        message: errorMessage
      });
    }

    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { $set: notificationFields(req.body) },
      { new: true, runValidators: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found."
      });
    }

    res.json({
      success: true,
      message: "Notification updated successfully.",
      notification
    });
  } catch (error) {
    next(error);
  }
});

// DELETE notification
router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID."
      });
    }

    const notification = await Notification.findByIdAndDelete(
      req.params.id
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found."
      });
    }

    res.json({
      success: true,
      message: "Notification deleted successfully."
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
