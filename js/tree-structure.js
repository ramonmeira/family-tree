//Data and positions of the tree. Nothing here draws or touches the page.

//Check a family and return a clean copy: {name, surname, sex, birth, alive, children}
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
	let sex = person.sex ?? null;
	if (sex !== null && sex !== 'M' && sex !== 'F') {
		throw new Error(`${path}: "sex" deve ser "M" ou "F"`);
	}
	let birth = person.birth ?? null;
	if (birth !== null && !Number.isInteger(birth)) {
		throw new Error(`${path}: "birth" deve ser o ano, como 1950`);
	}
	let alive = person.alive ?? true;
	if (typeof alive !== 'boolean') {
		throw new Error(`${path}: "alive" deve ser true ou false`);
	}
	let children = person.children ?? [];
	if (!Array.isArray(children)) {
		throw new Error(`${path}: "children" deve ser uma lista`);
	}
	return {
		name: person.name.trim(),
		surname: surname.trim(),
		sex,
		birth,
		alive,
		children: children.map((child, i) => parseFamily(child, `${path} > filho ${i+1}`))
	};
}

//Brothers and sisters in the order they inherit: sons from the oldest, then daughters.
//People without a known sex are left out.
function sortHeirs(children){
	return ['M', 'F'].flatMap(sex => {
		let group = children.filter(child => child.sex === sex);
		//Ages can only be compared if all are known. Otherwise the order of the list counts.
		if (group.some(child => child.birth === null)) return group;
		return group.sort((a, b) => a.birth-b.birth);
	});
}

//The heir is the oldest son or, without sons, the oldest daughter.
//Returns undefined when nobody has a known sex.
function findHeir(children){
	return sortHeirs(children)[0];
}

//The line of succession of a person, in order, including the dead. All the descendants of
//an heir come before the next brother or sister.
function listSuccession(person){
	return sortHeirs(person.children)
		.flatMap(child => [{person: child, parent: person}, ...listSuccession(child)]);
}

//Position everyone on a grid: y is the generation, x is the column, starting at 0.
//With heirs, each heir stays exactly above the parent.
function layoutTree(root, heirs = false){
	let tree = heirs ? placeAroundHeir(root) : placeInOrder(root);
	let nodes = [];

	//Up to here x is the distance to the parent, and now it becomes the column
	function collect(node, x, y){
		node.x += x;
		node.y = y;
		nodes.push(node);
		node.children.forEach(child => collect(child, node.x, y+1));
	}
	collect(tree.node, -Math.min(...tree.left), 0);

	return {
		nodes,
		columns: Math.max(...tree.right)-Math.min(...tree.left)+1,
		generations: tree.left.length
	};
}

/*
A placed subtree is {node, left, right}. The lists have the smallest and the
largest x of each generation, measured from the node of the subtree.
*/

function makeNode(person, children){
	return {
		name: person.name, surname: person.surname, sex: person.sex, birth: person.birth, alive: person.alive,
		x: 0, y: 0, heir: false, children
	};
}

//Children in the order of the list, each subtree in its own columns, and parents centered over them
function placeInOrder(person){
	return joinSideBySide(person, person.children.map(placeInOrder));
}

function joinSideBySide(person, subtrees){
	let end = 0;
	for (let subtree of subtrees) {
		subtree.node.x = end-Math.min(...subtree.left);
		end = subtree.node.x+Math.max(...subtree.right)+1;
	}
	if (subtrees.length > 0) {
		let middle = (subtrees[0].node.x+subtrees[subtrees.length-1].node.x)/2;
		subtrees.forEach(subtree => subtree.node.x -= middle);
	}
	return join(person, subtrees);
}

function join(person, subtrees){
	let outline = subtrees.reduce(addOutline, {left: [], right: []});
	return {
		node: makeNode(person, subtrees.map(subtree => subtree.node)),
		left: [0, ...outline.left],
		right: [0, ...outline.right]
	};
}

//Outline of a group after adding a subtree at its x
function addOutline({left, right}, subtree){
	let x = subtree.node.x;
	let length = Math.max(left.length, subtree.left.length);
	let generations = Array.from({length}, (_, i) => i);
	return {
		left: generations.map(i => Math.min(left[i] ?? Infinity, (subtree.left[i] ?? Infinity)+x)),
		right: generations.map(i => Math.max(right[i] ?? -Infinity, (subtree.right[i] ?? -Infinity)+x))
	};
}

//The heir goes above the parent, and the others fill both sides, keeping them balanced
function placeAroundHeir(person){
	let heir = findHeir(person.children);
	let subtrees = person.children.map(placeAroundHeir);
	if (!heir) return joinSideBySide(person, subtrees);

	let center = subtrees[person.children.indexOf(heir)];
	center.node.heir = true;
	let outline = addOutline({left: [], right: []}, center);
	let count = {left: 0, right: 0};
	let width = subtree => Math.max(...subtree.right)-Math.min(...subtree.left);

	//The widest first, because the small ones are better at evening out the sides
	let others = subtrees.filter(subtree => subtree !== center).sort((a, b) => width(b)-width(a));
	for (let subtree of others) {
		//Closest free position on each side, comparing generation by generation
		let distance = {left: -Infinity, right: -Infinity};
		for (let i = 0; i < Math.min(subtree.left.length, outline.left.length); i++) {
			distance.left = Math.max(distance.left, subtree.right[i]-outline.left[i]+1);
			distance.right = Math.max(distance.right, outline.right[i]-subtree.left[i]+1);
		}
		let reach = {
			left: Math.max(-Math.min(...outline.left), distance.left-Math.min(...subtree.left)),
			right: Math.max(Math.max(...outline.right), distance.right+Math.max(...subtree.right))
		};
		let side = reach.left !== reach.right
			? (reach.left < reach.right ? 'left' : 'right')
			: (count.left <= count.right ? 'left' : 'right');
		count[side]++;
		subtree.node.x = side === 'left' ? -distance.left : distance.right;
		outline = addOutline(outline, subtree);
	}
	return join(person, subtrees);
}
