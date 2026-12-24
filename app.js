/* Portal CIJ 2.0 — entrada do app: sessão, navegação, rotas, busca rápida. */

import {
  $, $$, esc, toast, applyTheme, bootFirebase, currentFirebaseConfig, saveFirebaseConfig, clearFirebaseConfig,
  parseFirebaseSnippet, login, logout, resetPassword, explainError, session, openModal, closeModal, confirmDialog,
} from "./core.js";
import { ENT, APP, list, resetDemo } from "./data.js";
import { renderHome, renderCollection, renderSettings } from "./views.js";

/* ---------------------------------- navegação ---------------------------------- */
const NAV = [
  { group: "Operação", items: [
    { route: "#/home", label: "Visão geral", icon: "home", key: "home" },
    { route: "#/os", label: "Assistência técnica", icon: "wrench", key: "os" },
    { route: "#/parque", label: "Parque de máquinas", icon: "cube", key: "parque" },
    { route: "#/certificacoes", label: "Certificações", icon: "shield", key: "cert" },
  ]},
  { group: "Estoque", items: [
    { route: "#/estoque/pecas", label: "Peças", icon: "cube", key: "pecas" },
    { route: "#/estoque/novos", label: "Máquinas novas", icon: "box", key: "novos" },
    { route: "#/estoque/geral", label: "Estoque geral", icon: "box", key: "geral" },
    { route: "#/requisicoes", label: "Requisições", icon: "doc", key: "requisicoes" },
  ]},
  { group: "Cadastros", items: [
    { route: "#/cadastros/clientes", label: "Clientes", icon: "users", key: "clientes" },
    { route: "#/cadastros/equipamentos", label: "Equipamentos", icon: "cube", key: "equipamentos" },
    { route: "#/cadastros/consumiveis", label: "Consumíveis", icon: "tag", key: "consumiveis" },
    { route: "#/precos", label: "Tabelas de preço", icon: "receipt", key: "precos" },
  ]},
  { group: "Financeiro", items: [
    { route: "#/despesas", label: "Despesas", icon: "receipt", key: "despesas" },
    { route: "#/comissoes", label: "Comissões", icon: "chart", key: "comissoes" },
    { route: "#/custos", label: "Custos & margens", icon: "chart", key: "custos" },
  ]},
  { group: "Gestão", items: [
    { route: "#/veiculos", label: "Veículos", icon: "truck", key: "veiculos" },
    { route: "#/vendas", label: "Vendas e saídas", icon: "tag", key: "vendas" },
    { route: "#/usuarios", label: "Usuários e acessos", icon: "users", key: "usuarios" },
    { route: "#/config", label: "Configurações", icon: "gear", key: "config" },
  ]},
];

const TABS_OS = [
  { label: "Ordens de serviço", href: "#/os", entity: "os" },
  { label: "OSR · legado", href: "#/os/osr", entity: "osr" },
];
const TABS_COM = [
  { label: "Linha Azul", href: "#/comissoes/azul", entity: "comAzul" },
  { label: "Consumíveis", href: "#/comissoes/consumiveis", entity: "comCons" },
  { label: "Representantes", href: "#/comissoes/representantes", entity: "comRep" },
];

/* rota → página */
function resolve(hash) {
  const h = (hash || "#/home").split("?")[0];
  const mk = (tabs) => tabs.map((t) => ({ ...t, active: t.href === h }));
  switch (h) {
    case "#/home": return { key: "home", title: "Visão geral", sub: "Painel do dia", render: (v, ctx) => renderHome(v, ctx.go) };
    case "#/os": return { key: "os", title: "Assistência técnica", sub: "Ordens de serviço", render: (v) => renderCollection(v, "os", { tabs: mk(TABS_OS) }) };
    case "#/os/osr": return { key: "os", title: "Assistência técnica", sub: "OSR · legado", render: (v) => renderCollection(v, "osr", { tabs: mk(TABS_OS) }) };
    case "#/parque": return { key: "parque", title: "Parque de máquinas", entity: "parque" };
    case "#/certificacoes": return { key: "cert", title: "Certificações", entity: "cert" };
    case "#/estoque/pecas": return { key: "pecas", title: "Estoque de peças", entity: "pecas" };
    case "#/estoque/novos": return { key: "novos", title: "Máquinas novas", entity: "novos" };
    case "#/estoque/geral": return { key: "geral", title: "Estoque geral", entity: "geral" };
    case "#/requisicoes": return { key: "requisicoes", title: "Requisições de material", entity: "requisicoes" };
    case "#/cadastros/clientes": return { key: "clientes", title: "Clientes", entity: "clientes" };
    case "#/cadastros/equipamentos": return { key: "equipamentos", title: "Equipamentos", entity: "equipamentos" };
    case "#/cadastros/consumiveis": return { key: "consumiveis", title: "Consumíveis", entity: "consumiveis" };
    case "#/precos": return { key: "precos", title: "Tabelas de preço", entity: "precos" };
    case "#/despesas": return { key: "despesas", title: "Despesas", entity: "despesas" };
    case "#/comissoes": case "#/comissoes/azul": return { key: "comissoes", title: "Comissões", sub: "Linha Azul", render: (v) => renderCollection(v, "comAzul", { tabs: mk(TABS_COM) }) };
    case "#/comissoes/consumiveis": return { key: "comissoes", title: "Comissões", sub: "Consumíveis", render: (v) => renderCollection(v, "comCons", { tabs: mk(TABS_COM) }) };
    case "#/comissoes/representantes": return { key: "comissoes", title: "Comissões", sub: "Representantes", render: (v) => renderCollection(v, "comRep", { tabs: mk(TABS_COM) }) };
    case "#/custos": return { key: "custos", title: "Custos & margens", entity: "custos" };
    case "#/veiculos": return { key: "veiculos", title: "Veículos", entity: "veiculos" };
    case "#/vendas": return { key: "vendas", title: "Vendas e saídas", entity: "vendas" };
    case "#/usuarios": return { key: "usuarios", title: "Usuários e acessos", entity: "usuarios" };
    case "#/config": return { key: "config", title: "Configurações", sub: "Conexão e preferências", render: (v, ctx) => renderSettings(v, ctx) };
    default: return null;
  }
}

/* ---------------------------------- navegação lateral ---------------------------------- */
function renderNav(activeKey) {
  $("#nav").innerHTML = NAV.map((g) => `<div class="nav-group">${esc(g.group)}</div>${g.items.map((it) => `<a class="nav-item ${it.key === activeKey ? "active" : ""}" href="${it.route}" ${it.key === activeKey ? 'aria-current="page"' : ""}>${icon(it.icon)}<span>${esc(it.label)}</span></a>`).join("")}`).join("");
}

const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;

/* ---------------------------------- roteador ---------------------------------- */
let currentCleanup = null;

async function route() {
  const hash = location.hash || "#/home";
  let page = resolve(hash);
  if (!page) { location.hash = "#/home"; return; }
  if (page.entity) {
    const ent = ENT[page.entity];
    page.render = (v) => renderCollection(v, page.entity);
    page.sub = page.sub || `${ent.many}`;
  }
  const view = $("#view");
  $("#page-title").textContent = page.title;
  $("#page-sub").textContent = page.sub || "";
  document.title = `${page.title} · Portal CIJ`;
  renderNav(page.key);
  closeDrawerIfOpen();
  $("#sidebar").classList.remove("open");
  $("#scrim").hidden = true;

  currentCleanup?.();
  const ctx = { go: (h) => { location.hash = h; }, build: APP.build, toggleTheme: toggleTheme, openSetup, disconnect: doDisconnect, resetDemo };
  try {
    const api = page.render(view, ctx);
    await api;
  } catch (e) {
    view.innerHTML = `<div class="empty"><div class="ic">${icon("shield")}</div><strong>Não foi possível abrir esta tela</strong><span>${esc(explainError(e))}</span></div>`;
  }
}
function closeDrawerIfOpen() { const d = $("#drawer"); if (d && !d.hidden) d.hidden = true; }

/* ---------------------------------- topo: tema, notificações, usuário ---------------------------------- */
function toggleTheme() {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
}

let notifRows = null;
async function openNotifications() {
  const pop = $("#notif-pop");
  if (!pop.hidden) { pop.hidden = true; return; }
  pop.innerHTML = `<div class="menu-head"><strong>Notificações</strong><span class="muted small">Avisos internos do portal</span></div><div id="np-list" style="max-height:60dvh;overflow:auto"><div class="notif"><div class="n-ic">•</div><div class="muted small">Carregando…</div></div></div>`;
  pop.hidden = false;
  positionPop(pop, $("#bell-btn"));
  try {
    if (!notifRows) notifRows = await list("notificacoes");
    pop.querySelector("#np-list").innerHTML = notifRows.length ? notifRows.slice(0, 12).map((n) => {
      const t = String(n.titulo || n.title || "Aviso");
      const m = String(n.mensagem || n.message || n.texto || "");
      const tipo = String(n.tipo || n.level || "info");
      const cls = tipo === "warning" ? "warn" : tipo === "danger" ? "bad" : tipo === "success" ? "ok" : "info";
      return `<div class="notif"><div class="n-ic" style="background:var(--${cls}-bg);color:var(--${cls})">•</div><div><strong>${esc(t)}</strong><p>${esc(m)}</p></div></div>`;
    }).join("") : `<div class="empty" style="padding:28px"><strong>Sem notificações</strong></div>`;
  } catch (e) {
    pop.querySelector("#np-list").innerHTML = `<div class="notif"><div class="n-ic">!</div><div class="muted small">${esc(explainError(e))}</div></div>`;
  }
}

function positionPop(pop, anchor) {
  const r = anchor.getBoundingClientRect();
  pop.style.top = (r.bottom + 8) + "px";
  pop.style.left = Math.max(8, Math.min(r.left - 200, window.innerWidth - pop.offsetWidth - 8)) + "px";
  pop.style.right = "auto";
}

function openUserMenu() {
  const pop = $("#user-pop");
  if (!pop.hidden) { pop.hidden = true; return; }
  const u = session.user || {};
  const name = u.displayName || (u.email || "Usuário").split("@")[0];
  pop.innerHTML = `<div class="menu-head"><strong>${esc(name)}</strong><span class="muted small">${esc(u.email || "modo demonstração")}</span></div>
    <a class="menu-item" href="#/config">${icon("gear")} Configurações</a>
    <button class="menu-item" id="um-theme">${icon("sun")} Alternar tema</button>
    <button class="menu-item danger" id="um-out">${icon("arrow")} Sair</button>`;
  pop.hidden = false;
  positionPop(pop, $("#user-chip"));
  pop.querySelector("#um-theme").onclick = () => { toggleTheme(); pop.hidden = true; };
  pop.querySelector("#um-out").onclick = async () => { pop.hidden = true; await doLogout(); };
}

/* ---------------------------------- busca rápida (paleta) ---------------------------------- */
let paletteIndex = 0;
function paletteItems(query) {
  const q = String(query || "").toLowerCase().trim();
  const all = [];
  NAV.forEach((g) => g.items.forEach((it) => all.push({ label: it.label, group: g.group, href: it.route, icon: it.icon })));
  ["#/os/osr", "#/comissoes/azul", "#/comissoes/consumiveis", "#/comissoes/representantes"].forEach((h) => {
    const p = resolve(h);
    if (p) all.push({ label: p.title + (p.sub ? " · " + p.sub : ""), group: "Atalhos", href: h, icon: "arrow" });
  });
  return q ? all.filter((i) => (i.label + " " + i.group).toLowerCase().includes(q)) : all;
}

function openPalette() {
  const p = $("#palette");
  p.hidden = false;
  const input = $("#palette-input");
  input.value = ""; paletteIndex = 0;
  drawPalette("");
  setTimeout(() => input.focus(), 30);
}
function closePalette() { $("#palette").hidden = true; }

function drawPalette(q) {
  const items = paletteItems(q);
  const list = $("#palette-list");
  if (!items.length) { list.innerHTML = `<div class="empty" style="padding:30px"><strong>Nada encontrado</strong><span>Tente outro termo.</span></div>`; return; }
  paletteIndex = Math.min(paletteIndex, items.length - 1);
  list.innerHTML = items.map((it, i) => `<a class="p-item ${i === paletteIndex ? "sel" : ""}" href="${it.href}" data-pi="${i}">${icon(it.icon)}<span>${esc(it.label)}</span><small>${esc(it.group)}</small></a>`).join("");
  list.querySelectorAll(".p-item").forEach((a) => a.addEventListener("click", closePalette));
}

/* ---------------------------------- conexão / configuração ---------------------------------- */
function openSetup() {
  const cfg = currentFirebaseConfig();
  openModal({
    title: "Conectar ao Firebase",
    body: `<p class="muted small" style="font-size:12.5px">No Firebase Console, abra <strong>Configurações do projeto → Seus apps → SDK do Firebase</strong> e copie o objeto <code>firebaseConfig</code>. Cole-o inteiro abaixo — o portal extrai os campos sozinho.</p>
      <label class="field"><span>Objeto de configuração</span><textarea id="setup-text" rows="8" spellcheck="false" placeholder='const firebaseConfig = {\n  apiKey: "...",\n  authDomain: "plataforma-cij.firebaseapp.com",\n  ...\n};'>${cfg ? esc(JSON.stringify(cfg, null, 2)) : ""}</textarea></label>
      <p class="form-error" id="setup-err" hidden></p>`,
    footer: `<button class="btn btn-ghost" id="setup-cancel">Cancelar</button><button class="btn btn-primary" id="setup-save">Conectar e recarregar</button>`,
  });
  $("#setup-cancel").onclick = closeModal;
  $("#setup-save").onclick = () => {
    const parsed = parseFirebaseSnippet($("#setup-text").value);
    if (!parsed) { const e = $("#setup-err"); e.hidden = false; e.textContent = "Não consegui identificar apiKey e projectId no texto colado."; return; }
    saveFirebaseConfig(parsed);
    location.reload();
  };
}

async function doDisconnect() {
  clearFirebaseConfig();
  await logout();
  location.reload();
}

async function doLogout() {
  await logout();
  if (session.mode === "live") { location.reload(); return; }
  // demo: volta para a tela de entrada
  session.user = null;
  showLogin();
}

/* ---------------------------------- login ---------------------------------- */
function showLogin() {
  $("#app").hidden = true;
  $("#login").hidden = false;
  $("#boot").hidden = true;
  const hasCfg = !!currentFirebaseConfig();
  $("#login-demo").hidden = !hasCfg ? false : location.search !== "?live";
  $("#login-mode-note").textContent = hasCfg ? "Use seu e-mail corporativo." : "Sem conexão configurada — você pode explorar em modo demonstração.";
  $("#login-form").hidden = false;
}

function bindLogin() {
  const form = $("#login-form");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#login-error");
    err.hidden = true;
    const btn = $("#login-submit");
    btn.disabled = true; btn.textContent = "Entrando…";
    try {
      await login($("#login-email").value, $("#login-pass").value, $("#login-keep").checked);
      location.reload();
    } catch (ex) {
      err.hidden = false; err.textContent = explainError(ex);
    } finally { btn.disabled = false; btn.textContent = "Entrar"; }
  });
  $("#forgot").addEventListener("click", async () => {
    const email = $("#login-email").value.trim();
    if (!email) { toast("Informe seu e-mail primeiro", "err"); $("#login-email").focus(); return; }
    try { await resetPassword(email); toast("Enviamos o link de redefinição para seu e-mail", "ok"); }
    catch (ex) { toast(explainError(ex), "err"); }
  });
  $("#demo-enter").addEventListener("click", () => {
    session.mode = "demo";
    session.user = { email: "demo@grupocij.com.br", displayName: "Modo demonstração" };
    showApp();
  });
  $("#open-setup").addEventListener("click", openSetup);
}

/* ---------------------------------- app ---------------------------------- */
function showApp() {
  $("#login").hidden = true;
  $("#boot").hidden = true;
  $("#app").hidden = false;
  const u = session.user || {};
  const name = u.displayName || (u.email || "Usuário").split("@")[0];
  $("#user-name").textContent = name;
  $("#user-avatar").textContent = (name || "?").trim().slice(0, 1).toUpperCase();
  $("#ws-user").textContent = u.email || "—";
  $("#ws-role").textContent = session.mode === "live" ? "Portal CIJ" : "Modo demonstração";
  $("#mode-pill").textContent = session.mode === "live" ? "ao vivo" : "demonstração";
  $("#build-info").textContent = "v" + APP.version;
  applyTheme(document.documentElement.dataset.theme || "light");
  renderNav("home");
  route();
  pingBell();
}

async function pingBell() {
  try {
    notifRows = await list("notificacoes");
    $("#bell-dot").hidden = !notifRows.length;
  } catch { /* silencioso */ }
}

function bindApp() {
  window.addEventListener("hashchange", route);

  $("#nav-open").addEventListener("click", () => { $("#sidebar").classList.add("open"); $("#scrim").hidden = false; });
  $("#nav-close").addEventListener("click", () => { $("#sidebar").classList.remove("open"); $("#scrim").hidden = true; });
  $("#scrim").addEventListener("click", () => { $("#sidebar").classList.remove("open"); $("#scrim").hidden = true; });

  $("#palette-btn").addEventListener("click", openPalette);
  $("#palette-input").addEventListener("input", (e) => { paletteIndex = 0; drawPalette(e.target.value); });
  $("#palette").addEventListener("click", (e) => { if (e.target.id === "palette") closePalette(); });

  $("#theme-btn").addEventListener("click", toggleTheme);
  $("#bell-btn").addEventListener("click", openNotifications);
  $("#user-chip").addEventListener("click", openUserMenu);

  $("#modal-x").addEventListener("click", closeModal);
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (!$("#app").hidden) openPalette(); return; }
    if (e.key === "Escape") {
      if (!$("#modal").hidden) closeModal();
      else if (!$("#palette").hidden) closePalette();
      else if (!$("#drawer").hidden) closeDrawerIfOpen();
      else { $("#notif-pop").hidden = true; $("#user-pop").hidden = true; }
      return;
    }
    if (!$("#palette").hidden) {
      const items = paletteItems($("#palette-input").value);
      if (e.key === "ArrowDown") { e.preventDefault(); paletteIndex = (paletteIndex + 1) % items.length; drawPalette($("#palette-input").value); }
      if (e.key === "ArrowUp") { e.preventDefault(); paletteIndex = (paletteIndex - 1 + items.length) % items.length; drawPalette($("#palette-input").value); }
      if (e.key === "Enter" && items[paletteIndex]) { e.preventDefault(); location.hash = items[paletteIndex].href; closePalette(); }
    }
  });

  document.addEventListener("click", (e) => {
    const pop = $("#notif-pop"), up = $("#user-pop");
    if (!pop.hidden && !pop.contains(e.target) && !e.target.closest("#bell-btn")) pop.hidden = true;
    if (!up.hidden && !up.contains(e.target) && !e.target.closest("#user-chip")) up.hidden = true;
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1100) { $("#sidebar").classList.remove("open"); $("#scrim").hidden = true; }
  });
}

/* ---------------------------------- partida ---------------------------------- */
async function boot() {
  applyTheme(document.documentElement.dataset.theme || "light");
  bindLogin();
  bindApp();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }

  if (!currentFirebaseConfig()) { showLogin(); return; }

  try {
    const signedIn = await bootFirebase();
    if (signedIn) showApp(); else showLogin();
  } catch (e) {
    console.warn("[Portal CIJ] Firebase indisponível:", e);
    toast("Não foi possível falar com o Firebase. Abrindo em modo demonstração.", "err");
    session.mode = "demo";
    session.user = { email: "demo@grupocij.com.br", displayName: "Modo demonstração" };
    showApp();
  }
}

boot();

