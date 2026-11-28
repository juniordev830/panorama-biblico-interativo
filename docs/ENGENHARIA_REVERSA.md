# Engenharia reversa e estudo — Panorama bíblico interativo

## Objetivo e fluxo

Panorama dos livros bíblicos por contexto e classificação. src/canon.ts representa o acervo. content.ts concentra normalização e filtros, e App.tsx mantém a seleção visível do livro.

**Tecnologias identificadas** · TypeScript, React, Vite, Node.js.

**Revisão de referência** · `cc79aff7cc7b`.

## Mapa do código

| Caminho | Papel de leitura | Símbolos selecionados |
| --- | --- | --- |
| [src/App.tsx](../src/App.tsx) | Implementação | `App`, `selectBook` |
| [src/canon.ts](../src/canon.ts) | Implementação | — |
| [src/content.ts](../src/content.ts) | Implementação | `bookFromSearch`, `filterBooks`, `normalize` |
| [src/main.tsx](../src/main.tsx) | Ponto de leitura para entrada ou composição | — |
| [vite.config.ts](../vite.config.ts) | Implementação | — |
| [index.html](../index.html) | Marcação ou estilos da interface | — |
| [src/style.css](../src/style.css) | Marcação ou estilos da interface | — |

## Configuração e referências

Ambiente e dependências: [package.json](../package.json).

## Roteiro de estudo e desenvolvimento

1. Comece pelo fluxo descrito acima e localize seus pontos de entrada no mapa. Acompanhe uma entrada válida até a transformação ou a resposta.
2. Abra um teste relacionado ao fluxo e descreva qual regra ele protege. Compare o tratamento esperado para entradas válidas, inválidas e nos limites.
3. Ao adicionar uma regra, determine qual módulo controla o dado e cubra o caso nesse nível. Em seguida, confira o efeito no comando, na API ou na interface de entrada.

**Pergunta de entrevista**

Como incluir um filtro sem misturar classificação e lógica de apresentação?

## Testes versionados

Arquivos para começar a leitura dos cenários de teste: [tests/content.test.ts](../tests/content.test.ts).

Os comandos e versões de runtime usados no CI ficam em [.github/workflows/ci.yml](../.github/workflows/ci.yml).

[Voltar ao README](../README.md).
