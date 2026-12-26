//Random families, in the same format as the JSON files. Nothing here touches the page.
const MAX_PEOPLE = 500;

const NAMES = [
	'Alice', 'Ana', 'André', 'Antônio', 'Beatriz', 'Bruno', 'Caio', 'Camila', 'Carla', 'Carlos',
	'Clara', 'Daniel', 'Diego', 'Eduardo', 'Elisa', 'Fernanda', 'Gabriel', 'Helena', 'Hugo', 'Isabel',
	'João', 'José', 'Júlia', 'Laura', 'Lucas', 'Luiza', 'Marcos', 'Maria', 'Mateus', 'Miguel',
	'Paula', 'Pedro', 'Rafael', 'Renata', 'Rita', 'Rosa', 'Sofia', 'Teresa', 'Tiago', 'Vitor'
];
const SURNAMES = [
	'Alves', 'Araújo', 'Barros', 'Castro', 'Costa', 'Dias', 'Gomes', 'Lima', 'Lopes', 'Melo',
	'Moura', 'Nunes', 'Pinto', 'Ramos', 'Reis', 'Rocha', 'Santos', 'Silva', 'Souza', 'Vieira'
];

//Integer between min and max, both included
function randomInt(min, max){
	return min + Math.floor(Math.random()*(max-min+1));
}

function shuffle(list){
	let result = [...list];
	for (let i = result.length-1; i > 0; i--) {
		let j = randomInt(0, i);
		[result[i], result[j]] = [result[j], result[i]];
	}
	return result;
}

//Create a family with exactly the given number of generations.
//Returns {family, people, limited}; limited tells that MAX_PEOPLE reduced the number of children.
function randomFamily({generations, minChildren, maxChildren, surname = ''}){
	let familyName = surname || shuffle(SURNAMES)[0];
	let partnerNames = SURNAMES.filter(name => name !== familyName);
	let family = {name: shuffle(NAMES)[0], surname: familyName, children: []};
	let current = [family];
	let people = 1;
	let limited = false;

	for (let generation = 2; generation <= generations; generation++) {
		//Keep room for at least one person in each of the next generations
		let available = MAX_PEOPLE - people - (generations-generation);
		let counts = current.map(() => randomInt(minChildren, maxChildren));
		//Someone must have children, or the tree would end too early
		if (counts.every(count => count === 0)) {
			counts[randomInt(0, counts.length-1)] = 1;
		}

		//Random order, so that the limit does not always affect the same side
		for (let i of shuffle(current.keys())) {
			let count = Math.min(counts[i], available);
			if (count < counts[i]) limited = true;
			available -= count;
			people += count;
			let partner = shuffle(partnerNames)[0];
			//Brothers and sisters never share a name
			current[i].children = shuffle(NAMES).slice(0, count)
				.map(name => ({name, surname: `${partner} ${familyName}`, children: []}));
		}
		current = current.flatMap(person => person.children);
	}
	return {family, people, limited};
}
