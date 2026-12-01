import { criarReferencias, carregarPagefind } from './referencias.js';

const form = document.querySelector('[data-sugestoes]');

if (form) {
  const campo = form.querySelector('input');
  const painel = form.querySelector('[data-sugestoes-painel]');
  const base = form.dataset.base || '/';
  const LIMITE = 6;
  let referencias = null;
  let livrosPromessa = null;
  let opcoes = [];
  let ativa = -1;
  let ultima = 0;
  let espera;

  const carregarLivros = () => {
    if (!livrosPromessa) {
      livrosPromessa = fetch(form.dataset.livros)
        .then((r) => r.json())
        .then((livros) => { referencias = criarReferencias(livros, base); })
        .catch(() => { livrosPromessa = null; });
    }
    return livrosPromessa;
  };

  function abrir() {
    painel.hidden = false;
    campo.setAttribute('aria-expanded', 'true');
  }

  function fechar() {
    painel.hidden = true;
    campo.setAttribute('aria-expanded', 'false');
    campo.removeAttribute('aria-activedescendant');
    ativa = -1;
  }

  function opcao(url, titulo, detalhe, classe, html) {
    const a = document.createElement('a');
    a.className = `sugestao ${classe}`;
    a.href = url;
    a.id = `sugestao-${opcoes.length}`;
    a.setAttribute('role', 'option');
    const t = document.createElement('span');
    t.className = 'sugestao-titulo';
    t.textContent = titulo;
    const d = document.createElement('span');
    d.className = 'sugestao-detalhe';
    if (html) d.innerHTML = detalhe;
    else d.textContent = detalhe;
    a.append(t, d);
    opcoes.push(a);
    return a;
  }

  function grupo(rotulo, itens) {
    const g = document.createElement('div');
    g.className = 'sugestoes-grupo';
    g.setAttribute('role', 'group');
    g.setAttribute('aria-label', rotulo);
    const r = document.createElement('p');
    r.className = 'sugestoes-rotulo';
    r.setAttribute('aria-hidden', 'true');
    r.textContent = rotulo;
    g.append(r, ...itens);
    return g;
  }

  function desenhar(texto, refs, resultados, total, estado) {
    opcoes = [];
    ativa = -1;
    campo.removeAttribute('aria-activedescendant');
    const partes = [];
    if (refs.length) {
      partes.push(grupo('Livros e capítulos', refs.map((r) => opcao(r.url, r.titulo, r.detalhe, 'sugestao-atalho'))));
    }
    if (resultados.length) {
      partes.push(grupo('No texto', resultados.map((r) => opcao(r.url, r.meta.title, r.excerpt, 'sugestao-texto', true))));
    } else if (estado) {
      const p = document.createElement('p');
      p.className = 'sugestoes-estado';
      p.textContent = estado;
      partes.push(p);
    }
    const busca = new URL(form.action, window.location.href);
    busca.searchParams.set('q', texto);
    const todos = opcao(busca.pathname + busca.search, total > LIMITE ? `Ver os ${total} capítulos com “${texto}”` : `Buscar “${texto}”`, '', 'sugestao-todos');
    todos.querySelector('.sugestao-detalhe').remove();
    partes.push(todos);
    painel.replaceChildren(...partes);
    abrir();
  }

  async function sugerir() {
    const texto = campo.value.trim();
    const id = ++ultima;
    if (!texto) {
      fechar();
      return;
    }
    await carregarLivros();
    if (id !== ultima) return;
    const refs = referencias ? referencias(texto).slice(0, 4) : [];
    desenhar(texto, refs, [], 0, 'Buscando no texto...');
    try {
      const pf = await carregarPagefind(form.dataset.pagefind, base, 16);
      const resposta = await pf.search(texto, { sort: { ordem: 'asc' } });
      if (id !== ultima) return;
      const dados = await Promise.all(resposta.results.slice(0, LIMITE).map((r) => r.data()));
      if (id !== ultima) return;
      desenhar(texto, refs, dados, resposta.results.length, refs.length ? '' : 'Nada encontrado no texto.');
    } catch (e) {
      if (id !== ultima) return;
      desenhar(texto, refs, [], 0, '');
    }
  }

  function marcar(i) {
    if (!opcoes.length) return;
    ativa = (i + opcoes.length) % opcoes.length;
    opcoes.forEach((o, k) => o.setAttribute('aria-selected', String(k === ativa)));
    campo.setAttribute('aria-activedescendant', opcoes[ativa].id);
    opcoes[ativa].scrollIntoView({ block: 'nearest' });
  }

  campo.addEventListener('input', () => {
    clearTimeout(espera);
    espera = setTimeout(sugerir, 150);
  });

  campo.addEventListener('focus', () => {
    carregarLivros();
    if (campo.value.trim() && opcoes.length) abrir();
  });

  campo.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (painel.hidden && campo.value.trim()) sugerir();
      else marcar(ativa + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      marcar(ativa - 1);
    } else if (e.key === 'Enter' && ativa >= 0 && !painel.hidden) {
      e.preventDefault();
      window.location.href = opcoes[ativa].href;
    } else if (e.key === 'Escape') {
      fechar();
    }
  });

  painel.addEventListener('mousedown', (e) => e.preventDefault());

  document.addEventListener('click', (e) => {
    if (!form.contains(e.target)) fechar();
  });

  form.addEventListener('focusout', (e) => {
    if (!form.contains(e.relatedTarget)) fechar();
  });
}
