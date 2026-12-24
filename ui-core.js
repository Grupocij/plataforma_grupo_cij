/* ============================================================
   Portal Grupo CIJ — ui-core.js
   Camada única de utilidades e de comportamento de interface.

   1. window.UI        -> toast, modal de confirmação, escape e formatadores
   2. window.alert()   -> passa a ser um toast (303 chamadas nativas)
   3. menus do topo    -> abrem por clique e por teclado, não só no hover
   4. menu mobile      -> gerado a partir do menu do topo (uma só lista)
   5. item atual       -> marcado com aria-current no menu
   6. abas de módulo    -> Comissões, Estoque, Despesas
   7. menu sem repetição -> cada módulo em uma só� categoria

   Carregado pelo core.js. Não depende de nenhuma página em específico.
   ============================================================ */
(function () {
  'use strict';

  /* ---- carrega o base.css (uma vez por página) ------------------------ */
  try {
    if (!document.querySelector('link[data-cij-ui-css]')) {
      var css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'base.css?v=20261224';
      css.setAttribute('data-cij-ui-css', '1');
      document.head.appendChild(css);
    }
  } catch (e) {}

  /* ---------- escape e formatadores (antes copiados em cada página) ---- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(v) {
    var n = Number(v);
    return isFinite(n) ? n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--';
  }
  function date(v) {
    if (!v) return '--';
    var d = v instanceof Date ? v : new Date(v);
    return isNaN(d.getTime()) ? String(v) : d.toLocaleDateString('pt-BR');
  }
  function dateTime(v) {
    if (!v) return '--';
    var d = v instanceof Date ? v : new Date(v);
    return isNaN(d.getTime()) ? String(v) : d.toLocaleString('pt-BR');
  }

  /* ------------------------------- toast ------------------------------ */
  function stack() {
    var el = document.getElementById('cij-toast-stack');
    if (!el) {
      el = document.createElement('div');
      el.id = 'cij-toast-stack';
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    return el;
  }
  var ICONS = {
    success: 'fa-circle-check', error: 'fa-circle-exclamation',
    warning: 'fa-triangle-exclamation', info: 'fa-circle-info'
  };

  function toast(message, type, ms) {
    type = ICONS[type] ? type : 'info';
    var text = String(message == null ? '' : message).trim() || 'Concluído.';
    var el = document.createElement('div');
    el.className = 'cij-toast ' + type;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.innerHTML = '<i class="fa-solid ' + ICONS[type] + '"></i><div>' + esc(text) + '</div>';
    stack().appendChild(el);
    var life = Math.max(2800, Math.min(9000, ms || (1400 + text.length * 45)));
    var close = function () {
      el.classList.add('leaving');
      setTimeout(function () { el.remove(); }, 220);
    };
    el.addEventListener('click', close);
    setTimeout(close, life);
    return el;
  }

  /* --------------------------- confirmação --------------------------- */
  /* Modal próprio para quando o código precisar de uma decisão explícita.
     Mantém a semântica de Promise<boolean>.                              */
  function confirmDialog(message, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var back = document.createElement('div');
      back.className = 'cij-modal-backdrop';
      back.innerHTML =
        '<div class="cij-modal" role="dialog" aria-modal="true">' +
          '<h3>' + esc(opts.title || 'Confirmar') + '</h3>' +
          '<p>' + esc(String(message == null ? '' : message)).replace(/\n/g, '<br>') + '</p>' +
          '<div class="cij-modal-actions">' +
            '<button type="button" data-act="cancel">' + esc(opts.cancelText || 'Cancelar') + '</button>' +
            '<button type="button" data-act="ok" class="' + (opts.danger ? 'danger' : 'primary') + '">' +
              esc(opts.okText || 'Confirmar') + '</button>' +
          '</div>' +
        '</div>';
      function done(v) {
        document.removeEventListener('keydown', onKey);
        back.remove();
        resolve(v);
      }
      function onKey(e) {
        if (e.key === 'Escape') done(false);
        if (e.key === 'Enter') done(true);
      }
      back.addEventListener('click', function (e) {
        if (e.target === back) return done(false);
        var b = e.target.closest('button[data-act]');
        if (b) done(b.getAttribute('data-act') === 'ok');
      });
      document.addEventListener('keydown', onKey);
      document.body.appendChild(back);
      var ok = back.querySelector('button[data-act="ok"]');
      if (ok) ok.focus();
    });
  }

  window.UI = {
    esc: esc, money: money, date: date, dateTime: dateTime,
    toast: toast, confirm: confirmDialog,
    skeleton: function (el, height) {
      if (!el) return;
      el.innerHTML = '<div class="cij-skeleton" style="height:' + (height || 14) + 'px"></div>'.repeat(3);
    }
  };

  /* -------- alert() nativo vira toast ---------------------------------
     alert() não retorna valor, então a troca é transparente. confirm()
     é usado dentro de if() (fluxo síncrono) e por isso não é substituído:
     um modal assíncrono devolveria Promise truthy e excluiria por engano. */
  window.alert = function (msg) { toast(msg, 'info'); };
  window.confirmUI = confirmDialog;

  /* ---------------------- menus do topo por clique -------------------- */
  function setupDropdowns() {
    document.querySelectorAll('.nav-category').forEach(function (cat) {
      if (cat.getAttribute('data-cij-menu') === '1') return;
      var btn = cat.querySelector(':scope > button');
      var panel = cat.querySelector(':scope > div');
      if (!btn || !panel) return;
      cat.setAttribute('data-cij-menu', '1');

      panel.classList.add('nav-dropdown');
      btn.setAttribute('type', 'button');
      btn.setAttribute('aria-haspopup', 'true');
      btn.setAttribute('aria-expanded', 'false');

      function set(open) {
        cat.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        set(!cat.classList.contains('is-open'));
      });
      btn.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          set(true);
          var first = panel.querySelector('a');
          if (first) first.focus();
        }
        if (e.key === 'Escape') { set(false); btn.focus(); }
      });
      cat.addEventListener('mouseenter', function () {
        if (window.matchMedia('(hover: hover)').matches) set(true);
      });
      cat.addEventListener('mouseleave', function () {
        if (window.matchMedia('(hover: hover)').matches) set(false);
      });
      cat.addEventListener('focusout', function (e) {
        if (!cat.contains(e.relatedTarget)) set(false);
      });
    });

    document.addEventListener('click', function (e) {
      if (e.target.closest('.nav-category')) return;
      document.querySelectorAll('.nav-category.is-open').forEach(function (c) {
        c.classList.remove('is-open');
        var b = c.querySelector(':scope > button');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      document.querySelectorAll('.nav-category.is-open').forEach(function (c) {
        c.classList.remove('is-open');
        var b = c.querySelector(':scope > button');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------- menu mobile derivado do menu do topo ----------------
     Antes o core.js mantinha um segundo cadastro (globalModulesMap) com os
     módulos: todo módulo novo precisava ser lembrado em dois lugares.     */
  function canSee(url) {
    try {
      return typeof window.portalTemAcessoModulo === 'function'
        ? window.portalTemAcessoModulo(url) !== false
        : true;
    } catch (e) { return true; }
  }

  function buildMobileMenu() {
    var box = document.getElementById('mobile-menu-container');
    var nav = document.getElementById('desktop-nav-menu');
    if (!box || !nav) return;
    var groups = nav.querySelectorAll('.nav-category');
    if (!groups.length) return;

    var html = '<a href="index.html" class="flex items-center gap-3 p-3 bg-slate-800 rounded-xl text-slate-200 text-sm font-bold border border-slate-700 hover:bg-slate-700">' +
               '<i class="fa-solid fa-house text-blue-400 w-5 text-center"></i> Início</a>';

    groups.forEach(function (g) {
      var titleBtn = g.querySelector(':scope > button');
      if (!titleBtn) return;
      var links = Array.prototype.slice.call(g.querySelectorAll('a.nav-item')).filter(function (a) {
        return a.getAttribute('data-cij-oculto') !== '1' && canSee(a.getAttribute('data-module')) && a.style.display !== 'none';
      });
      if (!links.length) return;
      var label = (titleBtn.innerText || '').replace(/\s+/g, ' ').trim();
      if (!label) return;
      html += '<div class="pt-3 pb-1 px-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">' +
              esc(label) + '</div>';
      links.forEach(function (a) {
        var icon = a.querySelector('i');
        var iconCls = icon ? icon.className : 'fa-solid fa-circle';
        var h4 = a.querySelector('h4');
        var name = (h4 && h4.textContent) || a.getAttribute('title') || a.getAttribute('href') || '';
        var secret = a.getAttribute('data-module') === 'diretoria-custos.html' ? ' mobile-secret' : '';
        html += '<a href="' + esc(a.getAttribute('href')) + '" class="' + secret +
                ' flex items-center gap-3 p-3 bg-slate-800 rounded-xl text-slate-200 text-sm font-bold border border-slate-700 hover:bg-slate-700">' +
                '<i class="' + esc(iconCls) + ' w-5 text-center"></i> ' + esc(String(name).trim()) + '</a>';
      });
    });

    if (box.getAttribute('data-cij-sig') === html) return;  // já está assim
    box.setAttribute('data-cij-sig', html);
    box.innerHTML = html;
  }

  function observeMobileMenu() {
    var box = document.getElementById('mobile-menu-container');
    if (!box || box.getAttribute('data-cij-obs') === '1') return;
    box.setAttribute('data-cij-obs', '1');
    buildMobileMenu();
    new MutationObserver(function () {
      // o core.js reescreve este bloco ao aplicar permissões; refazemos a
      // partir do menu do topo para que a lista volte agrupada.
      if (box.getAttribute('data-cij-sig') === null || box.innerHTML.indexOf('uppercase tracking-wider') === -1) {
        box.removeAttribute('data-cij-sig');
        buildMobileMenu();
      }
    }).observe(box, { childList: true });
  }

  /* --------------------- item atual marcado no menu ------------------ */
  function markCurrent() {
    var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('#desktop-nav-menu a.nav-item').forEach(function (a) {
      var href = (a.getAttribute('href') || '').split('?')[0].toLowerCase();
      if (href && hree === here) {
        a.setAttribute('aria-current', 'page');
        a.classList.add('bg-slate-100');
      }
    });
  }

  /* ================= ABAS DE MÓDULO =====================================
     Varias telas resolvem a mesma tarefa em arquivos diferentes:
     Comissoes (4), Estoque (3) e Despesas (2). Em vez de continuar com
     varios itens de menu, a pagina mostra uma faixa de abas no topo —
     o usuario entra pelo módulo e troca de aba. E s o navegacao: os
     arquivos e os dados do Firestore continuam como estão.
     ==================================================================== */
  var CIJ_ABAS = [
    { titulo: 'Comissões', paginas: [
      { url: 'comissoes_beta.html', label: 'Gestão' },
      { url: 'comissoes-azul.html', label: 'Azul' },
      { url: 'comissoes-consumiveis.html', label: 'Consumíveis' },
      { url: 'comissoes-representantes.html', label: 'Representantes' }
    ]},
    { titulo: 'Estoque', paginas: [
      { url: 'estoque_pecas.html', label: 'Peças' },
      { url: 'estoque-novos.html', label: 'Equipamentos novos' },
      { url: 'estoque.html', label: 'Geral / usados' }
    ]},
    { titulo: 'Despesas', paginas: [
      { url: 'despesas.html', label: 'Lançamentos' },
      { url: 'dashboard_despesas.html', label: 'Dashboard' }
    ]}
  ];

  function buildTabs() {
    if (document.querySelector('.cij-tabs')) return;
    var aqui = (location.pathname.split('/').pop() || '').toLowerCase();
    var grupo = null;
    CIJ_ABAS.forEach(function (g) {
      g.paginas.forEach(function (p) { if (p.url.toLowerCase() === aqui) grupo = g; });
    });
    if (!grupo) return;

    var nav = document.createElement('nav');
    nav.className = 'cij-tabs';
    nav.setAttribute('aria-label', 'Abas do módulo ' + grupo.titulo);
    var html = '<span class="cij-tabs-title">' + esc(grupo.titulo) + '</span>';
    grupo.paginas.forEach(function (pg) {
      var atual = pg.url.toLowerCase() === aqui;
      html += '<a href="' + esc(pg.url) + '"' + (atual ? ' class="is-active" aria-current="page"' : '') + '>' +
              esc(pg.label) + '</a>';
    });
    nav.innerHTML = html;

    var host = document.getElementById('main-content');
    if (host) host.insertBefore(nav, host.firstChild);
    else {
      var header = document.querySelector('header');
      if (header && header.parentNode) header.parentNode.insertBefore(nav, header.nextSibling);
      else document.body.insertBefore(nav, document.body.firstChild);
    }
  }

  /* ================= MENU SEM REPETICAO ==============================
     O menu declara o mesmo módulo em duas categorias: Estoque aparece em
     Comercial e em Logistica; Vendas, Veiculos e Solicitacoes aparecem em
     Logistica e em Administrativo. Aqui cada módulo fica visivel só na
     categoria da qual ele é assunto, e as telas de Comissoes viram uma
     entrada s� (o módulo com abas).

     A marcacao � por atributo (data-cij-oculto), e nao por style.display,
     porque o core.js reaplica o display ao validar permissoes. A regra de
     esconder é do base.css, com !important.
     ===================================================================== */
  var MENU_OCULTAR = {
    comercial: ['requisicao_material.html', 'estoque_pecas.html', 'estoque-novos.html', 'estoque.html'],
    admin: ['solicitacoes-lista.html', 'veiculos.html', 'vendas.html', 'despesas.html'],
    estoque: ['admin.html'],
    financeiro: ['comissoes-azul.html', 'comissoes-consumiveis.html', 'comissoes-representantes.html']
  };
  var MENU_RENOMEAR = { 'comissoes_beta.html': 'Comissões' };

  function enxugarMenu() {
    Object.keys(MENU_OCULUAR).forEach(function (cat) {
      var box = document.getElementById('cat-' + cat);
      if (!box) return;
      MENU_OCULTAR[cat].forEach(function (url) {
        var a = box.querySelector('a.nav-item[data-module="' + url + '"]');
        if (a) a.setAttribute('data-cij-oculto', '1');
      });
    });
    Object.keys(MENU_RENOMEAR).forEach(function (url) {
      var h4 = document.querySelector('a.nav-item[data-module="' + url + '"] h4');
      if (h4) h4.textContent = MENU_RENOMEAR[url];
    });
  }

  function boot() {
    setupDropdowns();
    observeMobileMenu();
    markCurrent();
    buildTabs();
    enxugarMenu();
  }

  window.__cijUIReady = true;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () {
    // o core.js injeita o cabecalho e lO menu mobile depois deste arquivo ser
    // importado, então tentamos de novo quando a página termina de carregar.
    setTimeout(boot, 200);
    setTimeout(boot, 1200);
  });
})();
