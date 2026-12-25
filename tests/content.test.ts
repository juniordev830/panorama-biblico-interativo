import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bookFromSearch, bookPageUrl, filterBooks, genres, library, periods } from '../src/content.ts';

test('links aceitam códigos do cânon e usam Gênesis como padrão', () => {
  assert.equal(bookFromSearch('?livro=jo'), 'JO');
  assert.equal(bookFromSearch('?livro=xyz'), 'GN');
  assert.equal(bookFromSearch(''), 'GN');
});

test('o endereço abre a ficha exibida e mantém parâmetros e âncora', () => {
  const base = 'https://example.test/panorama/?tema=fe&livro=gn&livro=EX#biblioteca';
  const shown = filterBooks('NT', '', '', 'joao')[0];
  const url = new URL(bookPageUrl(base, shown.code));
  assert.equal(bookFromSearch(url.search), shown.code);
  assert.deepEqual(url.searchParams.getAll('livro'), [shown.code]);
  assert.equal(url.searchParams.get('tema'), 'fe');
  assert.equal(url.hash, '#biblioteca');
  assert.equal(bookPageUrl(url.href, shown.code), url.href);
});
test('sem resultados, o endereço não continua apontando à ficha anterior', () => {
  const base = 'https://example.test/?tema=fe&livro=JO#biblioteca';
  assert.equal(bookPageUrl(base, undefined), 'https://example.test/?tema=fe#biblioteca');
});
test('os 66 livros têm ficha, autoria, contexto e classe', () => {
  assert.equal(library.length, 66);
  assert.equal(new Set(library.map(item => item.code)).size, 66);
  for (const item of library) {
    assert.ok(item.author && item.context && item.focus);
    assert.ok(genres.includes(item.genre));
    assert.ok(periods.some(period => period.id === item.period));
  }
});
test('a divisão do cânon é de 39 livros no AT e 27 no NT', () => {
  assert.equal(filterBooks('AT', '', '', '').length, 39);
  assert.equal(filterBooks('NT', '', '', '').length, 27);
});
test('pesquisa em português funciona sem acentos e combina filtros', () => {
  assert.equal(filterBooks('NT', 'Evangelhos', 'jesus', 'joao')[0]?.name, 'João');
  assert.deepEqual(filterBooks('AT', 'Evangelhos', 'jesus', 'João'), []);
});
test('períodos têm evento, referência e mapa de conceitos, com histórico e narrativa identificados', () => {
  assert.equal(periods.length, 8);
  assert.equal(new Set(periods.map(item => item.id)).size, 8);
  assert.ok(periods.every(item => item.event && item.reference && item.concept.length === 3));
  assert.equal(periods.find(item => item.id === 'exilio')?.evidence, 'Evento histórico');
  assert.equal(periods.find(item => item.id === 'origens')?.evidence, 'Narrativa bíblica');
});

test('busca combina todos os termos em qualquer ordem, no nome e nos temas', () => {
  const buscar = (termo: string) => filterBooks('NT', 'Evangelhos', 'jesus', termo).map(book => book.code);
  assert.deepEqual(buscar('joao   fé'), ['JO']);
  assert.deepEqual(buscar('FE\tJOÃO'), ['JO']);
  assert.deepEqual(buscar('joao fé marco-inexistente'), []);
  assert.deepEqual(buscar('   \t'), buscar(''));
  assert.deepEqual(filterBooks('AT', 'Evangelhos', 'jesus', 'joao fé'), []);
});

test('ordenação alfabética em português preserva os filtros e não altera a ordem canônica', () => {
  const canon = filterBooks('NT', 'Evangelhos', '', '');
  assert.deepEqual(canon.map(book => book.name), ['Mateus', 'Marcos', 'Lucas', 'João']);
  const alphabetical = filterBooks('NT', 'Evangelhos', '', '', 'alphabetical');
  assert.deepEqual(alphabetical.map(book => book.name), ['João', 'Lucas', 'Marcos', 'Mateus']);
  assert.deepEqual(filterBooks('NT', 'Evangelhos', '', ''), canon);
});

test('todos os códigos geram URL independente e restauram exatamente uma ficha', () => {
  for (const book of library) {
    const url = new URL(bookPageUrl('https://example.test/?livro=x&livro=y#biblioteca', book.code));
    assert.deepEqual(url.searchParams.getAll('livro'), [book.code]);
    assert.equal(bookFromSearch(url.search), book.code);
  }
});

test('entrada inválida ou desconhecida não seleciona ficha arbitrária', () => {
  for (const query of ['?livro=%3Cscript%3E', '?livro=%FF', '?livro=', '?livro=🚲']) {
    assert.equal(bookFromSearch(query), 'GN');
  }
  assert.deepEqual(filterBooks('', '', '', '<script>alert(1)</script>'), []);
});
