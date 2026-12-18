# Panorama bíblico interativo

**Navegação** · [Como executar](#como-executar) · [Exemplo de uso](#exemplo-de-uso) · [Limitações](#limitações) · [Código e estudo](docs/ENGENHARIA_REVERSA.md)

Biblioteca dos 66 livros, classificação, autoria tradicional, contexto, linha do tempo e mapas conceituais.

## Como executar

Requisitos: Node.js 24 e npm. Rode os comandos na raiz do repositório. Não é necessário instalar Python, subir uma API ou configurar um banco de dados.

```bash
npm ci
npm run dev
```

Abra o endereço local informado pelo Vite. Para conferir o projeto:

```bash
npm test
npm run build
```

## Exemplo de uso

O endereço acompanha a ficha em exibição, inclusive ao filtrar os livros. Copie-o para abrir a mesma ficha em outra aba. Os filtros em si não são compartilhados. Na ficha, use **Livro anterior** e **Próximo livro** para percorrer apenas os livros encontrados, mantendo os filtros ativos. Em **Ordem dos livros**, escolha a ordem bíblica (padrão) ou alfabética; a ficha aberta permanece a mesma e os botões seguem a ordem escolhida.

Após filtrar, use **Ir para a ficha atual** para levar o foco do teclado ao título do livro sem alterar a busca ou o endereço.

Selecione um período e filtre os livros para examinar suas fichas. Use **Limpar filtros** para voltar à biblioteca completa e retomar a busca.

Para um primeiro teste, deixe os filtros no padrão e digite `Filipenses alegria`. A biblioteca mostra **1 de 66 livros**, abre a ficha de **Filipenses** e inclui `livro=FP` no endereço. Abra esse endereço em outra aba para conferir a mesma ficha sem o filtro. Todos os termos devem aparecer no nome ou nos temas da ficha, em qualquer ordem e sem depender de acentos. A busca também respeita os filtros de testamento, classe e período.

## Limitações

As fichas são introdutórias e a classificação por período é didática. A autoria e datação de algumas obras são debatidas.

## Mapa de arquitetura

<!-- mapa-arquitetura: referencia-2026-12-17 -->

O navegador monta as fichas a partir do catálogo e dos detalhes locais. O endereço guarda a ficha exibida, mas não os filtros atuais.

```mermaid
flowchart TD
  subgraph APP["Componentes do projeto"]
    I("Entrada React<br/>src/main.tsx")
    A("Fichas, filtros e navegação<br/>src/App.tsx")
    D("Detalhes e linha do tempo<br/>src/content.ts")
    C("Catálogo dos livros<br/>src/canon.ts")
    I -->|"monta a interface"| A
    A -->|"filtra, ordena e atualiza o endereço"| D
    D -->|"combina detalhes com os livros"| C
  end
  classDef card fill:#f1f3ff,stroke:#8b80ad,color:#222440;
  class I,A,D,C card;
  style APP fill:#e4e8fb,stroke:#9b8cba,color:#232642;
```

Código e dados: [`src/main.tsx`](src/main.tsx) · [`src/App.tsx`](src/App.tsx) · [`src/content.ts`](src/content.ts) · [`src/canon.ts`](src/canon.ts).

## Arquitetura e fontes

A interface usa React e TypeScript, com Vite para desenvolvimento e build. A lógica do domínio fica em módulos de `src/`, separados da interface, e os testes em `tests/`. O acervo didático está em `src/canon.ts` e é incluído no build estático em `dist/`. A busca e os filtros rodam no navegador sem consultar serviços externos. A ficha aberta é representada no endereço; os filtros são mantidos apenas na sessão da página.

As fontes e licenças estão em [docs/FONTES.md](docs/FONTES.md). A licença do código está em [LICENSE](LICENSE). O fluxo em `.github/workflows/ci.yml` executa testes e build em pushes e pull requests.

## Código e roteiro de estudo

Como incluir um filtro sem misturar classificação e lógica de apresentação? O [guia de engenharia reversa](docs/ENGENHARIA_REVERSA.md) reúne o mapa dos módulos e uma pergunta técnica baseada no projeto.

Mantido por [João Junior](https://github.com/juniordev830).
