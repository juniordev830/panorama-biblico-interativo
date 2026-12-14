# Panorama bíblico interativo

**Navegação** · [Como executar](#como-executar) · [Exemplo de uso](#exemplo-de-uso) · [Limitações](#limitações) · [Código e estudo](docs/ENGENHARIA_REVERSA.md)

Biblioteca dos 66 livros, classificação, autoria tradicional, contexto, linha do tempo e mapas conceituais.

## Como executar

Requisitos: Node.js 24 e npm. Para a concordância, Python 3.12 também é necessário.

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

Selecione um período e filtre os livros para examinar suas fichas. Use **Limpar filtros** para voltar à biblioteca completa e retomar a busca.

Na busca, combine o nome do livro com um ou mais temas, como `Filipenses alegria`. Todos os termos devem aparecer no nome ou nos temas da ficha, em qualquer ordem e sem depender de acentos. A busca também respeita os filtros de testamento, classe e período.

## Limitações

As fichas são introdutórias e a classificação por período é didática. A autoria e datação de algumas obras são debatidas.

## Arquitetura e fontes

A interface usa React e TypeScript, com Vite para desenvolvimento e build. A lógica do domínio fica em módulos de `src/`, separados da interface, e os testes em `tests/`. Os dados pessoais dos recursos que exigem persistência usam armazenamento local do navegador. A concordância possui API FastAPI e índice local em `backend/`.

As fontes e licenças estão em [docs/FONTES.md](docs/FONTES.md). A licença do código está em [LICENSE](LICENSE). O fluxo em `.github/workflows/ci.yml` executa testes e build em pushes e pull requests.

## Código e roteiro de estudo

Como incluir um filtro sem misturar classificação e lógica de apresentação? O [guia de engenharia reversa](docs/ENGENHARIA_REVERSA.md) reúne o mapa dos módulos e uma pergunta técnica baseada no projeto.

Mantido por [João Junior](https://github.com/juniordev830).
