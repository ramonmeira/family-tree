//Drawing of the board and of the tree, zoom and drag.
const BOARD = {width: 1020, height: 650, margin: 25};
const BOX = {width: 90, height: 44};
const CELL = {width: 105, height: 95};
const PADDING = 30;
const MIN_VIEW = {width: 600, height: 370}; //Keeps small families from being magnified too much
const MAX_ZOOM_IN = 200; //Smallest visible width

let canvas = SVG().addTo('#board').viewbox(0, 0, BOARD.width, BOARD.height);
let tree = canvas.nested().id('tree')
	.move(BOARD.margin+5, BOARD.margin+5);
let background = tree.rect(0, 0).fill('#def262');
let content = tree.group();
let fitted; //View that shows the whole tree
let view; //Current view
drawBoard(canvas, BOARD.width, BOARD.height);
let legend = drawLegend(canvas, BOARD.width/2, BOARD.height-BOARD.margin-22, 1.3);

//Draw the frame around the family tree
function drawBoard(parent, width, height){
	let m = BOARD.margin;
	let frame = parent.group().css('pointer-events', 'none');
	let line = (...points) => frame.line(...points).stroke({width: 2, color: 'black'});

	line(2*m, m, width-2*m, m);
	line(2*m, height-m, width-2*m, height-m);
	line(m, 2*m, m, height-2*m);
	line(width-m, 2*m, width-m, height-2*m);

	//The corners are the same two lines, mirrored
	for (let x of [v => v, v => width-v]) {
		for (let y of [v => v, v => height-v]) {
			line(x(m), y(3*m), x(3.5*m), y(m/2));
			line(x(m/2), y(4.5*m), x(4*m), y(m));
		}
	}
}

//Explains the highlight of the heirs. The point is the center of the legend.
function drawLegend(parent, x, y, scale){
	let group = parent.group().attr('transform', `translate(${x} ${y}) scale(${scale})`);
	group.rect(480, 20).radius(8).center(0, 0).fill('#ffc400').stroke({width: 2, color: '#803300'});
	group.plain('★ Filho homem mais velho de cada família ou, sem filhos homens, a filha mais velha.')
		.fill('black').attr({
			x: 0, y: 0, 'font-size': 11, 'font-family': 'sans-serif',
			'text-anchor': 'middle', 'dominant-baseline': 'central'
		});
	return group;
}

//The tree uses the space inside the frame, except for the legend
function showLegend(visible){
	visible ? legend.show() : legend.hide();
	tree.size(BOARD.width-2*BOARD.margin-10, BOARD.height-2*BOARD.margin-10-(visible ? 38 : 0));
}

//With heirs, the heir of each family is centered and highlighted
function drawTree(family, heirs = false){
	let {nodes, columns, generations} = layoutTree(family, heirs);
	showLegend(heirs);
	content.clear();
	let branches = content.group();
	let boxes = content.group();

	for (let node of nodes) {
		//The branch of the heir comes last, to stay over the others
		node.children.toSorted((a, b) => a.heir-b.heir)
			.forEach(child => drawBranch(branches, node, child));
		drawBox(boxes, node);
	}

	//The line of heirs stays in the middle of the frame, even when one side is wider
	let first = 0;
	let last = columns-1;
	if (heirs) {
		let trunk = nodes[0].x;
		let side = Math.max(trunk, last-trunk);
		first = trunk-side;
		last = trunk+side;
	}

	let width = (last-first)*CELL.width + BOX.width + 2*PADDING;
	let height = (generations-1)*CELL.height + BOX.height + 2*PADDING;
	let left = first*CELL.width - BOX.width/2 - PADDING;
	let top = BOX.height/2 + PADDING - height;
	let w = Math.max(width, MIN_VIEW.width);
	let h = Math.max(height, MIN_VIEW.height);
	fitted = {x: left-(w-width)/2, y: top-(h-height)/2, width: w, height: h};
	setView(fitted);
}

//Center of a person's box. The oldest generation is at the bottom.
function center(node){
	return {x: node.x*CELL.width, y: -node.y*CELL.height};
}

//The dead are gray. Their heirs still have the border of the line of heirs.
function boxColors({alive, heir}){
	let fill = heir ? '#ffc400' : '#00ff00';
	let stroke = heir ? '#803300' : '#008000';
	if (!alive) {
		fill = '#b8b8b8';
		if (!heir) stroke = '#666666';
	}
	return {fill, stroke};
}

function drawBox(parent, node){
	let {x, y} = center(node);
	let colors = boxColors(node);
	let group = parent.group();
	group.element('title').words(`${node.name} ${node.surname}`.trim()
		+ (node.birth === null ? '' : `, ${node.birth}`)
		+ (node.alive ? '' : `, ${node.sex === 'F' ? 'falecida' : 'falecido'}`)
		+ (node.heir ? ' (linha de herança)' : ''));
	group.rect(BOX.width, BOX.height).radius(10)
		.fill(colors.fill).stroke({width: node.heir ? 3 : 2, color: colors.stroke})
		.center(x, y);

	let lastLine = [node.heir ? '★' : '', node.birth ?? '', node.alive ? '' : '💀']
		.filter(text => text !== '').join(' ');
	let lines = [node.name, node.surname, lastLine].filter(text => text !== '');
	lines.forEach((text, i) => {
		group.plain(shorten(text)).fill('black').attr({
			x: x,
			y: y + (i-(lines.length-1)/2)*13,
			'font-size': 11,
			'font-family': 'sans-serif',
			'text-anchor': 'middle',
			'dominant-baseline': 'central'
		});
	});
}

function shorten(text){
	let letters = Array.from(text);
	return letters.length > 13 ? letters.slice(0, 12).join('')+'…' : text;
}

function drawBranch(parent, from, to){
	let a = center(from);
	let b = center(to);
	let start = a.y-BOX.height/2;
	parent.path(`M${a.x},${start} C${a.x},${start-30} ${b.x},${b.y+BOX.height/2+30} ${b.x},${b.y}`)
		.fill('none')
		.stroke({width: Math.max(4, 24-from.y*3), color: to.heir ? '#4d1f00' : '#803300', linecap: 'round', linejoin: 'round'});
}

function setView(next){
	view = {...next};
	tree.viewbox(view.x, view.y, view.width, view.height);
	//Larger than the view, so that the empty area can be dragged too
	background.move(view.x-view.width*5, view.y-view.height*5).size(view.width*11, view.height*11);
}

//Zoom keeping the given point still. A factor above 1 moves closer.
function zoom(factor, point = {x: view.x+view.width/2, y: view.y+view.height/2}){
	let width = Math.min(Math.max(view.width/factor, MAX_ZOOM_IN), fitted.width*2);
	let scale = width/view.width;
	setView({
		x: point.x-(point.x-view.x)*scale,
		y: point.y-(point.y-view.y)*scale,
		width: width,
		height: view.height*scale
	});
}

//Mouse position in the coordinates of the tree
function treePoint(event){
	return new DOMPoint(event.clientX, event.clientY).matrixTransform(content.node.getScreenCTM().inverse());
}

let grabbed = null;

tree.node.addEventListener('pointerdown', event => {
	if (event.button !== 0 || grabbed) return;
	grabbed = {id: event.pointerId, point: treePoint(event)};
	tree.node.setPointerCapture(event.pointerId);
	tree.addClass('dragging');
});

tree.node.addEventListener('pointermove', event => {
	if (!grabbed || grabbed.id !== event.pointerId) return;
	let point = treePoint(event);
	setView({...view, x: view.x+grabbed.point.x-point.x, y: view.y+grabbed.point.y-point.y});
});

for (let type of ['pointerup', 'pointercancel']) {
	tree.node.addEventListener(type, event => {
		if (!grabbed || grabbed.id !== event.pointerId) return;
		grabbed = null;
		tree.removeClass('dragging');
	});
}

tree.node.addEventListener('wheel', event => {
	event.preventDefault();
	if (event.deltaY !== 0) zoom(event.deltaY < 0 ? 1.15 : 1/1.15, treePoint(event));
}, {passive: false});
