/* Portal CIJ 2.0 — telas. Tudo é gerado a partir do catálogo de dados. */

import { $, $$, esc, fmt, tone, toast, openModal, closeModal, confirmDialog, openDrawer, closeDrawer, explainError, session, uid, norm } from "./core.js";
import { ENT, pick, pickKey, cellText, list, save, remove, sumField, centsOf } from "./data.js";

/* ================================ helpers ================================ */
const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;

function pageHead({ title, lede, actions = "", tabs = "" }) {
  return `${tabs ? `<div class="tabs-row">${tabs}</div>` : ""}
  <div class="page-head">
    <div><h1>${esc(title)}</h1>${lede ? `<p class="lede">${esc(lede)}</p>` : ""}</div>
    <div class="spacer"></div>
    <div class="row wrap">${actions}</div>
  </div>`;
}

function tabsHTML(tabs) {
  return `<div class="segmented">${tabs.map((t) => `<a href="${t.href}" class="${t.active ? "active" : ""}">${esc(t.label)}</a>`).join("")}</div>`;
}

function paginate(rows, page, size) {
  const total = Math.max(1, Math.ceil(rows.length / size));
  const p = Math.min(Math.max(1, page), total);
  return { page: p, total, slice: rows.slice((p - 1) * size, p * size) };
}

function matchSearch(rec, q, keys) {
  if (!q) return true;
  const needle = norm(q);
  return keys.some((k) => norm(rec[k]).includes(needle));
}

function csvDownload(entity, rows) {
  const ent = ENT[entity];
  const head = ent.cols.map((c) => c.l);
  const lines = [head.join(";")].concat(rows.map((r) => ent.cols.map((c) => String(cellText(c, r)).replace(/;/g, ",")).join(";")));
  const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `cij-${ent.col.replace(/_/g, "-")}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast(`${rows.length} registro(s) exportado(s)`, "ok");
}

function dateInput(v) {
  if (!v) return "";
  const d = v?.toDate ? v.toDate() : new Date(typeof v === "number" ? (v < 1e12 ? v * 1000 : v) : v);
  return isNaN(d) ? "" : d.toISOString().slice(0, 10);
}

/* ================================ tabela genérica ================================ */
export function renderCollection(root, entity, opts = {}) {
  const ent = ENT[entity];
  const state = { rows: [], q: "", filter: {}, page: 1, size: 12, loading: true, error: null };
  const tabs = opts.tabs || [];

  root.innerHTML = `${pageHead({
    title: ent.many, lede: ent.desc, tabs: tabsHTML(tabs),
    actions: `<button class="btn btn-ghost" id="c-exp" title="Exportar CSV">${icon("download")} Exportar</button>
              <button class="btn btn-primary" id="c-new">${icon("plus")} Novo</button>`,
  })}
  <div class="card">
    <div class="toolbar">
      <div class="search">${icon("search")}<input id="c-search" type="search" placeholder="Buscar em ${esc(ent.many.toLowerCase())}…" aria-label="Buscar"></div>
      <div id="c-filters" class="row wrap"></div>
      <span class="meta" id="c-meta"></span>
    </div>
    <div class="table-wrap" id="c-table"><div class="loading-rows">${'<div class="skel" style="height:34px"></div>'.repeat(6)}</div></div>
    <div class="tfoot" id="c-foot"></div>
  </div>`;

  const api = {
    async load() {
      state.loading = true; state.error = null; draw();
      try { state.rows = await list(entity); } catch (e) { state.error = explainError(e); }
      state.loading = false; state.page = 1; draw();
    },
    destroy() {},
  };

  function filtered() {
    const fkeys = Object.entries(state.filter).filter(([, v]) => v);
    return state.rows.filter((r) => matchSearch(r, state.q, ent.search || []) && fkeys.every(([ci, v]) => norm(pick(r, ent.filters[ci].k, "")) === norm(v)));
  }

  function buildFilters() {
    const host = $("#c-filters", root);
    if (!host) return;
    host.innerHTML = (ent.filters || []).map((f, i) => {
      const vals = [...new Set(state.rows.map((r) => String(pick(r, f.k, "") || "")).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
      if (!vals.length) return "";
      return `<select class="select" data-fi="${i}" aria-label="${esc(f.l)}"><option value="">${esc(f.l)}: todos</option>${vals.map((v) => `<option value="${esc(v)}" ${state.filter[i] === v ? "selected" : ""}>${esc(v)}</option>`).join("")}</select>`;
    }).join("");
  }

  function draw() {
    const host = $("#c-table", root);
    const meta = $("#c-meta", root);
    const foot = $("#c-foot", root);
    if (!host) return;
    buildFilters();

    if (state.loading) { meta.textContent = ""; foot.innerHTML = ""; return; }

    if (state.error) {
      host.innerHTML = `<div class="empty"><div class="ic">${icon("shield")}</div><strong>Não foi possível carregar</strong><span>${esc(state.error)}</span></div>`;
      foot.innerHTML = ""; meta.textContent = ""; return;
    }

    const rows = filtered();
    meta.textContent = rows.length === state.rows.length ? `${state.rows.length} registro(s)` : `${rows.length} de ${state.rows.length}`;

    if (!state.rows.length) {
      host.innerHTML = `<div class="empty"><div class="ic">${icon("box")}</div><strong>Nada por aqui ainda</strong><span>Quando houver registros, eles aparecem nesta lista.</span><button class="btn btn-quiet" id="c-new-empty">${icon("plus")} Criar o primeiro</button></div>`;
      foot.innerHTML = "";
      $("#c-new-empty", host)?.addEventListener("click", () => openRecordForm(entity, null, () => api.load()));
      return;
    }
    if (!rows.length) {
      host.innerHTML = `<div class="empty"><div class="ic">${icon("search")}</div><strong>Nenhum resultado</strong><span>Ajuste a busca ou os filtros.</span><button class="btn btn-ghost" id="c-clear">Limpar filtros</button></div>`;
      foot.innerHTML = "";
      $("#c-clear", host)?.addEventListener("click", () => { state.q = ""; state.filter = {}; state.page = 1; $("#c-search", root).value = ""; draw(); });
      return;
    }

    const { page, total, slice } = paginate(rows, state.page, state.size);
    state.page = page;
    host.innerHTML = `<table class="tbl"><thead><tr>${ent.cols.map((c) => `<th class="${c.num ? "num" : ""}">${esc(c.l)}</th>`).join("")}</tr></thead>
      <tbody>${slice.map((r, i) => `<tr data-row="${rows.indexOf(r)}">${ent.cols.map((c) => {
        const txt = cellText(c, r);
        const cls = [c.num ? "num" : "", c.w || ""].filter(Boolean).join(" ");
        return `<td class="${cls}">${c.kind === "badge" ? `<span class="tag ${tone(txt)}">${esc(txt)}</span>` : `<span class="ellipsis" title="${esc(txt)}">${esc(txt)}</span>`}</td>`;
      }).join("")}</tr>`).join("")}</tbody></table>`;

    foot.innerHTML = `<span>Página ${page} de ${total}</span><div class="pager">
        <button data-pg="-1" ${page <= 1 ? "disabled" : ""} aria-label="Anterior"><svg style="transform:rotate(180deg)"><use href="#i-chev"/></svg></button>
        <button data-pg="1" ${page >= total ? "disabled" : ""} aria-label="Próxima"><svg><use href="#i-chev"/></svg></button></div>`;

    host.querySelectorAll("tr[data-row]").forEach((tr) => tr.addEventListener("click", () => {
      const rec = rows[Number(tr.dataset.row)];
      openRecordDrawer(entity, rec, () => api.load());
    }));
    foot.querySelectorAll("[data-pg]").forEach((b) => b.addEventListener("click", () => { state.page += Number(b.dataset.pg); draw(); host.scrollIntoView({ block: "nearest" }); }));

    if (ent.sum && opts.showSum !== false) {
      const totals = ent.sum.map((k) => `${esc(labelOf(entity, k))}: ${fmt.money(sumField(rows, [k]))}`).join(" · ");
      meta.innerHTML += `<span style="margin-left:10px;color:var(--text)">${totals}</span>`;
    }
  }

  $("#c-search", root).addEventListener("input", (e) => { state.q = e.target.value; state.page = 1; draw(); });
  $("#c-filters", root).addEventListener("change", (e) => { const s = e.target.closest("[data-fi]"); if (s) { state.filter[s.dataset.fi] = s.value; state.page = 1; draw(); } });
  $("#c-new", root).addEventListener("click", () => openRecordForm(entity, null, () => api.load()));
  $("#c-exp", root).addEventListener("click", () => csvDownload(entity, filtered()));

  api.load();
  return api;
}

function labelOf(entity, key) {
  const ent = ENT[entity];
  const f = ent.cols.find((c) => c.k.includes(key));
  return f ? f.l : key;
}

/* ================================ detalhe (drawer) ================================ */
function humanize(k) {
  return String(k).replace(/([A-Z])/g, " $1").replace(/[_-]/g, " ").replace(/^./, (c) => c.toUpperCase()).replace(/\s+/g, " ").trim();
}

function renderValue(v, key) {
  if (v == null || v === "") return "—";
  if (v?.toDate) return fmt.dateTime(v.toDate());
  if (v?.seconds) return fmt.dateTime(new Date(v.seconds * 1000));
  if (typeof v === "boolean") return v ? "Sim" : "Não";
  if (/ISO$|Em$|At$|data|date/i.test(key) && typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v)) return fmt.dateTime(v);
  if (/valor|total|preco|custo/i.test(key) && typeof v === "number") return fmt.money(v);
  if (/centavos/i.test(key) && typeof v === "number") return fmt.money(v / 100);
  if (typeof v === "object") return esc(JSON.stringify(v).slice(0, 200));
  return esc(String(v));
}

export function openRecordDrawer(entity, rec, onChanged) {
  const ent = ENT[entity];
  const skip = new Set(["id", "atualizadoEmISO"]);
  const title = pick(rec, ent.cols[0].k, ent.one);
  const body = Object.entries(rec)
    .filter(([k, v]) => !skip.has(k) && v !== undefined && v !== null && v !== "" && typeof v !== "object")
    .map(([k, v]) => `<dt>${esc(humanize(k))}</dt><dd>${renderValue(v, k)}</dd>`).join("");
  const extra = Object.entries(rec).filter(([k, v]) => !skip.has(k) && v && typeof v === "object" && !v.toDate && !v.seconds)
    .map(([k, v]) => `<dt>${esc(humanize(k))}</dt><dd><code class="mono small">${esc(JSON.stringify(v).slice(0, 160))}</code></dd>`).join("");

  openDrawer(`<div class="drawer-head"><div><h3>${esc(String(title))}</h3><span class="muted small">${esc(ent.one)}</span></div><button class="icon-btn" id="dr-x" aria-label="Fechar">${icon("close")}</button></div>
    <div class="drawer-body"><dl class="kv">${body}${extra || ""}</dl></div>
    <div class="drawer-foot"><button class="btn btn-ghost" id="dr-del">Excluir</button><button class="btn btn-primary" id="dr-edit">Editar</button></div>`);

  $("#dr-x").onclick = closeDrawer;
  $("#dr-edit").onclick = () => { closeDrawer(); openRecordForm(entity, rec, onChanged); };
  $("#dr-del").onclick = async () => {
    const ok = await confirmDialog({ title: `Excluir ${ent.one}?`, message: "Essa ação remove o registro definitivamente.", confirmText: "Excluir", danger: true });
    if (!ok) return;
    try { await remove(entity, rec.id); toast("Registro excluído", "ok"); closeDrawer(); onChanged?.(); }
    catch (e) { toast(explainError(e), "err"); }
  };
}

/* ================================ formulário ================================ */
export function openRecordForm(entity, rec, onSaved) {
  const ent = ENT[entity];
  const editing = !!rec;

  const fieldHTML = ent.form.map((f) => {
    const col = ent.cols.find((c) => c.k.includes(f.k));
    let val = rec ? rec[f.k] : "";
    if (val === undefined || val === "") {
      const key = rec && col ? pickKey(rec, col.k) : null;
      if (rec && col) val = pick(rec, col.k, "");
    }
    val = val ?? "";
    const type = f.type || "text";
    const cls = `field ${f.full ? "full" : ""}`;
    const req = f.req ? "required" : "";
    if (type === "textarea") return `<label class="${cls}"><span>${esc(f.l)}</span><textarea data-fk="${esc(f.k)}" ${req}>${esc(val)}</textarea></label>`;
    if (type === "select") return `<label class="${cls}"><span>${esc(f.l)}</span><select data-fk="${esc(f.k)}" ${req}><option value="">—</option>${(f.opts || []).map((o) => `<option ${String(val) === o ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>`;
    if (type === "date") return `<label class="${cls}"><span>${esc(f.l)}</span><input type="date" data-fk="${esc(f.k)}" value="${esc(dateInput(val))}" ${req}></label>`;
    const inputType = type === "number" ? "number" : type === "money" ? "text" : "text";
    return `<label class="${cls}"><span>${esc(f.l)}</span><input type="${inputType}" ${type === "number" ? 'step="any"' : ""} data-fk="${esc(f.k)}" value="${esc(type === "money" ? (val === "" ? "" : String(val).replace(".", ",")) : val)}" ${req}></label>`;
  }).join("");

  openModal({
    title: editing ? `Editar ${ent.one}` : `Novo · ${ent.one}`,
    body: `<form id="rec-form" class="form-grid" autocomplete="off">${fieldHTML}</form>`,
    footer: `<button class="btn btn-ghost" id="rec-cancel">Cancelar</button><button class="btn btn-primary" id="rec-save">${editing ? "Salvar alterações" : "Criar"}</button>`,
  });

  const submit = async () => {
    const form = $("#rec-form");
    if (!form.reportValidity()) return;
    const out = rec ? { ...rec } : { id: uid(), criadoEmISO: new Date().toISOString() };
    for (const f of ent.form) {
      const el = form.querySelector(`[data-fk="${CSS.escape(f.k)}"]`);
      if (!el) continue;
      let v = el.value;
      const type = f.type || "text";
      if (type === "money") v = v === "" ? "" : Number(String(v).replace(/\./g, "").replace(",", ".")) || 0;
      if (type === "number") v = v === "" ? "" : Number(v);
      const col = ent.cols.find((c) => c.k.includes(f.k));
      const key = rec && col ? pickKey(rec, col.k) : f.k;
      out[key] = v;
      if (key !== f.k && out[f.k] === undefined) out[f.k] = v;
    }
    try {
      await save(entity, out);
      closeModal();
      toast(editing ? "Alterações salvas" : `${ent.one[0].toUpperCase() + ent.one.slice(1)} criado`, "ok");
      onSaved?.();
    } catch (e) { toast(explainError(e), "err"); }
  };

  $("#rec-save").onclick = submit;
  $("#rec-cancel").onclick = closeModal;
  $("#rec-form").addEventListener("submit", (e) => { e.preventDefault(); submit(); });
  $("#rec-form").addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") { e.preventDefault(); submit(); } });
}

/* ================================ início ================================ */
export async function renderHome(root, go) {
  root.innerHTML = `${pageHead({ title: "Visão geral", lede: "O que precisa de atenção agora, em uma tela." })}
    <div class="kpis" id="h-kpis">${Array.from({ length: 4 }, () => `<div class="kpi"><div class="skel" style="width:50%;height:11px"></div><div class="skel" style="width:40%;height:26px;margin-top:14px"></div><div class="skel" style="width:70%;height:10px;margin-top:10px"></div></div>`).join("")}</div>
    <div class="grid" style="grid-template-columns:1.1fr .9fr" id="h-mid">
      <div class="card"><div class="card-h"><h3>Ordens por etapa</h3></div><div class="card-b"><div class="bars" id="h-bars-os"><div class="skel" style="height:14px"></div><div class="skel" style="height:14px"></div><div class="skel" style="height:14px"></div></div></div></div>
      <div class="card"><div class="card-h"><h3>Despesas por categoria</h3></div><div class="card-b"><div class="bars" id="h-bars-desp"><div class="skel" style="height:14px"></div><div class="skel" style="height:14px"></div><div class="skel" style="height:14px"></div></div></div></div>
    </div>
    <div class="grid" style="grid-template-columns:1.1fr .9fr;margin-top:16px" id="h-low">
      <div class="card"><div class="card-h"><h3>Últimas ordens de serviço</h3><a class="link" href="#/os">Ver todas</a></div><div class="card-b"><div class="feed" id="h-feed"><div class="skel" style="height:40px"></div><div class="skel" style="height:40px"></div><div class="skel" style="height:40px"></div></div></div></div>
      <div class="card"><div class="card-h"><h3>Precisa de atenção</h3></div><div class="card-b"><div class="feed" id="h-alerts"></div></div></div>
    </div>`;

  const emptyRow = (txt) => `<div class="muted small" style="padding:14px 0">${esc(txt)}</div>`;

  let os = [], pecas = [], desp = [], comAzul = [], parque = [], cert = [], req = [];
  try {
    [os, pecas, desp, comAzul, parque, cert, req] = await Promise.all([
      list("os").catch(() => []), list("pecas").catch(() => []), list("despesas").catch(() => []),
      list("comAzul").catch(() => []), list("parque").catch(() => []), list("cert").catch(() => []), list("requisicoes").catch(() => []),
    ]);
  } catch (e) { toast(explainError(e), "err"); }

  const aberta = (r) => String(pick(r, ["etapa", "status", "stage"], "")).toUpperCase() !== "FINALIZADOS";
  const osOpen = os.filter(aberta).length;
  const lowStock = pecas.filter((p) => Number(pick(p, ["quantidade", "saldo", "estoque", "qtd"], 0)) <= Number(pick(p, ["minimo", "estoqueMinimo", "min"], 0))).length;
  const now = new Date();
  const despMes = desp.filter((d) => { const dt = new Date(pick(d, ["data", "dataDespesa", "dataISO"], 0)); return dt.getMonth() === now.getMonth() && dt.getFullYear() === now.getFullYear(); });
  const despTotal = despMes.reduce((a, d) => a + (centsOf(d) || 0), 0);
  const comPagar = comAzul.filter((c) => norm(pick(c, ["status", "situacao"], "")) !== "paga").reduce((a, c) => a + (Number(pick(c, ["comissao", "valorComissao", "totalComissao"], 0)) || 0), 0);

  $("#h-kpis").innerHTML = [
    { l: "OS em aberto", v: osOpen, f: `${os.length} ordens no total`, ic: "wrench", c: "var(--brand)" },
    { l: "Peças em alerta", v: lowStock, f: "abaixo do estoque mínimo", ic: "cube", c: lowStock ? "var(--warn)" : "var(--ok)" },
    { l: "Despesas do mês", v: fmt.money(despTotal), f: `${despMes.length} lançamento(s)`, ic: "receipt", c: "var(--info)" },
    { l: "Comissões a pagar", v: fmt.money(comPagar), f: "linha Azul em aberto", ic: "chart", c: "var(--ok)" },
  ].map((k) => `<div class="kpi" style="--kc:${k.c}"><div class="k-label"><i>${icon(k.ic)}</i>${esc(k.l)}</div><div class="k-value">${esc(String(k.v))}</div><div class="k-foot">${esc(k.f)}</div></div>`).join("");

  const stageCount = {};
  os.forEach((r) => { const s = String(pick(r, ["etapa", "status", "stage"], "—") || "—").toUpperCase(); stageCount[s] = (stageCount[s] || 0) + 1; });
  const osMax = Math.max(1, ...Object.values(stageCount));
  const stageTone = (s) => ({ warn: "#d99a2b", info: "#3b82f6", ok: "#17a673", bad: "#d64545" }[tone(s)] || "#94a3b8");
  $("#h-bars-os").innerHTML = Object.keys(stageCount).length
    ? Object.entries(stageCount).sort((a, b) => b[1] - a[1]).map(([s, n]) => `<div class="bar-row"><span class="ellipsis" title="${esc(s)}">${esc(s)}</span><div class="bar-track"><div class="bar-fill" style="width:${(n / osMax) * 100}%;--bc:${stageTone(s)}"></div></div><span class="val">${n}</span></div>`).join("")
    : emptyRow("Sem ordens para mostrar.");

  const catSum = {};
  desp.forEach((d) => { const c = pick(d, ["categoria", "tipo"], "Outros"); catSum[c] = (catSum[c] || 0) + (centsOf(d) || 0); });
  const catMax = Math.max(1, ...Object.values(catSum));
  $("#h-bars-desp").innerHTML = Object.keys(catSum).length
    ? Object.entries(catSum).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([c, v], i) => `<div class="bar-row"><span class="ellipsis" title="${esc(c)}">${esc(c)}</span><div class="bar-track"><div class="bar-fill" style="width:${(v / catMax) * 100}%;--bc:${["#0f6fd6", "#3b82f6", "#60a5fa", "#93c5fd", "#bfdbfe", "#dbeafe"][i % 6]}"></div></div><span class="val">${fmt.money(v).replace("R$", "").trim()}</span></div>`).join("")
    : emptyRow("Sem despesas no período.");

  const feed = os.slice(0, 6);
  $("#h-feed").innerHTML = feed.length ? feed.map((r) => {
    const etapa = cellText(ENT.os.cols[4], r);
    return `<div class="feed-row"><div class="feed-ic">${icon("wrench")}</div><div class="feed-main"><strong>${esc(pick(r, ["numero", "numeroOS", "os"], "OS") + " · " + pick(r, ["clienteNome", "cliente"], "Cliente"))}</strong><small>${esc(pick(r, ["equipamento", "modelo"], "—"))} · ${esc(fmt.short(pick(r, ["criadoEmISO", "criadoEm", "createdAt", "dataAbertura"])))}</small></div><span class="tag ${tone(etapa)}">${esc(etapa)}</span></div>`;
  }).join("") : emptyRow("Nenhuma ordem registrada.");

  const alerts = [];
  if (lowStock) alerts.push({ ic: "cube", t: `${lowStock} peça(s) abaixo do mínimo`, s: "Estoque de peças", href: "#/estoque/pecas" });
  const emManut = parque.filter((p) => /manuten/i.test(norm(pick(p, ["status", "situacao"], "")))).length;
  if (emManut) alerts.push({ ic: "cube", t: `${emManut} máquina(s) em manutenção`, s: "Parque de máquinas", href: "#/parque" });
  const certPend = cert.filter((c) => /pendente|revis/i.test(norm(pick(c, ["status", "situacao"], "")))).length;
  if (certPend) alerts.push({ ic: "shield", t: `${certPend} certificação(ões) pendentes`, s: "Certificação", href: "#/certificacoes" });
  const reqPend = req.filter((r) => /pendente/i.test(norm(pick(r, ["status", "situacao"], "")))).length;
  if (reqPend) alerts.push({ ic: "doc", t: `${reqPend} requisição(ões) aguardando`, s: "Requisições de material", href: "#/requisicoes" });
  $("#h-alerts").innerHTML = alerts.length ? alerts.map((a) => `<a class="feed-row" href="${a.href}"><div class="feed-ic">${icon(a.ic)}</div><div class="feed-main"><strong>${esc(a.t)}</strong><small>${esc(a.s)}</small></div>${icon("chev")}</a>`).join("") : emptyRow("Tudo em dia. Nada pendente por aqui.");

  const mid = $("#h-mid"), low = $("#h-low");
  if (window.matchMedia("(max-width: 900px)").matches) { mid.style.gridTemplateColumns = "1fr"; low.style.gridTemplateColumns = "1fr"; }
}

/* ================================ configurações ================================ */
export function renderSettings(root, ctx) {
  const live = session.mode === "live";
  root.innerHTML = `${pageHead({ title: "Configurações", lede: "Conexão, aparência e informações do portal." })}
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr));align-items:start">
    <div class="card"><div class="card-h"><h3>Conexão com o Firebase</h3></div><div class="card-b" style="display:grid;gap:12px">
      <div class="row">${live ? `<span class="pill ok">conectado</span><span class="muted small">${esc(session.user?.email || "")}</span>` : `<span class="pill warn">modo demonstração</span>`}</div>
      <p class="muted small">${live ? "Os dados exibidos vêm do seu projeto Firebase, nas mesmas coleções do portal antigo." : "Os dados são exemplos salvos neste navegador. Conecte o Firebase para trabalhar com os dados reais."}</p>
      <div class="row wrap"><button class="btn btn-primary" id="s-connect">${live ? "Trocar conexão" : "Conectar ao Firebase"}</button>${live ? `<button class="btn btn-ghost" id="s-disconnect">Desconectar</button>` : ""}</div>
    </div></div>

    <div class="card"><div class="card-h"><h3>Aparência</h3></div><div class="card-b" style="display:grid;gap:12px">
      <p class="muted small">O tema claro ou escuro fica salvo neste dispositivo.</p>
      <div class="row"><button class="btn btn-ghost" id="s-theme">Alternar tema</button></div>
    </div></div>

    <div class="card"><div class="card-h"><h3>Dados de demonstração</h3></div><div class="card-b" style="display:grid;gap:12px">
      <p class="muted small">Restaura os exemplos originais do modo demonstração.</p>
      <div class="row"><button class="btn btn-ghost" id="s-reset">Restaurar exemplos</button></div>
    </div></div>

    <div class="card"><div class="card-h"><h3>Sobre</h3></div><div class="card-b"><dl class="kv">
      <dt>Portal</dt><dd>Grupo CIJ</dd><dt>Versão</dt><dd>2.0</dd><dt>Build</dt><dd>${esc(ctx.build)}</dd>
      <dt>Modo</dt><dd>${live ? "Firebase" : "Demonstração"}</dd><dt>Base de dados</dt><dd class="mono small">artifacts/plataforma-cij/public/data</dd>
    </dl></div></div>
  </div>`;

  $("#s-connect", root)?.addEventListener("click", () => ctx.openSetup());
  $("#s-disconnect", root)?.addEventListener("click", async () => {
    const ok = await confirmDialog({ title: "Desconectar o Firebase?", message: "O portal volta para o modo demonstração neste navegador.", confirmText: "Desconectar" });
    if (ok) ctx.disconnect();
  });
  $("#s-theme", root)?.addEventListener("click", ctx.toggleTheme);
  $("#s-reset", root)?.addEventListener("click", () => { ctx.resetDemo(); toast("Exemplos restaurados", "ok"); location.reload(); });
}

