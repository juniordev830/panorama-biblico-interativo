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
npm audit --audit-level=high
npx playwright-core install chromium
npm run test:browser
```

## Exemplo de uso

O endereço acompanha a ficha em exibição, inclusive ao filtrar os livros. Voltar ou avançar no navegador restaura a seleção da ficha do histórico, inclusive quando ela coincidir com a ficha mostrada temporariamente por um filtro. Copie-o para abrir a mesma ficha em outra aba. Os filtros em si não são compartilhados. Na ficha, use **Livro anterior** e **Próximo livro** para percorrer apenas os livros encontrados, mantendo os filtros ativos. Em **Ordem dos livros**, escolha a ordem bíblica (padrão) ou alfabética; a ficha aberta permanece a mesma e os botões seguem a ordem escolhida.

Após filtrar, use **Ir para a ficha atual** para levar o foco do teclado ao título do livro sem alterar a busca ou o endereço.

Selecione um período e filtre os livros para examinar suas fichas. Use **Limpar filtros** para voltar à biblioteca completa e retomar a busca.

Para um primeiro teste, deixe os filtros no padrão e digite `Filipenses alegria`. A biblioteca mostra **1 de 66 livros**, abre a ficha de **Filipenses** e inclui `livro=FP` no endereço. Abra esse endereço em outra aba para conferir a mesma ficha sem o filtro. Todos os termos devem aparecer no nome ou nos temas da ficha, em qualquer ordem e sem depender de acentos. A busca também respeita os filtros de testamento, classe e período.

## Distribuição da versão 1.0.0

A versão é uma biblioteca didática estática, sem login, cadastro, sincronização, banco de dados ou requisitos de servidor. Para uso local, instale com Node 24, compile e execute `npm run preview -- --host 127.0.0.1`. A navegação, filtros e mapas usam apenas os dados incluídos no código. As referências externas só são abertas ao clicar. O endereço conserva o código do livro, não as buscas; o navegador pode manter seu próprio histórico. Não há dados pessoais gravados ou arquivo de cadastro a restaurar. Para recuperar uma ficha, abra seu endereço compartilhado.

O build gera `dist/`, incluindo os avisos de licença da aplicação, da fonte e dos três pacotes de execução (React, ReactDOM e Scheduler). O ZIP de código-fonte pode ser reproduzido com Python 3, sem dependências adicionais:

```bash
python3 scripts/package.py ../panorama-1.0.0.zip
```

O script usa uma lista explícita, exclui caches/credenciais e recusa sobrescrever um arquivo existente. Para conferir, extraia em diretório novo, execute `npm ci`, `npm test`, `npm run build` e `npm run test:browser` (Chromium instalado ou `CHROMIUM_PATH` apontando ao executável). Para reverter, recupere o ZIP/commit aprovado anterior e gere novamente `dist/`. Nenhuma publicação externa é realizada.

Medição local em Node 24.24.0, Linux e Chromium headless: mediana de 5 recargas da biblioteca (até ficha visível) **64,92 ms**; JS do build 249,54 kB (78,40 kB gzip), antes dos avisos de licença. A suíte de navegador verifica 320, 390, 768 e 1440 px sem overflow horizontal e navegação por teclado, filtros e histórico. Valores variam com dispositivo e conexão; não constituem SLA nem certificação integral de acessibilidade.

## Limitações

As fichas são introdutórias e a classificação por período é didática. A autoria e datação de algumas obras são debatidas. O catálogo utiliza referências e descrições introdutórias, não disponibiliza um texto completo de tradução bíblica e não pretende substituir comentários acadêmicos. A validação de navegador é restrita ao Chromium; não afirma teste em dispositivos físicos ou publicação comercial.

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
    A -->|"filtra e ordena"| D
    A <-->|"código da ficha e popstate"| H["Histórico do navegador"]
    D -->|"combina detalhes com os livros"| C
  end
  classDef card fill:#f1f3ff,stroke:#8b80ad,color:#222440;
  class I,A,D,C,H card;
  style APP fill:#e4e8fb,stroke:#9b8cba,color:#232642;
```

Código e dados: [`src/main.tsx`](src/main.tsx) · [`src/App.tsx`](src/App.tsx) · [`src/content.ts`](src/content.ts) · [`src/canon.ts`](src/canon.ts).

## Arquitetura e fontes

A interface usa React e TypeScript, com Vite para desenvolvimento e build. A lógica do domínio fica em módulos de `src/`, separados da interface, e os testes em `tests/`. O acervo didático está em `src/canon.ts` e é incluído no build estático em `dist/`. A busca e os filtros rodam no navegador sem consultar serviços externos. A ficha aberta é representada no endereço; os filtros são mantidos apenas na sessão da página.

As fontes e licenças estão em [docs/FONTES.md](docs/FONTES.md). A licença do código está em [LICENSE](LICENSE). O fluxo em `.github/workflows/ci.yml` executa testes, build, auditoria npm, Chromium real e recompilação do ZIP extraído em pushes e pull requests.

## Código e roteiro de estudo

Como incluir um filtro sem misturar classificação e lógica de apresentação? O [guia de engenharia reversa](docs/ENGENHARIA_REVERSA.md) reúne o mapa dos módulos e uma pergunta técnica baseada no projeto.

Mantido por [João Junior](https://github.com/juniordev830).
