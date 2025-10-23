const { BUCKET_INFO } = require('../constants')
const { Storage } = require('@google-cloud/storage')
const { BASE_DIR_CONSTANTS } = require('../baseDirConstants')
const { getContentType } = require('../utils/files')

async function fileDistributor(req, res, next) {
	try {
		const bucketName = BUCKET_INFO.BUCKET_NAME // Replace with your GCP bucket name
		const filePath = `${req.params.category}/${req.params.fileName}`
		const storage = new Storage({
			projectId: BUCKET_INFO.PROJECT_ID,
			keyFilename: BASE_DIR_CONSTANTS.BUCKET_KEY_FILE_NAME, // Replace with the path to your service account key file
		})
		const file = storage.bucket(bucketName).file(filePath)
		const remoteReadStream = file.createReadStream()
		const contentType = getContentType(req.params.fileName)
		res.status(200).set({
			'Content-Type': contentType || 'application/octet-stream', // Use 'application/octet-stream' if content type cannot be determined
		})
		remoteReadStream.pipe(res)
	} catch (error) {
		next('Internal Server Error')
	}
}

module.exports = { fileDistributor }
