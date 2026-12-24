/* Portal CIJ 2.0 — núcleo: Firebase (sob demanda), sessão, utilidades de UI.
   Sem dependências externas fora do Firebase quando o modo "live" está ativo. */

import { APP } from "./data.js";

const CFG = window.CIJ_CONFIG || {};
const LS_CFG = "cij.firebase.config";

/* ------------------------------ utilidades ------------------------------ */
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const uid = () => (crypto?.randomUUID?.() || "r_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
export const norm = (v) => String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export const fmt = {
  money(v) {
    const n = Number(v);
    if (!isFinite(n)) return "—";
    return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  },
  num(v) {
    const n = Number(v);
    return isFinite(n) ? n.toLocaleString("pt-BR") : "—";
  },
  date(v) {
    const d = toDate(v);
    return d ? d.toLocaleDateString("pt-BR") : "—";
  },
  dateTime(v) {
    const d = toDate(v);
    return d ? d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—";
  },
  short(v) {
    const d = toDate(v);
    if (!d) return "—";
    const diff = (Date.now() - d.getTime()) / 60000;
    if (diff < 1) return "agora";
    if (diff < 60) return Math.round(diff) + " min atrás";
    if (diff < 1440) return Math.round(diff / 60) + " h atrás";
    if (diff < 43200) return Math.round(diff / 1440) + " d atrás";
    return fmt.date(d);
  },
};

export function toDate(v) {
  if (!v) return null;
  if (v?.toDate) { try { return v.toDate(); } catch { return null; } }
  if (typeof v === "number") return new Date(v < 1e12 ? v * 1000 : v);
  const d = new Date(v);
  return isNaN(d) ? null : d;
}

/* tom visual a partir do texto de um status — funciona com qualquer nomenclatura */
export function tone(raw) {
  const s = norm(raw);
  if (!s) return "slate";
  if (/(cancel|recus|reprov|atras|venc|perdid|urgent|critic|inativo|devolv|rejeit)/.test(s)) return "bad";
  if (/(finaliz|conclu|aprovad|pago|entreg|liberad|ok\b|ativo|resolvid|realizad|faturad|disponiv|baixad)/.test(s)) return "ok";
  if (/(aguard|pend|abert|triagem|orcament|orcamento|entrada|revis|solicitad|separac|em analise|backlog)/.test(s)) return "warn";
  if (/(andamento|agend|execu|enviad|em rota|montag|teste|colet|transit|aprovac)/.test(s)) return "info";
  return "slate";
}

/* ------------------------------ UI: toast ------------------------------ */
export function toast(msg, kind = "") {
  const host = $("#toasts");
  if (!host) return;
  const t = document.createElement("div");
  t.className = "toast " + kind;
  t.textContent = msg;
  host.appendChild(t);
  setTimeout(() => { t.style.opacity = "0"; t.style.transition = "opacity .25s"; setTimeout(() => t.remove(), 260); }, 3200);
}

/* ------------------------------ UI: modal ------------------------------ */
export function openModal({ title, body, footer, width }) {
  const m = $("#modal");
  $("#modal-title").textContent = title || "";
  $("#modal-body").innerHTML = body || "";
  $("#modal-foot").innerHTML = footer || "";
  if (width) m.querySelector(".modal-box").style.width = width;
  m.hidden = false;
  const first = m.querySelector("input,select,textarea,button");
  setTimeout(() => first?.focus?.(), 40);
  return m;
}
export function closeModal() {
  const m = $("#modal");
  m.hidden = true;
  $("#modal-body").innerHTML = "";
  $("#modal-foot").innerHTML = "";
}
export function confirmDialog({ title, message, confirmText = "Confirmar", danger = false }) {
  return new Promise((resolve) => {
    openModal({
      title,
      body: `<p style="color:var(--text-2);font-size:13.5px">${esc(message)}</p>`,
      footer: `<button class="btn btn-ghost" data-x="0">Cancelar</button><button class="btn ${danger ? "btn-danger" : "btn-primary"}" data-x="1">${esc(confirmText)}</button>`,
    });
    const done = (v) => { closeModal(); resolve(v); };
    $("#modal-foot").onclick = (e) => { const b = e.target.closest("button"); if (b) done(b.dataset.x === "1"); };
    $("#modal-x").onclick = () => done(false);
  });
}

/* ------------------------------ UI: drawer ------------------------------ */
export function openDrawer(html) {
  const d = $("#drawer");
  d.querySelector(".drawer-inner").innerHTML = html;
  d.hidden = false;
}
export function closeDrawer() { $("#drawer").hidden = true; }

/* ------------------------------ tema ------------------------------ */
export function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  localStorage.setItem("cij.theme", t);
  const use = $("#theme-btn use");
  if (use) use.setAttribute("href", t === "dark" ? "#i-moon" : "#i-sun");
}

/* ------------------------------ sessão / firebase ------------------------------ */
export const session = { mode: "demo", user: null, db: null, auth: null, ready: false };

export function savedConfig() {
  try {
    const raw = localStorage.getItem(LS_CFG);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
export function currentFirebaseConfig() {
  const saved = savedConfig();
  const base = CFG.firebase || {};
  const merged = { ...base, ...(saved || {}) };
  return merged.apiKey ? merged : null;
}
export function saveFirebaseConfig(obj) {
  localStorage.setItem(LS_CFG, JSON.stringify(obj));
}
export function clearFirebaseConfig() { localStorage.removeItem(LS_CFG); }

/* extrai o objeto de configuração de um texto colado (snippet do console ou JSON) */
export function parseFirebaseSnippet(text) {
  const s = String(text || "");
  const grab = (k) => {
    const m = s.match(new RegExp(k + `\\s*[:=]\\s*["']([^"']+)["']`));
    return m ? m[1] : "";
  };
  const out = {
    apiKey: grab("apiKey"),
    authDomain: grab("authDomain"),
    projectId: grab("projectId"),
    storageBucket: grab("storageBucket"),
    messagingSenderId: grab("messagingSenderId"),
    appId: grab("appId"),
  };
  if (!out.apiKey || !out.projectId) return null;
  return out;
}

let firebaseModules = null;

export async function bootFirebase() {
  const cfg = currentFirebaseConfig();
  if (!cfg) return false;
  const v = CFG.firebaseVersion || "11.6.1";
  const base = `https://www.gstatic.com/firebasejs/${v}`;
  const [appMod, authMod, fsMod] = await Promise.all([
    import(`${base}/firebase-app.js`),
    import(`${base}/firebase-auth.js`),
    import(`${base}/firebase-firestore.js`),
  ]);
  firebaseModules = { ...appMod, ...authMod, ...fsMod };
  const app = appMod.initializeApp(cfg);
  const auth = authMod.getAuth(app);
  let db;
  try {
    db = fsMod.initializeFirestore(app, {
      localCache: fsMod.persistentLocalCache({ tabManager: fsMod.persistentMultipleTabManager() }),
    });
  } catch {
    db = fsMod.getFirestore(app);
  }
  session.auth = auth;
  session.db = db;
  session.mode = "live";

  authMod.setPersistence(auth, authMod.browserLocalPersistence).catch(() => {});
  return new Promise((resolve) => {
    authMod.onAuthStateChanged(auth, (user) => {
      session.user = user || null;
      session.ready = true;
      resolve(!!user);
    });
  });
}

export async function login(email, password, keep = true) {
  const m = firebaseModules;
  if (!m) throw new Error("Firebase não configurado.");
  if (keep) await m.setPersistence(session.auth, m.browserLocalPersistence).catch(() => {});
  else await m.setPersistence(session.auth, m.browserSessionPersistence).catch(() => {});
  await m.signInWithEmailAndPassword(session.auth, email.trim(), password);
}

export async function logout() {
  if (session.auth && firebaseModules) await firebaseModules.signOut(session.auth).catch(() => {});
  session.user = null;
}

export async function resetPassword(email) {
  if (!firebaseModules) throw new Error("Firebase não configurado.");
  await firebaseModules.sendPasswordResetEmail(session.auth, email.trim());
}

/* ------------------------------ erros ------------------------------ */
export function explainError(e) {
  const code = e?.code || "";
  const map = {
    "auth/invalid-credential": "E-mail ou senha incorretos.",
    "auth/wrong-password": "Senha incorreta.",
    "auth/user-not-found": "Não encontramos uma conta com esse e-mail.",
    "auth/too-many-requests": "Muitas tentativas. Aguarde alguns minutos e tente de novo.",
    "auth/invalid-email": "E-mail inválido.",
    "auth/network-request-failed": "Sem conexão com o servidor. Verifique sua internet.",
    "permission-denied": "Seu usuário não tem permissão para esta ação.",
    "unavailable": "Serviço temporariamente indisponível. Tente novamente.",
  };
  return map[code] || e?.message || "Algo deu errado.";
}

export const APP_META = APP;

