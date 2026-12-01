import { criarReferencias, carregarPagefind } from './referencias.js';

const script = document.currentScript || document.querySelector('script[data-pagefind]');
const caminhoPagefind = script ? script.dataset.pagefind : '/pagefind/pagefind.js';
const base = (script && script.dataset.base) || '/';
const livros = JSON.parse(document.getElementById('livros-dados').textContent);
const form = document.querySelector('[data-busca]');
const campo = form.querySelector('input');
const estado = document.querySelector('[data-busca-estado]');
const lista = document.querySelector('[data-busca-resultados]');
const tituloTexto = document.querySelector('[data-busca-titulo-texto]');
const grupoRefs = document.querySelector('[data-busca-grupo-refs]');
const listaRefs = document.querySelector('[data-busca-refs]');
const LIMITE = 30;

const referencias = criarReferencias(livros, base);

function cartao(url, titulo, detalhe, html) {
  const li = document.createElement('li');
  const a = document.createElement('a');
  a.className = 'cartao cartao-link resultado';
  a.href = url;
  const ref = document.createElement('span');
  ref.className = 'resultado-ref';
  ref.textContent = titulo;
  const trecho = document.createElement('span');
  trecho.className = html ? 'resultado-trecho' : 'resultado-detalhe suave pequeno';
  if (html) trecho.innerHTML = detalhe;
  else trecho.textContent = detalhe;
  a.append(ref, trecho);
  li.append(a);
  return li;
}

function mostrarRefs(refs) {
  listaRefs.replaceChildren(...refs.map((r) => cartao(r.url, r.titulo, r.detalhe, false)));
  grupoRefs.hidden = refs.length === 0;
}


let ultimaBusca = 0;
async function buscar(texto) {
  const id = ++ultimaBusca;
  const refs = referencias(texto);
  mostrarRefs(refs);
  lista.replaceChildren();
  if (!texto.trim()) {
    estado.textContent = '';
    tituloTexto.hidden = true;
    return;
  }
  tituloTexto.hidden = refs.length === 0;
  estado.textContent = 'Buscando...';
  try {
    const pf = await carregarPagefind(caminhoPagefind, base, 24);
    const resposta = await pf.search(texto, { sort: { ordem: 'asc' } });
    if (id !== ultimaBusca) return;
    const dados = await Promise.all(resposta.results.slice(0, LIMITE).map((r) => r.data()));
    if (id !== ultimaBusca) return;
    const total = resposta.results.length;
    estado.textContent = total === 0
      ? `Nada encontrado no texto para “${texto}”.`
      : `${total} ${total === 1 ? 'capítulo' : 'capítulos'} com “${texto}”${total > LIMITE ? `, mostrando os ${LIMITE} primeiros` : ''}, na ordem da Bíblia.`;
    lista.replaceChildren(...dados.map((d) => cartao(d.url, d.meta.title, d.excerpt, true)));
  } catch (e) {
    if (id !== ultimaBusca) return;
    estado.textContent = 'A busca no texto não está disponível agora. Rode make dev para gerar o índice.';
  }
}

function atualizarUrl(texto) {
  const url = new URL(window.location.href);
  url.searchParams.set('q', texto);
  history.replaceState(null, '', url);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const refs = referencias(campo.value);
  if (refs.length === 1) {
    window.location.href = refs[0].url;
    return;
  }
  buscar(campo.value);
  atualizarUrl(campo.value);
});

let espera;
campo.addEventListener('input', () => {
  mostrarRefs(referencias(campo.value));
  clearTimeout(espera);
  espera = setTimeout(() => {
    buscar(campo.value);
    atualizarUrl(campo.value);
  }, 250);
});

const inicial = new URLSearchParams(window.location.search).get('q');
if (inicial) {
  campo.value = inicial;
  const refs = referencias(inicial);
  if (refs.length === 1 && /\d/.test(inicial)) window.location.replace(refs[0].url);
  else buscar(inicial);
}
