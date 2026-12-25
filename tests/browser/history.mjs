import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { preview } from 'vite';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const web = await preview({
  root: fileURLToPath(new URL('../../', import.meta.url)),
  configFile: false, preview: { host: '127.0.0.1', port: 0 },
});
let browser;
try {
  const origin = 'http://127.0.0.1:' + web.httpServer.address().port;
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH, headless: true,
    args: ['--disable-background-networking', '--no-proxy-server'],
  });
  const page = await browser.newPage({ serviceWorkers: 'block' });
  page.setDefaultTimeout(5000);
  const anterior = origin + '/origem-fixture';
  await page.route('**/*', route => {
    const url = route.request().url();
    if (new URL(url).origin !== origin) return route.abort();
    if (url === anterior) return route.fulfill({
      contentType: 'text/html; charset=utf-8',
      body: '<h1>Página fictícia anterior</h1><a href="/?tema=teste&amp;livro=gn#biblioteca">Abrir o panorama</a>',
    });
    return route.continue();
  });

  const historico = () => page.evaluate(() => history.length);
  await page.goto(anterior);
  const inicial = await historico();
  await page.getByRole('link', { name: 'Abrir o panorama' }).click();
  await page.waitForURL(url => url.searchParams.get('livro') === 'GN');
  assert.equal(await historico(), inicial + 1);

  const ficha = page.getByRole('article', { name: 'Ficha do livro' });
  const lista = page.getByRole('list', { name: 'Livros encontrados' });
  const primeiroNome = await ficha.getByRole('heading').textContent();
  const segundo = lista.getByRole('button').nth(1);
  const segundoNome = (await segundo.textContent()).trim();
  assert.notEqual(segundoNome, primeiroNome);
  await segundo.click();
  await ficha.getByRole('heading', { name: segundoNome, exact: true }).waitFor();
  await page.waitForURL(url => url.searchParams.get('livro') !== 'GN');
  const segundoEndereco = page.url();
  assert.equal(new URL(segundoEndereco).searchParams.get('tema'), 'teste');
  assert.equal(new URL(segundoEndereco).hash, '#biblioteca');
  assert.equal(await historico(), inicial + 2, 'abrir outra ficha deve adicionar uma entrada');

  await segundo.click();
  assert.equal(await historico(), inicial + 2, 'a ficha já aberta não deve duplicar a entrada');

  const testamento = page.getByLabel('Testamento');
  const busca = page.getByRole('searchbox');
  await testamento.selectOption('AT');
  assert.equal(await historico(), inicial + 2);
  await page.goBack();
  await ficha.getByRole('heading', { name: primeiroNome, exact: true }).waitFor();
  assert.equal(await testamento.inputValue(), 'AT', 'um filtro compatível deve permanecer');

  await page.goForward();
  await ficha.getByRole('heading', { name: segundoNome, exact: true }).waitFor();
  assert.equal(page.url(), segundoEndereco);
  assert.equal(await testamento.inputValue(), 'AT');

  await busca.fill(segundoNome);
  await lista.getByRole('button', { name: primeiroNome, exact: true }).waitFor({ state: 'hidden' });
  assert.equal(await historico(), inicial + 2);
  await page.goBack();
  await ficha.getByRole('heading', { name: primeiroNome, exact: true }).waitFor();
  assert.equal(await busca.inputValue(), '', 'um filtro que ocultaria a ficha deve ser limpo');
  assert.equal(new URL(page.url()).searchParams.get('tema'), 'teste');
  assert.equal(new URL(page.url()).hash, '#biblioteca');

  await busca.fill('entrada-fictícia-sem-correspondência-3820');
  await page.waitForURL(url => !url.searchParams.has('livro'));
  assert.equal(await historico(), inicial + 2, 'um filtro sem resultados não deve adicionar entrada');
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await ficha.getByRole('heading', { name: primeiroNome, exact: true }).waitFor();
  assert.equal(await historico(), inicial + 2);

  await page.goBack();
  await page.getByRole('heading', { name: 'Página fictícia anterior' }).waitFor();
  assert.equal(page.url(), anterior);

  await page.getByRole('link', { name: 'Abrir o panorama' }).click();
  await page.waitForURL(url => url.searchParams.get('livro') === 'GN');
  await busca.fill('entrada-fictícia-sem-correspondência-3820');
  await page.waitForURL(url => !url.searchParams.has('livro'));
  await page.getByRole('navigation', { name: 'Seções desta página' })
    .getByRole('link', { name: 'Linha do tempo' }).click();
  await page.waitForURL(url => url.hash === '#linha-do-tempo');
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await page.waitForURL(url => url.href.includes('livro=GN') && url.hash === '#linha-do-tempo');
  await page.goBack();
  await page.waitForURL(url => url.searchParams.get('livro') === 'GN' && url.hash === '#biblioteca');
  assert.equal(new URL(page.url()).searchParams.get('tema'), 'teste');
  await page.goto(origin + '/?livro=GN');
  const navegacao = page.getByRole('navigation', { name: 'Navegar entre livros encontrados' });
  const anteriorLivro = navegacao.getByRole('button', { name: 'Livro anterior' });
  const proximoLivro = navegacao.getByRole('button', { name: 'Próximo livro' });
  await proximoLivro.waitFor();
  assert(await anteriorLivro.isDisabled(), 'Gênesis não tem ficha anterior');
  await testamento.selectOption('NT');
  const encontrados = lista.getByRole('button');
  const primeiroNT = await encontrados.first().textContent();
  const segundoNT = await encontrados.nth(1).textContent();
  await ficha.getByRole('heading', { name: primeiroNT, exact: true }).waitFor();
  assert(await anteriorLivro.isDisabled());
  await proximoLivro.press('Enter');
  await ficha.getByRole('heading', { name: segundoNT, exact: true }).waitFor();
  assert.equal(await testamento.inputValue(), 'NT');
  await page.goBack();
  await ficha.getByRole('heading', { name: primeiroNT, exact: true }).waitFor();
  await encontrados.last().click();
  assert(await proximoLivro.isDisabled(), 'a última ficha não tem próxima');
  await anteriorLivro.click();
  const penultimo = await encontrados.nth((await encontrados.count()) - 2).textContent();
  await ficha.getByRole('heading', { name: penultimo, exact: true }).waitFor();
  await busca.fill('Apocalipse');
  await ficha.getByRole('heading', { name: 'Apocalipse', exact: true }).waitFor();
  assert(await anteriorLivro.isDisabled());
  assert(await proximoLivro.isDisabled());
  const enderecoDaFicha = page.url();
  const atalhoFicha = page.getByRole('button', { name: 'Ir para a ficha atual' });
  await atalhoFicha.press('Enter');
  assert(await ficha.getByRole('heading', { name: 'Apocalipse' }).evaluate(
    elemento => elemento === document.activeElement));
  assert.equal(page.url(), enderecoDaFicha);
  assert.equal(await busca.inputValue(), 'Apocalipse');
  await busca.fill('livro inexistente fictício');
  await atalhoFicha.waitFor({ state: 'hidden' });

  // O histórico pode apontar à mesma ficha que apareceu como fallback
  // durante o filtro, mas deve atualizar a seleção ao voltar.
  await page.goto(origin + '/?livro=GN');
  await lista.getByRole('button', { name: 'Mateus', exact: true }).click();
  await page.waitForURL(url => url.searchParams.get('livro') === 'MT');
  await testamento.selectOption('AT');
  await page.waitForURL(url => url.searchParams.get('livro') === 'GN');
  await page.goBack();
  await ficha.getByRole('heading', { name: 'Gênesis', exact: true }).waitFor();
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await ficha.getByRole('heading', { name: 'Gênesis', exact: true }).waitFor();

  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'Sem rolagem horizontal em ' + width + 'px');
  }
  const med = [];
  for (let i = 0; i < 5; i++) {
    const start = performance.now();
    await page.reload();
    await ficha.getByRole('heading', { name: 'Gênesis', exact: true }).waitFor();
    med.push(performance.now() - start);
  }
  console.log('Mediana de 5 recargas Chromium (ms): ' + med.sort((a,b)=>a-b)[2].toFixed(2));
  console.log('Histórico: URL inicial sem entrada extra, voltar/avançar, filtros, âncora e saída nativa verificados.');
} finally {
  try { await browser?.close(); } finally { await web.close(); }
}
