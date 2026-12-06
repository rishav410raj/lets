
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },
    linkText: {
      type: String,
      trim: true,
      maxlength: 40,
      default: ""
    },
    linkUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },
    isActive: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Notification", notificationSchema);
