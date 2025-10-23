const mongoose = require("mongoose");

const systemSubSettingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  slug: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  file: {
    type: String,
  },
  link: {
    type: String,
  },
  detail: {
    type: String
  }
});

const systemSettingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["list", "file", "text", "number", 'json'],
      required: true,
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
    },
    file: {
      type: String,
    },
    subSetting: {
      type: [systemSubSettingSchema],
      default: [],
    },
  },
  { timestamps: true }
);

// Define a schema for the 'list' type

const systemSettingModel = mongoose.model("systemSetting", systemSettingSchema);
module.exports = systemSettingModel;
