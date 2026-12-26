//Side menu: random trees, files, zoom, and showing or hiding the menu itself
const field = id => document.getElementById(id);

function showMessage(text, isError = false){
	field('message').textContent = text;
	field('message').classList.toggle('error', isError);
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
	drawTree(family);
	showMessage(`${people} ${people === 1 ? 'pessoa' : 'pessoas'} na árvore.`
		+ (limited ? ` O limite é ${MAX_PEOPLE}, então alguns têm menos filhos que o pedido.` : ''));
});

field('file').addEventListener('change', async event => {
	let file = event.target.files[0];
	if (!file) return;
	showMessage('');
	try {
		drawTree(parseFamily(JSON.parse(await file.text())));
	} catch (error) {
		showMessage(`Não foi possível abrir ${file.name}: ${error.message}`, true);
	}
	event.target.value = ''; //Allows opening the same file again after editing it
});

field('zoom-in').addEventListener('click', () => zoom(1.3));
field('zoom-out').addEventListener('click', () => zoom(1/1.3));
field('fit').addEventListener('click', () => setView(fitted));
