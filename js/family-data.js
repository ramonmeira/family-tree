//Example family, shown when the page opens. The value has the same format as the JSON files.
const FAMILY = {
	"name": "Antônio", "surname": "Silva", "sex": "M", "birth": 1922, "alive": false,
	"children": [
		{
			"name": "Maria", "surname": "Silva", "sex": "F", "birth": 1948,
			"children": [
				{"name": "João", "surname": "Silva Souza", "sex": "M", "birth": 1970},
				{
					"name": "Ana", "surname": "Silva Souza", "sex": "F", "birth": 1972,
					"children": [
						{"name": "Lucas", "surname": "Souza Lima", "sex": "M", "birth": 1998},
						{"name": "Júlia", "surname": "Souza Lima", "sex": "F", "birth": 2001}
					]
				}
			]
		},
		{"name": "José", "surname": "Silva", "sex": "M", "birth": 1953},
		{
			"name": "Paulo", "surname": "Silva", "sex": "M", "birth": 1950, "alive": false,
			"children": [
				{"name": "Carla", "surname": "Silva Rocha", "sex": "F", "birth": 1975},
				{"name": "Pedro", "surname": "Silva Rocha", "sex": "M", "birth": 1977},
				{"name": "Beatriz", "surname": "Silva Rocha", "sex": "F", "birth": 1980}
			]
		}
	]
};
