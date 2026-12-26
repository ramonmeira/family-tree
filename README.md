# family-tree

An experiment using SVG.

Abra o `index.html` no navegador (é preciso internet para carregar o SVG.js).
Arraste para mover, use a roda do mouse ou os botões para o zoom.

## Árvore aleatória

No menu lateral, escolha o número de gerações, o mínimo e o máximo de filhos e, se quiser, o sobrenome.
Cada clique em "Gerar árvore" sorteia uma família nova, com até 500 pessoas.

## Hereditariedade

Marque "Destacar primogênitos" para ver a linha de herança de cada família.
O herdeiro aparece em dourado, com ★, exatamente acima do pai ou da mãe, e os irmãos se dividem entre os dois lados.
Uma legenda abaixo da árvore explica o destaque.

- Sem filhos homens, a filha mais velha ocupa o lugar.
- O mais velho é definido pelo ano de nascimento. Se faltar o ano de algum candidato, vale a ordem da lista.
- Quem não tem o campo `sex` não entra na escolha.

Marque "Exibir a lista de sucessão" para ver a ordem de todos os descendentes do ancestral.
Primeiro vem o filho homem mais velho e toda a descendência dele, depois os outros filhos homens por idade, e por fim as filhas.
A mesma regra vale dentro de cada família. Os falecidos não aparecem na lista, mas os descendentes mantêm o lugar deles.

## Sua família

No menu lateral, use "Abrir arquivo JSON" e escolha um arquivo neste formato:

```json
{
	"name": "Antônio",
	"surname": "Silva",
	"sex": "M",
	"birth": 1922,
	"alive": false,
	"children": [
		{"name": "Maria", "surname": "Silva", "sex": "F", "birth": 1948},
		{"name": "José", "surname": "Silva", "sex": "M", "birth": 1953, "children": []}
	]
}
```

Só `name` é obrigatório. `sex` pode ser `"M"` ou `"F"`, e `birth` é o ano de nascimento.
Use `"alive": false` para os falecidos, que aparecem em cinza e com 💀. Sem esse campo, a pessoa conta como viva. O arquivo é lido no próprio navegador e não é enviado a lugar nenhum.

## Baixar

Os botões em "Baixar árvore" salvam a árvore que está na tela, inteira, qualquer que seja o zoom:

- **JSON:** os dados da família. Pode ser aberto de novo em "Abrir arquivo JSON", inclusive em outro computador.
- **PNG:** uma imagem comum. Árvores muito grandes são reduzidas para caber no limite dos navegadores.
- **SVG:** uma imagem que não perde qualidade ao ampliar, boa para imprimir.

## Salvamento automático

A última árvore gerada ou aberta fica salva neste navegador e volta quando a página é aberta de novo.
Ela se perde se os dados do navegador forem limpos, então baixe o JSON para guardar uma cópia.

"Voltar ao exemplo" apaga a árvore salva e mostra a família de `js/family-data.js`.
