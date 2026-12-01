const normalizar = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\s.]/g, '');
const compacto = (s) => s.toLowerCase().replace(/[\s.]/g, '');

export function criarReferencias(livros, base) {
  function candidatos(nome, original) {
    const literal = livros.filter((l) => compacto(l.abrev) === original || compacto(l.nome) === original);
    if (literal.length) return literal;
    const exato = livros.filter((l) => normalizar(l.abrev) === nome || normalizar(l.nome) === nome);
    if (exato.length) return exato;
    if (nome.length < 2) return [];
    return livros.filter((l) => normalizar(l.nome).startsWith(nome)).slice(0, 4);
  }

  return function referencias(texto) {
    const m = texto.trim().match(/^([1-3]?\s*[A-Za-zÀ-ÿ.\s]*?[A-Za-zÀ-ÿ])\.?\s*(?:(\d+)(?:\s*[:.,]\s*(\d+))?)?$/);
    if (!m) return [];
    const nome = normalizar(m[1]);
    if (!nome) return [];
    const cap = m[2] ? Number(m[2]) : null;
    const verso = m[3] ? Number(m[3]) : null;
    const refs = [];
    for (const livro of candidatos(nome, compacto(m[1]))) {
      if (cap === null) {
        refs.push({ titulo: livro.nome, detalhe: `${livro.caps} ${livro.caps === 1 ? 'capítulo' : 'capítulos'}`, url: `${base}${livro.slug}/` });
        continue;
      }
      if (cap < 1 || cap > livro.caps) continue;
      if (verso === null) {
        const total = livro.versos[cap - 1];
        refs.push({ titulo: `${livro.nome} ${cap}`, detalhe: `${total} ${total === 1 ? 'versículo' : 'versículos'}`, url: `${base}${livro.slug}/${cap}/` });
      } else if (verso >= 1 && verso <= livro.versos[cap - 1]) {
        refs.push({ titulo: `${livro.nome} ${cap}:${verso}`, detalhe: 'Ir para o versículo', url: `${base}${livro.slug}/${cap}/#v${verso}` });
      }
    }
    return refs;
  };
}

let pagefind = null;
export async function carregarPagefind(caminho, base, excerptLength) {
  if (!pagefind) {
    pagefind = import(caminho).then(async (pf) => {
      await pf.options({ excerptLength, baseUrl: base });
      return pf;
    });
    pagefind.catch(() => { pagefind = null; });
  }
  return pagefind;
}
