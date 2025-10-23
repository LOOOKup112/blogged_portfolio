const dotenv = require('dotenv');
dotenv.config();


const uploaderMimeType = {
	jpg: 'jpg',
	jpeg: 'jpeg',
	svg: 'svg',
	['svg+xml']: 'svg',
	png: 'png',
	webp: 'webp',
	gif: 'gif',
}

const dataType = {
	get emptyObject() {
		return {}
	},
	get emptyArray() {
		return []
	},
	get nullValue() {
		return null
	},
	get undefinedValue() {
		return undefined
	},
}

const BUCKET_INFO = {
	BUCKET_NAME: process.env.BUCKET_NAME,
	PROJECT_ID: process.env.PROJECT_ID,
	KEYFILENAME: process.env.BUCKET_KEYFILENAME,
	BUCKET_BASE_URL: process.env.PROJECT_ID,
}


module.exports = {
  BUCKET_INFO,
	uploaderMimeType,
	dataType
}
