//Keeps the last family in this browser. Nothing is sent anywhere.
const STORAGE_KEY = 'family-tree:family';

//Returns false when the browser does not allow saving or has no space left
function saveFamily(family){
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(family));
		return true;
	} catch {
		return false;
	}
}

//Returns null when there is nothing saved. Throws if the saved data cannot be used.
function loadFamily(){
	let saved;
	try {
		saved = localStorage.getItem(STORAGE_KEY);
	} catch {
		return null; //Storage blocked by the browser
	}
	return saved === null ? null : parseFamily(JSON.parse(saved));
}

function forgetFamily(){
	try {
		localStorage.removeItem(STORAGE_KEY);
	} catch {
		//Storage blocked by the browser: there is nothing to forget
	}
}
