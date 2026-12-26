//Side menu: random trees, files, saving, zoom, and showing or hiding the menu itself
const field = id => document.getElementById(id);

function showMessage(text, isError = false){
	field('message').textContent = text;
	field('message').classList.toggle('error', isError);
}

//Show a family and keep it for the next visit
function openFamily(family, text = ''){
	drawTree(family);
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
	drawTree(parseFamily(FAMILY));
	showMessage('');
});

field('zoom-in').addEventListener('click', () => zoom(1.3));
field('zoom-out').addEventListener('click', () => zoom(1/1.3));
field('fit').addEventListener('click', () => setView(fitted));

//Start with the saved family, or with the example on the first visit
try {
	drawTree(loadFamily() ?? parseFamily(FAMILY));
} catch (error) {
	drawTree(parseFamily(FAMILY));
	showMessage(`Não foi possível recuperar a árvore salva: ${error.message}`, true);
}
