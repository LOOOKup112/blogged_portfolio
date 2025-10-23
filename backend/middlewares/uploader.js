const multer = require("multer")
const path = require("path");
var multerGoogleStorage = require('multer-cloud-storage');
const { BUCKET_INFO } = require("../constants");
const { generateFilename } = require("../utils/files");

const blog_file_storage = multer.diskStorage({
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
  destination: function (req, file, cb) {
    cb(null, path.join(process.cwd(), "uploads/images/profile"));
  },
});


function imageFilter(req, file, cb) {
  var mime_type = file.mimetype.split("/")[0]
  if (mime_type === "image") {
    cb(null, true)
  } else {
    req.fileTypeError = true
    cb(null, false)
  }
}

function fileSizeFilter(req, file, cb) {
  // var mime_type = file.mimetype.split('/')[0];
  if (file.size > 209) {
    cb(null, true)
  } else {
    req.fileSizeError = true
    cb(null, false)
  }
}

function getStorageObject(directory) {
	const storageObject = {
		bucket: BUCKET_INFO.BUCKET_NAME,
		projectId: BUCKET_INFO.PROJECT_ID,
		keyFilename: BUCKET_INFO.KEYFILENAME,
		autoRetry: true,
		destination: directory,
		filename: (req, file, cb) => {
			cb(null, `${generateFilename(file)}`)
		},
		uniformBucketLevelAccess: true,
	}
	return storageObject
}

module.exports = function (filterType, path) {

  const MAP_FILTER = {
    image: imageFilter,
    size: fileSizeFilter,
  }

  const upload = multer({
    storage: multerGoogleStorage.storageEngine(getStorageObject(path)),
    fileFilter: MAP_FILTER[filterType],
  })

  return upload
}
