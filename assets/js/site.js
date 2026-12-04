(function () {
  var raiz = document.documentElement;

  function ler(chave) {
    try { return localStorage.getItem(chave); } catch (e) { return null; }
  }
  function gravar(chave, valor) {
    try { localStorage.setItem(chave, valor); } catch (e) {}
  }

  function rotularTema() {
    var escuro = raiz.dataset.tema === 'escuro';
    document.querySelectorAll('[data-tema-rotulo]').forEach(function (el) {
      el.textContent = escuro ? 'Tema claro' : 'Tema escuro';
    });
  }
  document.querySelectorAll('[data-tema-alternar]').forEach(function (botao) {
    botao.addEventListener('click', function () {
      var novo = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro';
      raiz.dataset.tema = novo;
      gravar('tema', novo);
      rotularTema();
    });
  });
  rotularTema();

  var aviso = document.getElementById('aviso-cookies');
  var consentimento = window.bibliaConsentimento;
  if (aviso && consentimento) {
    var mostrarAviso = function (visivel) {
      aviso.hidden = !visivel;
      document.body.classList.toggle('com-aviso', visivel);
    };
    if (consentimento.guardado === null) mostrarAviso(true);
    document.addEventListener('click', function (evento) {
      var botao = evento.target.closest('[data-consentimento]');
      if (!botao) return;
      var acao = botao.getAttribute('data-consentimento');
      if (acao === 'abrir') { mostrarAviso(true); return; }
      consentimento.gravar(acao === 'aceitar');
      mostrarAviso(false);
    });
  }

  var escalas = ['1', '1.15', '1.3'];
  document.querySelectorAll('[data-escala]').forEach(function (botao) {
    botao.addEventListener('click', function () {
      var atual = getComputedStyle(raiz).getPropertyValue('--escala').trim() || '1';
      var i = escalas.indexOf(atual);
      var nova = escalas[(i + 1) % escalas.length];
      raiz.style.setProperty('--escala', nova);
      gravar('escala', nova);
    });
  });

  var capitulo = document.querySelector('[data-capitulo]');
  if (capitulo) {
    gravar('ultimo', JSON.stringify({ titulo: capitulo.dataset.titulo, url: capitulo.dataset.url }));
  }

  var continuar = document.querySelector('[data-continuar]');
  if (continuar) {
    try {
      var ultimo = JSON.parse(ler('ultimo'));
      if (ultimo && ultimo.url) {
        continuar.href = ultimo.url;
        continuar.querySelector('[data-continuar-titulo]').textContent = ultimo.titulo;
        continuar.hidden = false;
      }
    } catch (e) {}
  }

  var abas = document.querySelectorAll('[data-aba]');
  if (abas.length) {
    var mostrar = function (id) {
      abas.forEach(function (a) { a.setAttribute('aria-selected', a.dataset.aba === id ? 'true' : 'false'); });
      document.querySelectorAll('[data-painel]').forEach(function (p) { p.hidden = p.dataset.painel !== id; });
      gravar('testamento', id);
    };
    abas.forEach(function (a) {
      a.addEventListener('click', function () { mostrar(a.dataset.aba); });
    });
    mostrar(ler('testamento') === 'nt' ? 'nt' : 'vt');
  }

  var grade = document.querySelector('[data-livro]');
  if (grade) {
    try {
      var u = JSON.parse(ler('ultimo'));
      if (u && u.url) {
        grade.querySelectorAll('a').forEach(function (a) {
          if (a.getAttribute('href') === u.url) a.setAttribute('aria-current', 'true');
        });
      }
    } catch (e) {}
  }
})();
