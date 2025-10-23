const trackUploadedFiles = async (req, res, next) => {
	req.uploadedFiles = []
	next()
}

const registerUploadedFiles = async (req, res, next) => {
	if (req.files) {
		Object.keys(req.files).forEach(key => {
			req.uploadedFiles.push(...req.files[key])
		})
	}
	next()
}

const registerUploadedFilesURL = async (req, res, next) => {
	if (req.files) {
		if (req.files instanceof Array) {
			req.uploadedFiles.push(...req.files.map(f => f.path))
		} else {
			Object.keys(req.files).forEach(key => {
				if (req.files[key] instanceof Array) {
					req.uploadedFiles.push(...req.files[key].map(f => f.path))
				} else if (req.files[key] instanceof Object) {
					req.uploadedFiles.push(req.files[key].path)
				}
			})
		}
	} else if (req.file) {
		req.uploadedFiles.push(req.file.path)
	}
	next()
}
module.exports = { trackUploadedFiles, registerUploadedFiles, registerUploadedFilesURL }
