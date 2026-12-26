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

## Salvamento automático

A última árvore gerada ou aberta fica salva neste navegador e volta quando a página é aberta de novo.
Ela se perde se os dados do navegador forem limpos, então guarde o seu arquivo JSON.

"Voltar ao exemplo" apaga a árvore salva e mostra a família de `js/family-data.js`.
