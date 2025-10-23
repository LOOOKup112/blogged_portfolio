const mongoose = require("mongoose"); 
const Schema = mongoose.Schema;

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    body: {
      type: String,
      required: true,
    },
    thumbnail: {
      type: String,
      required: true,
    },
    tags: [
      String,
      // {
      //   type: mongoose.Schema.Types.ObjectId,
      //   required: true,
      //   ref: "businessSubCategory",
      // },
    ],
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    likes: [{ type: Schema.Types.ObjectId, ref: "user" }],
    views: {
      type: Number,
      default: 0,
    },
    category:{
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const blogModel = mongoose.model("blog", blogSchema);
module.exports = blogModel;
