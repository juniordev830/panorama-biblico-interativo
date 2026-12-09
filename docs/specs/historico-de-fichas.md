# Voltar e avançar entre fichas no Panorama

- Escolher outra ficha pela lista adiciona uma entrada ao histórico com
  `livro`, preservando demais parâmetros e a âncora. Reabrir a ficha
  exibida não adiciona outra entrada.
- Voltar e Avançar retomam a ficha do endereço sem deslocar o foco por
  código. Filtros compatíveis permanecem; se ocultarem a ficha de destino,
  são limpos para que a ficha possa ser exibida.
- Abrir um endereço inicial e trocar/limpar filtros não adicionam entradas.
  O endereço continua acompanhando a ficha que estiver visível.
- Navegação por âncoras e saída para a página anterior continuam nativas.

## Verificação local

Após `npm run build`, use um Chromium de testes e um `playwright-core` já
instalado (a suíte padrão continua sem depender do navegador):

```sh
NODE_PATH=/caminho/para/node_modules CHROMIUM_PATH=/caminho/para/chromium \
  node tests/browser/history.mjs
```

O roteiro não visita endereços externos e usa somente os botões e filtros da
interface montada localmente.
