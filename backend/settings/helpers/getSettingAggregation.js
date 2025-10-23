const mongoose = require("mongoose");
var MongooseObjectId = require('mongoose').Types.ObjectId

function systemSettingSummaryAggregation() {
	return [
		{
			$group: {
				_id: null,
				total: { $sum: 1 },
			},
		},
		{
			$project: {
				_id: 0,
				total: 1,
			},
		},
	]
}

function getParticularSettingAggregation(idArg) {
	let id = idArg
	const isValidId = MongooseObjectId.isValid(id)

	if (isValidId) {
		id = new mongoose.Types.ObjectId(idArg)
	}
	return [
		{
			$match: {
				$or: [
					{
						_id: id,
					},
					{
						slug: id,
					},
				],
			},
		},
		{
			$replaceRoot: {
				newRoot: {
					_id: '$_id',
					title: '$title',
					slug: '$slug',
					description: '$description',
					mode: '$mode',
					type: '$type',
					value: {
						$ifNull: ['$value', null],
					},
					file: {
						$ifNull: ['$file', null],
					},
					subSetting: '$subSetting',
					UIComponent: '$UIComponent',
				},
			},
		},
	]
}

function UISettingSummaryAggregation() {
	return systemSettingSummaryAggregation()
}
module.exports = { systemSettingSummaryAggregation, getParticularSettingAggregation, UISettingSummaryAggregation }
