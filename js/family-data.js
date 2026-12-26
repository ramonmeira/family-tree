//Example family, shown when the page opens. The value has the same format as the JSON files.
const FAMILY = {
	"name": "Antônio", "surname": "Silva",
	"children": [
		{
			"name": "Maria", "surname": "Silva",
			"children": [
				{"name": "João", "surname": "Silva Souza"},
				{
					"name": "Ana", "surname": "Silva Souza",
					"children": [
						{"name": "Lucas", "surname": "Souza Lima"},
						{"name": "Júlia", "surname": "Souza Lima"}
					]
				}
			]
		},
		{"name": "José", "surname": "Silva"},
		{
			"name": "Paulo", "surname": "Silva",
			"children": [
				{"name": "Carla", "surname": "Silva Rocha"},
				{"name": "Pedro", "surname": "Silva Rocha"},
				{"name": "Beatriz", "surname": "Silva Rocha"}
			]
		}
	]
};
