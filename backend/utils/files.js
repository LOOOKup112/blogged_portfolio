const path = require('path')
const { Storage } = require('@google-cloud/storage')
const {
	dataType: { nullValue },
	uploaderMimeType,
} = require('./../constants/index')
const { BUCKET_INFO } = require('../constants')
const { BASE_DIR_CONSTANTS } = require('./../baseDirConstants')
const { slugifyField } = require('./strings')

/**
 * Extracts file information from the request object.
 *
 * @param {object} req - The request object containing files, protocol, and headers.
 * @param {object} constraints - The constraints object specifying which files to include and their indices.
 * @param {string} accessOrigin - The  directory from which file can be extracted
 * @returns {object} - An object containing file information based on the constraints.
 *
 * @example
 * // Extract all files with default access origin:
 * const extractedFiles = extractFiles(req, { profileImage: 'all' }, 'business');
 *
 * @example
 * // Extract specific file with custom access origin:
 * const extractedFiles = extractFiles(req, { profileImage: 0 }, 'user');
 * extract files returns actual files with default uploaded names as a key,
 * so constraints object KEY and default uploaded KEY should match
 */
function extractFiles(req, constraints) {
	const { files } = req
	let fileStructure = {}
	if (files) {
		const keys = Object.keys(files).filter(f => {
			// Key must  be of string type and [{fieldname:something...},{},{}] object.keys has '0','1' as key for array of objects
			// so parseInt must be string
			return isNaN(parseInt(f))
		})
		// ['photos']
		// ['photos','coverImages']
		// fileStructure = {photos:[string,string,string]}
		// If the file is in Object
		if (keys.length) {
			keys.map(fileName => {
				if (!constraints || constraints[fileName] === `all`) {
					fileStructure[fileName] = files[fileName].map(item => item.path)
				} else {
					fileStructure[fileName] = files[fileName][constraints[fileName]].path
				}
			})
		} else if (Array.isArray(files)) {
			// If the file is in array
			fileStructure[files[0]['fieldname']] = files.map(f => f.path)
		}
	}
	return fileStructure
}

function completeFilePath(path) {
	return `${BUCKET_INFO.BUCKET_BASE_URL}/${path}`
}

function assignFiles(data, extractedFiles) {
	Object.keys(extractedFiles).map(file => {
		data[file] = extractedFiles[file]
	})
}

function getContentType(fileName) {
	const extname = path.extname(fileName).toLowerCase()
	switch (extname) {
		case '.jpg':
		case '.jpeg':
			return 'image/jpeg'
		case '.png':
			return 'image/png'
		case '.webp':
			return 'image/webp'
		case '.gif':
			return 'image/gif'
		case '.avif':
			return 'image/avif'
		case '.svg':
			return 'image/svg+xml' //svg is itself incomplete without +xml, leads error on serving without +xml
		// Add more cases as needed for other file types
		default:
			return null // Return null if content type cannot be determined
	}
}

function extractPathFromURL(url) {
	return url.split('/file/')[1]
}

const deleteFile = async path => {
	try {
		const storage = new Storage({ keyFilename: BASE_DIR_CONSTANTS.BUCKET_KEY_FILE_NAME })
		const bucket = storage.bucket(BUCKET_INFO.BUCKET_NAME)
		if (Array.isArray(path)) {
			if (!path.length) return 'No any items to delete'
			await Promise.all(
				path.map(fp => {
					return fp && bucket.file(fp).delete()
				})
			)
		} else if (path) {
			const file = bucket.file(path)
			await file.delete()
		}
		return `Deletion successful`
	} catch (error) {
		throw ('ERROR:', error)
	}
}

const generateFilename = file => {
	return `${Date.now()}-${slugifyField(file.originalname.split('.')[0])}.${
		uploaderMimeType[file.mimetype.split('/')[1]] || file.mimetype.split('/')[1]
	}`
}

const uploadFile = async (files, destinationFolder = '') => {
	try {
		const storage = new Storage({ keyFilename: BASE_DIR_CONSTANTS.BUCKET_KEY_FILE_NAME })
		const bucket = storage.bucket(BUCKET_INFO.BUCKET_NAME)
		let uploadPromises
		let path = []

		if (Array.isArray(files)) {
			if (!files.length) return 'No files to upload'
			uploadPromises = files.map(async file => {
				if (!file) return null

				const destination = `${destinationFolder}/${generateFilename(file)}`
				await bucket.file(destination).save(file.buffer, {
					contentType: file.mimetype,
					public: true,
				})

				// Generate the public URL for the uploaded file
				path.push(destination)
			})
			await Promise.all(uploadPromises)
		} else {
			const destination = `${destinationFolder}/${generateFilename(files)}`
			await bucket.file(destination).save(files.buffer, {
				contentType: files.mimetype,
			})
			path = destination
		}
		return path
	} catch (error) {
		throw new Error(error)
	}
}

/**
 * @param {object} req - the default request object
 * @param {object} data - the data from req.body
 * @param {object} options - {attachmentKey:string, constraints:object}
 * attachmentKey can be any attachment key that you want to attach for files that you want
 * constraints object should match with default uploaded key to apply constraints
 * @example
 * { profileImage: 0 } if you just want 0th item of profileImage - uploaded key for profileImage or { profileImage: 'all } if you want all images of profileImage
 * { profileImage: 1 } if you want 1st item of profileImage - uploaded key for profileImage
 **/
const handleFileAttachment = (req, data, options) => {
	if (req.files) {
		if (typeof req.files === 'object' && options.attachmentKey) {
			if (Array.isArray(req.files) && !req.files.length) return data
			// fileStructure is object type - {photos:string[]} or {photos:string[], profileImage:string[],.....}
			// It has key of default uploaded key also constraints key if mentioned in argument
			const fileStructure = extractFiles(req, options.constraints ? options.constraints : nullValue)
			// fileStructure is {key:value} {photos:string[]}
			// attachmentKey should be mapper in object: {'photos':'Photo','profileImage':'ProfileImage'}
			Object.keys(fileStructure).map(fileKey => (data[options.attachmentKey[fileKey]] = fileStructure[fileKey]))
			return data
		}
	}
	// For single file, constraints is single attachment key
	else if (req.file) {
		if (typeof req.file === 'object' && options.attachmentKey) {
			data[options.attachmentKey] = req.file.path
		}
	}
	return data
}

async function handleFileDetachment(toDeleteFiles) {
	if (toDeleteFiles && Array.isArray(toDeleteFiles)) {
		return deleteFile(toDeleteFiles)
	}
	throw 'Empty toDeleteFiles array or mismatched type'
}

function parseKeyFromBody(data, toParseKey) {
	if (data[toParseKey] && !Array.isArray(data[toParseKey])) {
		try {
			let validJsonStr = data[toParseKey].replace(/'/g, '"')
			data[toParseKey] = JSON.parse(validJsonStr)
		} catch (e) {
			throw ('Error parsing toDeleteFiles:', e)
		}
	}
	return data
}
module.exports = {
	extractFiles,
	assignFiles,
	completeFilePath,
	getContentType,
	deleteFile,
	extractPathFromURL,
	handleFileAttachment,
	handleFileDetachment,
	parseKeyFromBody,
	uploadFile,
	generateFilename,
}
