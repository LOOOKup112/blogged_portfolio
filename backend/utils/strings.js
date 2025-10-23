function slugifyField(text) {
	return text
		? text/* eslint-disable no-useless-escape */
				.replace(/[`~!@#$%^&*()_\-+=\[\]{};:'"\\|\/,.<>?\s]/g, ' ')
				.toLowerCase()
				.replace(/^\s+|\s+$/gm, '')
				.replace(/\s+/g, '-')
		: ''
}

function JSONParser(data){
	return typeof data === 'string'? JSON.parse(data) :data
}
module.exports= {slugifyField, JSONParser}