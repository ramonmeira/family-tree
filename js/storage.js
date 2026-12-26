//Keeps the last family and the heirs option in this browser. Nothing is sent anywhere.
const STORAGE_KEY = 'family-tree:family';
const HEIRS_KEY = 'family-tree:heirs';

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

function saveHeirsOption(checked){
	try {
		localStorage.setItem(HEIRS_KEY, checked ? '1' : '0');
	} catch {
		//Not worth a warning: only the option is lost
	}
}

function loadHeirsOption(){
	try {
		return localStorage.getItem(HEIRS_KEY) === '1';
	} catch {
		return false;
	}
}
