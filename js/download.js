//Files made from the tree on the screen. Everything happens in the browser.
const PNG = {scale: 2, maxSide: 16384, maxArea: 64e6}; //Browsers fail with larger images

function saveFile(blob, name){
	let link = document.createElement('a');
	link.href = URL.createObjectURL(blob);
	link.download = name;
	link.click();
	setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

//"Antônio Silva" becomes "arvore-antonio-silva"
function fileName(family){
	let name = `${family.name} ${family.surname}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
		.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
	return `arvore-${name || 'familia'}`;
}

//Same format as the files that the page opens, without the unknown fields
function familyToJson(family){
	return JSON.stringify(family, (key, value) => value === null ? undefined : value, '\t');
}

//The whole tree in its real size, no matter the zoom, inside a frame of the right size
function treeToSvg(){
	let border = BOARD.margin+20; //Enough for the corners not to touch the boxes
	let width = fitted.width+2*border;
	let height = fitted.height+2*border;
	let picture = SVG().size(width, height).viewbox(0, 0, width, height);
	picture.rect(width, height).fill('#def262');

	let copy = content.node.cloneNode(true);
	copy.setAttribute('transform', `translate(${border-fitted.x} ${border-fitted.y})`);
	picture.node.append(copy);
	drawBoard(picture, width, height);
	//It fits in the empty space between the tree and the frame
	if (legend.visible()) drawLegend(picture, width/2, height-BOARD.margin-23, 1);

	//Private notes of SVG.js, which would make the file invalid
	for (let node of [picture.node, ...picture.node.querySelectorAll('*')]) {
		for (let {name} of [...node.attributes]) {
			if (name.startsWith('svgjs:')) node.removeAttribute(name);
		}
	}
	return {text: new XMLSerializer().serializeToString(picture.node), width, height};
}

function svgBlob(text){
	return new Blob([text], {type: 'image/svg+xml'});
}

//Returns {blob, scale}. The scale is smaller than PNG.scale for very large trees.
async function treeToPng(){
	let {text, width, height} = treeToSvg();
	let scale = Math.min(PNG.scale, PNG.maxSide/width, PNG.maxSide/height, Math.sqrt(PNG.maxArea/(width*height)));
	let url = URL.createObjectURL(svgBlob(text));
	try {
		let image = new Image();
		await new Promise((resolve, reject) => {
			image.onload = resolve;
			image.onerror = () => reject(new Error('o navegador não conseguiu desenhar a imagem'));
			image.src = url;
		});
		let bitmap = document.createElement('canvas');
		bitmap.width = Math.floor(width*scale);
		bitmap.height = Math.floor(height*scale);
		bitmap.getContext('2d').drawImage(image, 0, 0, bitmap.width, bitmap.height);
		let blob = await new Promise(resolve => bitmap.toBlob(resolve, 'image/png'));
		if (!blob) throw new Error('a imagem é grande demais para este navegador');
		return {blob, scale};
	} finally {
		URL.revokeObjectURL(url);
	}
}
