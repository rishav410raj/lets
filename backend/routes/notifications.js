const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");

// GET active notifications for homepage
router.get("/", async (req, res) => {
  try {
    const notifications = await Notification.find({
      isActive: true
    })
      .sort({ createdAt: -1 })
      .select("title message linkText linkUrl createdAt");

    res.status(200).json({
      success: true,
      notifications
    });
  } catch (error) {
    console.error("Notification fetch error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch notifications"
    });
  }
});

module.exports = router;