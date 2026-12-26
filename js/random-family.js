//Random families, in the same format as the JSON files. Nothing here touches the page.
const MAX_PEOPLE = 500;
const PARENT_AGE = {min: 20, max: 40}; //Age of the parents when a child is born

const FEMALE_NAMES = [
	'Alice', 'Ana', 'Beatriz', 'Camila', 'Carla', 'Clara', 'Elisa', 'Fernanda', 'Helena', 'Isabel',
	'Júlia', 'Laura', 'Luiza', 'Maria', 'Paula', 'Renata', 'Rita', 'Rosa', 'Sofia', 'Teresa'
];
const MALE_NAMES = [
	'André', 'Antônio', 'Bruno', 'Caio', 'Carlos', 'Daniel', 'Diego', 'Eduardo', 'Gabriel', 'Hugo',
	'João', 'José', 'Lucas', 'Marcos', 'Mateus', 'Miguel', 'Pedro', 'Rafael', 'Tiago', 'Vitor'
];
const NAMES = [
	...FEMALE_NAMES.map(name => ({name, sex: 'F'})),
	...MALE_NAMES.map(name => ({name, sex: 'M'}))
];
const SURNAMES = [
	'Alves', 'Araújo', 'Barros', 'Castro', 'Costa', 'Dias', 'Gomes', 'Lima', 'Lopes', 'Melo',
	'Moura', 'Nunes', 'Pinto', 'Ramos', 'Reis', 'Rocha', 'Santos', 'Silva', 'Souza', 'Vieira'
];

const BIRTH_AGES = Array.from({length: PARENT_AGE.max-PARENT_AGE.min+1}, (_, i) => PARENT_AGE.min+i);

//The older, the less likely to be alive. Nobody lives to 100.
function randomAlive(birth){
	let age = new Date().getFullYear()-birth;
	return Math.random() >= (age/100)**3;
}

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
	//Early enough for the last generation not to be born in the future
	let birth = new Date().getFullYear() - (generations-1)*PARENT_AGE.max - randomInt(0, 20);
	let family = {...shuffle(NAMES)[0], surname: familyName, birth, alive: randomAlive(birth), children: []};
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
			//Brothers and sisters never share a name or a year, and the oldest comes first
			let births = shuffle(BIRTH_AGES).slice(0, count).sort((a, b) => a-b)
				.map(age => current[i].birth+age);
			current[i].children = shuffle(NAMES).slice(0, count)
				.map((person, k) => ({...person, surname: `${partner} ${familyName}`, birth: births[k], alive: randomAlive(births[k]), children: []}));
		}
		current = current.flatMap(person => person.children);
	}
	return {family, people, limited};
}
