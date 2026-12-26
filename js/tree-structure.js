//Data and positions of the tree. Nothing here draws or touches the page.

//Check a family and return a clean copy: {name, surname, children}
function parseFamily(person, path = 'raiz'){
	if (person === null || typeof person !== 'object' || Array.isArray(person)) {
		throw new Error(`${path}: a pessoa deve ser um objeto`);
	}
	if (typeof person.name !== 'string' || person.name.trim() === '') {
		throw new Error(`${path}: falta o campo "name"`);
	}
	let surname = person.surname ?? '';
	if (typeof surname !== 'string') {
		throw new Error(`${path}: "surname" deve ser um texto`);
	}
	let children = person.children ?? [];
	if (!Array.isArray(children)) {
		throw new Error(`${path}: "children" deve ser uma lista`);
	}
	return {
		name: person.name.trim(),
		surname: surname.trim(),
		children: children.map((child, i) => parseFamily(child, `${path} > filho ${i+1}`))
	};
}

//Position everyone on a grid: y is the generation, x is the column.
//Each person without children takes a new column, and parents stay
//centered over their children, so boxes never overlap.
function layoutTree(root){
	let nodes = [];
	let columns = 0;
	let generations = 0;

	function place(person, y){
		let children = person.children.map(child => place(child, y+1));
		let x = children.length > 0
			? (children[0].x + children[children.length-1].x)/2
			: columns++;
		let node = {name: person.name, surname: person.surname, x, y, children};
		generations = Math.max(generations, y+1);
		nodes.push(node);
		return node;
	}

	place(root, 0);
	return {nodes, columns, generations};
}
