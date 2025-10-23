const express = require('express')
const { Authentication } = require('../../middlewares/authentication')
const {
	createSystemSetting,
	getAllSystemSetting,
	updateSystemSetting,
	deleteSystemSetting,
	getParticularSetting,
	createSubSetting,
	updateSubSetting,
	deleteSubSetting,
} = require('./controller')

const { checkPaginationParamsNGetConditions } = require('../../middlewares/checkGetConditions')
const { trackUploadedFiles } = require('../../middlewares/fileTracker')

const router = express.Router()
const upload = require('./../../middlewares/uploader')('image', 'setting')

router
	.route('/')
	.post(
	trackUploadedFiles, 
	upload.fields([
				{ name: 'file', maxCount: 1 },
	]),
	Authentication.verifyToken,
	Authentication.authenticateUser,
	createSystemSetting
)
.get(checkPaginationParamsNGetConditions, getAllSystemSetting)

router.route('/subsetting').post(
	trackUploadedFiles,
	upload.fields([
				{ name: 'file', maxCount: 1 },
	]),
	Authentication.verifyToken,
	Authentication.authenticateUser,
	createSubSetting
)

router
	.route('/subsetting/:id')
	.put(
		trackUploadedFiles,
		upload.fields([
					{ name: 'file', maxCount: 1 },
		])
		,Authentication.verifyToken,
		Authentication.authenticateUser,
		updateSubSetting
	)
	.delete(Authentication.verifyToken, Authentication.authenticateUser, deleteSubSetting)
	.get(Authentication.verifyToken, Authentication.authenticateUser, getParticularSetting)

router
	.route('/:id')
	.get(Authentication.verifyToken, Authentication.authenticateUser, getParticularSetting)
	.put(
		trackUploadedFiles,
		upload.fields([
					{ name: 'file', maxCount: 1 },
		]),
		Authentication.verifyToken,
		Authentication.authenticateUser,
		updateSystemSetting
	)
	.delete(Authentication.verifyToken, Authentication.authenticateUser, deleteSystemSetting)

module.exports = router
