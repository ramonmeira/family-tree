//Side menu: random trees, files, saving, downloads, zoom, and showing or hiding the menu itself
const field = id => document.getElementById(id);
let currentFamily;

function showMessage(text, isError = false){
	field('message').textContent = text;
	field('message').classList.toggle('error', isError);
}

function countWithoutSex(person){
	return person.children.reduce((total, child) => total+(child.sex === null ? 1 : 0)+countWithoutSex(child), 0);
}

function countDescendants(person){
	return person.children.reduce((total, child) => total+1+countDescendants(child), 0);
}

function fullName(person){
	return `${person.name} ${person.surname}`.trim();
}

function showSuccession(family){
	let visible = field('show-succession').checked;
	field('succession').hidden = !visible;
	if (!visible) return;

	//The dead leave the list, but their descendants keep the place
	let line = listSuccession(family);
	let heirs = line.filter(({person}) => person.alive);
	field('succession-title').textContent = `Sucessão de ${fullName(family)}`;
	field('succession-list').replaceChildren(...heirs.map(({person, parent}) => {
		let item = document.createElement('li');
		let details = document.createElement('small');
		details.textContent = `${person.sex === 'M' ? 'filho' : 'filha'} de ${fullName(parent)}`;
		item.append(fullName(person) + (person.birth === null ? '' : `, ${person.birth}`), details);
		return item;
	}));

	let dead = line.length-heirs.length;
	let missing = countDescendants(family)-line.length;
	let notes = [];
	if (heirs.length === 0) notes.push('Ninguém na linha de sucessão.');
	if (dead > 0) {
		notes.push(`${dead} ${dead === 1 ? 'pessoa falecida' : 'pessoas falecidas'} fora da lista. Os descendentes mantêm o lugar.`);
	}
	if (missing > 0) {
		notes.push(`${missing} ${missing === 1 ? 'pessoa ficou' : 'pessoas ficaram'} fora da lista: sem o campo "sex" ou descendentes de quem não o tem.`);
	}
	field('succession-note').textContent = notes.join(' ');
}

//Draw a family with the options of the menu
function showFamily(family){
	currentFamily = family;
	let heirs = field('heirs').checked;
	drawTree(family, heirs);

	showSuccession(family);

	let unknown = heirs ? countWithoutSex(family) : 0;
	field('heirs-legend').hidden = !heirs;
	field('heirs-warning').textContent = unknown === 0 ? ''
		: `Sem o campo "sex" no arquivo: ${unknown} ${unknown === 1 ? 'pessoa, que não entra' : 'pessoas, que não entram'} na escolha.`;
}

//Show a family and keep it for the next visit
function openFamily(family, text = ''){
	showFamily(family);
	let saved = saveFamily(family);
	showMessage(saved ? text : `${text} Não foi possível salvar: esta árvore some ao fechar a página.`.trim(), !saved);
}

field('menu').addEventListener('click', () => {
	let hidden = field('sidebar').toggleAttribute('hidden');
	field('menu').setAttribute('aria-expanded', String(!hidden));
});

//The browser checks the limits of each field before this event
field('random').addEventListener('submit', event => {
	event.preventDefault();
	let options = {
		generations: field('generations').valueAsNumber,
		minChildren: field('min-children').valueAsNumber,
		maxChildren: field('max-children').valueAsNumber,
		surname: field('surname').value.trim()
	};
	if (options.minChildren > options.maxChildren) {
		showMessage('O mínimo de filhos não pode ser maior que o máximo.', true);
		return;
	}
	let {family, people, limited} = randomFamily(options);
	openFamily(family, `${people} ${people === 1 ? 'pessoa' : 'pessoas'} na árvore.`
		+ (limited ? ` O limite é ${MAX_PEOPLE}, então alguns têm menos filhos que o pedido.` : ''));
});

field('file').addEventListener('change', async event => {
	let file = event.target.files[0];
	if (!file) return;
	try {
		openFamily(parseFamily(JSON.parse(await file.text())));
	} catch (error) {
		showMessage(`Não foi possível abrir ${file.name}: ${error.message}`, true);
	}
	event.target.value = ''; //Allows opening the same file again after editing it
});

field('example').addEventListener('click', () => {
	if (!confirm('Voltar ao exemplo? A árvore salva neste navegador será apagada.')) return;
	forgetFamily();
	showFamily(parseFamily(FAMILY));
	showMessage('');
});

field('heirs').addEventListener('change', () => {
	saveOption('heirs', field('heirs').checked);
	showFamily(currentFamily);
});

field('show-succession').addEventListener('change', () => {
	saveOption('succession', field('show-succession').checked);
	showSuccession(currentFamily); //Keeps the zoom, because the tree does not change
});

field('download-json').addEventListener('click', () => {
	field('download-message').textContent = '';
	saveFile(new Blob([familyToJson(currentFamily)], {type: 'application/json'}), `${fileName(currentFamily)}.json`);
});

field('download-svg').addEventListener('click', () => {
	field('download-message').textContent = '';
	saveFile(svgBlob(treeToSvg().text), `${fileName(currentFamily)}.svg`);
});

field('download-png').addEventListener('click', async () => {
	let name = `${fileName(currentFamily)}.png`; //The tree may change while the image is made
	field('download-message').textContent = '';
	field('download-png').disabled = true;
	try {
		let {blob, scale} = await treeToPng();
		saveFile(blob, name);
		if (scale < 1) {
			field('download-message').textContent = 'A árvore é muito grande, então o PNG foi reduzido. Para ler todos os nomes, prefira o SVG.';
		}
	} catch (error) {
		field('download-message').textContent = `Não foi possível criar o PNG: ${error.message}. Tente o SVG.`;
	}
	field('download-png').disabled = false;
});

field('zoom-in').addEventListener('click', () => zoom(1.3));
field('zoom-out').addEventListener('click', () => zoom(1/1.3));
field('fit').addEventListener('click', () => setView(fitted));

field('heirs').checked = loadOption('heirs');
field('show-succession').checked = loadOption('succession');

//Start with the saved family, or with the example on the first visit
try {
	showFamily(loadFamily() ?? parseFamily(FAMILY));
} catch (error) {
	showFamily(parseFamily(FAMILY));
	showMessage(`Não foi possível recuperar a árvore salva: ${error.message}`, true);
}
