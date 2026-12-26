//Drawing of the board and of the tree, zoom and drag.
const BOARD = {width: 1020, height: 650, margin: 25};
const BOX = {width: 90, height: 34};
const CELL = {width: 105, height: 85};
const PADDING = 30;
const MIN_VIEW = {width: 600, height: 370}; //Keeps small families from being magnified too much
const MAX_ZOOM_IN = 200; //Smallest visible width

let canvas = SVG().addTo('#board').viewbox(0, 0, BOARD.width, BOARD.height);
let tree = canvas.nested().id('tree')
	.move(BOARD.margin+5, BOARD.margin+5)
	.size(BOARD.width-2*BOARD.margin-10, BOARD.height-2*BOARD.margin-10);
let background = tree.rect(0, 0).fill('#def262');
let content = tree.group();
let fitted; //View that shows the whole tree
let view; //Current view
drawBoard(canvas);

//Draw the frame around the family tree
function drawBoard(canvas){
	let {width, height, margin: m} = BOARD;
	let frame = canvas.group().css('pointer-events', 'none');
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

function drawTree(family){
	let {nodes, columns, generations} = layoutTree(family);
	content.clear();
	let branches = content.group();
	let boxes = content.group();

	for (let node of nodes) {
		node.children.forEach(child => drawBranch(branches, node, child));
		drawBox(boxes, node);
	}

	let width = (columns-1)*CELL.width + BOX.width + 2*PADDING;
	let height = (generations-1)*CELL.height + BOX.height + 2*PADDING;
	let left = -BOX.width/2 - PADDING;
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

function drawBox(parent, node){
	let {x, y} = center(node);
	let group = parent.group();
	group.element('title').words(`${node.name} ${node.surname}`.trim());
	group.rect(BOX.width, BOX.height).radius(10)
		.fill('#00ff00').stroke({width: 2, color: '#008000'})
		.center(x, y);

	let lines = [node.name, node.surname].filter(text => text !== '');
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
		.stroke({width: Math.max(4, 24-from.y*3), color: '#803300', linecap: 'round', linejoin: 'round'});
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

document.getElementById('zoom-in').addEventListener('click', () => zoom(1.3));
document.getElementById('zoom-out').addEventListener('click', () => zoom(1/1.3));
document.getElementById('fit').addEventListener('click', () => setView(fitted));

document.getElementById('file').addEventListener('change', async event => {
	let message = document.getElementById('message');
	let file = event.target.files[0];
	if (!file) return;
	message.textContent = '';
	try {
		drawTree(parseFamily(JSON.parse(await file.text())));
	} catch (error) {
		message.textContent = `Não foi possível abrir ${file.name}: ${error.message}`;
	}
	event.target.value = ''; //Allows opening the same file again after editing it
});

drawTree(parseFamily(FAMILY));
