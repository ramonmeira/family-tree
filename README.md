# family-tree

An experiment using SVG.

Abra o `index.html` no navegador (é preciso internet para carregar o SVG.js).
Arraste para mover, use a roda do mouse ou os botões para o zoom.

## Árvore aleatória

No menu lateral, escolha o número de gerações, o mínimo e o máximo de filhos e, se quiser, o sobrenome.
Cada clique em "Gerar árvore" sorteia uma família nova, com até 500 pessoas.

## Sua família

No menu lateral, use "Abrir arquivo JSON" e escolha um arquivo neste formato:

```json
{
	"name": "Antônio",
	"surname": "Silva",
	"children": [
		{"name": "Maria", "surname": "Silva"},
		{"name": "José", "surname": "Silva", "children": []}
	]
}
```

Só `name` é obrigatório. O arquivo é lido no próprio navegador e não é enviado a lugar nenhum.

Para mudar a família que aparece ao abrir a página, edite `js/family-data.js`.
