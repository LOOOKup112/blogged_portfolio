const { ObjectId } = require('mongodb')

const idParams = ['_id']

function normalizeGETConditionToQuery(getConditions = {}, exactMatchConditionKeys) {
	const getConditionKeys = Object.keys(getConditions)
	const regexMatchQuery = getConditionKeys
		.filter(key => !exactMatchConditionKeys.includes(key))
		.map(key => {
			return Object.assign({}, { [key]: { $regex: `${getConditions[key]}`, $options: 'i' } })
		})
	const conditionExactMatchQuery = {}
	getConditionKeys
		.filter(key => exactMatchConditionKeys.includes(key))
		.map(key => {
			conditionExactMatchQuery[key] = idParams.includes(key) ? ObjectId(getConditions[key]) : getConditions[key]
		})
	return { regexMatchQuery, conditionExactMatchQuery }
}

function appendGETConditionToCondition(normalized, condition) {
	if (normalized && normalized.length) {
		condition[`$and`] = normalized
	}
	return condition
}

function appendExactMatchCondition(conditionExactMatchQuery, condition) {
	for (const key in conditionExactMatchQuery) {
		if (Object.prototype.hasOwnProperty.call(conditionExactMatchQuery, key)) {
			condition[key] = conditionExactMatchQuery[key]
		}
	}
	return condition
}

module.exports = {
	normalizeGETConditionToQuery,
	appendGETConditionToCondition,
	appendExactMatchCondition,
}
