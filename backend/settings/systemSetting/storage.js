const multer = require("multer");
const path = require("path");
const system_setting_file_storage = multer.diskStorage({
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
  destination: function (req, file, cb) {
    cb(null, path.join(process.cwd(), "uploads/images/system-setting"));
  },
});
module.exports = system_setting_file_storage;
