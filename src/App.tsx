import { useEffect, useRef, useState } from 'react';
import { bookFromSearch, bookPageUrl, filterBooks, genres, library, periods } from './content.ts';
import type { BookOrder } from './content.ts';

function replaceBookAddress(displayedCode?: string) {
  const href = window.location.href;
  const updated = bookPageUrl(href, displayedCode);
  if (updated !== href) window.history.replaceState(window.history.state, '', updated);
}

export default function App() {
  const [testament, setTestament] = useState('');
  const [genre, setGenre] = useState('');
  const [period, setPeriod] = useState('');
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState<BookOrder>('canonical');
  const [selected, setSelected] = useState(() => bookFromSearch(window.location.search));
  const [timeline, setTimeline] = useState<string>(periods[0].id);
  const point = periods.find(item => item.id === timeline)!;
  const filtered = filterBooks(testament, genre, period, query, order);
  const book = filtered.find(item => item.code === selected) ?? filtered[0];
  const displayedCode = book?.code;
  const displayedIndex = filtered.findIndex(item => item.code === displayedCode);
  const previousBook = filtered[displayedIndex - 1];
  const nextBook = filtered[displayedIndex + 1];
  const librarySection = useRef<HTMLElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const bookHeading = useRef<HTMLHeadingElement>(null);
  const hasFilters = Boolean(testament || genre || period || query);

  function resetFilters() {
    setTestament('');
    setGenre('');
    setPeriod('');
    setQuery('');
  }

  function clearFilters() {
    resetFilters();
    searchInput.current?.focus();
  }

  function openBook(code: string) {
    if (code !== displayedCode) {
      const href = window.location.href;
      const updated = bookPageUrl(href, code);
      if (updated !== href) window.history.pushState(window.history.state, '', updated);
    }
    setSelected(code);
  }

  function filterByTimeline() {
    setPeriod(point.id);
    setQuery('');
    setGenre('');
    setTestament('');
    librarySection.current?.focus();
  }

  useEffect(() => {
    replaceBookAddress(displayedCode);
  }, [displayedCode]);

  useEffect(() => {
    function goToHistoryBook() {
      const { search } = window.location;
      if (!new URLSearchParams(search).has('livro')) {
        // An anchor entry created with no results did not record a book.
        replaceBookAddress(displayedCode);
        return;
      }
      const code = bookFromSearch(search);
      // Mesmo se a ficha visível já for a mesma por causa dos filtros,
      // o histórico precisa atualizar a seleção subjacente.
      if (code === displayedCode) {
        setSelected(code);
        replaceBookAddress(code);
        return;
      }
      if (!filterBooks(testament, genre, period, query).some(item => item.code === code)) {
        resetFilters();
      }
      setSelected(code);
    }

    window.addEventListener('popstate', goToHistoryBook);
    return () => window.removeEventListener('popstate', goToHistoryBook);
  }, [displayedCode, testament, genre, period, query]);

  return <div className="stack">
    <section className="panel stack" id="linha-do-tempo" tabIndex={-1}>
      <h2>Linha do tempo</h2>
      <div className="timeline" aria-label="Períodos históricos e narrativos">
        {periods.map(item => <button key={item.id} aria-pressed={timeline === item.id} onClick={() => setTimeline(item.id)}>{item.name}</button>)}
      </div>
      <div className="split">
        <article className="subtle stack">
          <div><span className="tag">{point.evidence}</span> <span className="tag">{point.time}</span></div>
          <div><h3>{point.event}</h3><p>{point.detail}</p><small>{point.reference}</small></div>
          <div><button onClick={filterByTimeline}>Filtrar livros deste período</button></div>
        </article>
        <div className="subtle stack">
          <h3>Mapa conceitual do período</h3>
          <ol className="theme-map" aria-label="Conceitos relacionados">{point.concept.map(item => <li key={item}>{item}</li>)}</ol>
          <small>Seleção didática de temas do período.</small>
        </div>
      </div>
    </section>
    <section className="panel stack" id="biblioteca" ref={librarySection} tabIndex={-1} aria-labelledby="biblioteca-titulo">
      <div className="row between"><h2 id="biblioteca-titulo">Biblioteca dos 66 livros</h2><small role="status">{filtered.length} de {library.length} livros</small></div>
      <div className="two collapse">
        <label>Busca por livro e temas<input ref={searchInput} type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Ex.: Filipenses alegria" /></label>
        <label>Testamento<select value={testament} onChange={e => setTestament(e.target.value)}>
          <option value="">Ambos</option><option value="AT">Antigo</option><option value="NT">Novo</option>
        </select></label>
        <label>Classe<select value={genre} onChange={e => setGenre(e.target.value)}><option value="">Todas as classes</option>
          {genres.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Período de estudo<select value={period} onChange={e => setPeriod(e.target.value)}><option value="">Todos os períodos</option>
          {periods.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      </div>
      <label>Ordem dos livros<select value={order} onChange={event => {
        if (displayedCode) setSelected(displayedCode);
        setOrder(event.target.value === 'alphabetical' ? 'alphabetical' : 'canonical');
      }}>
        <option value="canonical">Ordem bíblica</option><option value="alphabetical">Ordem alfabética</option>
      </select></label>
      {(hasFilters || book) && <div className="row">
        {hasFilters && <button type="button" onClick={clearFilters}>Limpar filtros</button>}
        {book && <button type="button" onClick={() => bookHeading.current?.focus()}>Ir para a ficha atual</button>}
      </div>}
      {!book ? <p className="muted">Nenhum livro corresponde aos filtros.</p> : <div className="split book-detail">
        <article className="subtle stack" aria-label="Ficha do livro">
          <div><h3 ref={bookHeading} tabIndex={-1} aria-live="polite">{book.name}</h3><div className="tags"><span className="tag">{book.genre}</span>
            <span className="tag">{book.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento'}</span>
            <span className="tag">{book.chapters} capítulo(s)</span></div></div>
          <p><strong>Atribuição e autoria.</strong> {book.author}</p>
          <p><strong>Contexto histórico e literário.</strong> {book.context}</p>
          <p><strong>Temas em destaque.</strong> {book.focus}</p>
          <nav className="row" aria-label="Navegar entre livros encontrados">
            <button type="button" disabled={!previousBook}
              onClick={() => { if (previousBook) openBook(previousBook.code); }}>Livro anterior</button>
            <button type="button" disabled={!nextBook}
              onClick={() => { if (nextBook) openBook(nextBook.code); }}>Próximo livro</button>
          </nav>
        </article>
        <ul className="list book-nav" aria-label="Livros encontrados">{filtered.map(item => <li key={item.code}>
          <button className="selection" onClick={() => openBook(item.code)} aria-pressed={item.code === book.code}>{item.name}</button>
        </li>)}</ul>
      </div>}
      <details>
        <summary>Fontes e critérios de classificação</summary>
        <p className="muted">Os períodos organizam a leitura por cenário ou tema. As fichas sinalizam tradições de autoria e pontos debatidos.</p>
        <div className="row">
          <a href="https://oyc.yale.edu/religious-studies/rlst-145">Yale · Antigo Testamento</a>
          <a href="https://oyc.yale.edu/religious-studies/rlst-152">Yale · Novo Testamento</a>
          <a href="https://www.bu.edu/mzank/Jerusalem/cp/ANE.html">Boston University · cronologia</a>
          <a href="https://www.americanbible.org/engage/bible-resources/articles/the-gospels-and-acts/">American Bible Society · Evangelhos</a>
        </div>
      </details>
    </section>
  </div>;
}
