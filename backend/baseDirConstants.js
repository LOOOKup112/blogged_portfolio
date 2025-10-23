const path = require('path')
const { BUCKET_INFO } = require('./constants')

const BASE_DIR_CONSTANTS = {
	BUCKET_KEY_FILE_NAME: path.join(__dirname, BUCKET_INFO.KEYFILENAME),
}

module.exports = { BASE_DIR_CONSTANTS }
