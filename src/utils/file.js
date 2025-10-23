import { FILE_URL } from "../constants"

export function completeFileLink(filePath) {
	if (filePath?.startsWith('https://') || filePath?.startsWith('http://') || filePath?.startsWith('/')) {
		return filePath // If filePath already starts with http:// or https://, or '/' return it as is
	} else {
		return `${FILE_URL}${filePath}` // Otherwise, prepend FILE_URL to filePath
	}
}

export function getSetting (settings = [], slug) {
	return settings.find(s => s.slug === slug)
}
