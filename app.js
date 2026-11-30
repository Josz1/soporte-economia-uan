import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  onSnapshot,
  writeBatch
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// Configuración del proyecto Firebase (soporte-economia-uan)
const firebaseConfig = {
  apiKey: "AIzaSyCzjM8xVDNj5GO1Yx5qY3e3tiy-ydSlWDA",
  authDomain: "soporte-economia-uan.firebaseapp.com",
  projectId: "soporte-economia-uan",
  storageBucket: "soporte-economia-uan.firebasestorage.app",
  messagingSenderId: "1062306329747",
  appId: "1:1062306329747:web:0acced1edca3ecbe54c966"
};

// Catálogo oficial de espacios de la Unidad Académica de Economía (UAN)
const SEED_AULAS = [
  // Edificio 1 (Eco 1 al Eco 5)
  { id: "ed1-01", nombre: "Eco 1", edificio: "Edificio 1", piso: "Piso 1" },
  { id: "ed1-02", nombre: "Eco 2", edificio: "Edificio 1", piso: "Piso 1" },
  { id: "ed1-03", nombre: "Eco 3", edificio: "Edificio 1", piso: "Piso 1" },
  { id: "ed1-04", nombre: "Eco 4", edificio: "Edificio 1", piso: "Piso 1" },
  { id: "ed1-05", nombre: "Eco 5", edificio: "Edificio 1", piso: "Piso 1" },
  // Edificio 2 (Eco 6 al Eco 15, Taller, Laboratorios 1 y 2)
  { id: "ed2-06", nombre: "Eco 6", edificio: "Edificio 2", piso: "Piso 1" },
  { id: "ed2-07", nombre: "Eco 7", edificio: "Edificio 2", piso: "Piso 1" },
  { id: "ed2-08", nombre: "Eco 8", edificio: "Edificio 2", piso: "Piso 1" },
  { id: "ed2-09", nombre: "Eco 9", edificio: "Edificio 2", piso: "Piso 1" },
  { id: "ed2-10", nombre: "Eco 10", edificio: "Edificio 2", piso: "Piso 1" },
  { id: "ed2-11", nombre: "Eco 11", edificio: "Edificio 2", piso: "Piso 2" },
  { id: "ed2-12", nombre: "Eco 12", edificio: "Edificio 2", piso: "Piso 2" },
  { id: "ed2-13", nombre: "Eco 13", edificio: "Edificio 2", piso: "Piso 2" },
  { id: "ed2-14", nombre: "Eco 14", edificio: "Edificio 2", piso: "Piso 2" },
  { id: "ed2-15", nombre: "Eco 15", edificio: "Edificio 2", piso: "Piso 2" },
  { id: "ed2-taller", nombre: "Taller", edificio: "Edificio 2", piso: "Piso 1" },
  { id: "ed2-lab1", nombre: "Laboratorio 1", edificio: "Edificio 2", piso: "Piso 1" },
  { id: "ed2-lab2", nombre: "Laboratorio 2", edificio: "Edificio 2", piso: "Piso 2" },
  // Edificio Administrativo
  { id: "adm-p1-pos", nombre: "Posgrado de la Unidad Académica", edificio: "Edificio Administrativo", piso: "Piso 1" },
  { id: "adm-p1-cub", nombre: "Piso 1 · Cubículos 1 al 20", edificio: "Edificio Administrativo", piso: "Piso 1", maxCubiculo: 20 },
  { id: "adm-p2-p1", nombre: "Piso 2 · Puerta A (Cubículos 1 al 28)", edificio: "Edificio Administrativo", piso: "Piso 2", maxCubiculo: 28 },
  { id: "adm-p2-p2", nombre: "Piso 2 · Puerta B (Cubículos 1 al 22)", edificio: "Edificio Administrativo", piso: "Piso 2", maxCubiculo: 22 },
  { id: "adm-p3-p1", nombre: "Piso 3 · Puerta A (Cubículos 1 al 28)", edificio: "Edificio Administrativo", piso: "Piso 3", maxCubiculo: 28 },
  { id: "adm-p3-p2", nombre: "Piso 3 · Puerta B (Cubículos 1 al 22)", edificio: "Edificio Administrativo", piso: "Piso 3", maxCubiculo: 22 }
];

const SEED_USUARIOS = [
  {
    id: "usr-001",
    nombre: "Soporte Técnico Economía",
    correo: "soporte.economia@uan.edu.mx",
    rol: "Administrador",
    activo: true,
    fechaRegistro: new Date().toISOString()
  },
  {
    id: "usr-002",
    nombre: "Juan González",
    correo: "juan.gonzalez@uan.edu.mx",
    rol: "Usuario",
    activo: true,
    fechaRegistro: new Date().toISOString()
  },
  {
    id: "usr-003",
    nombre: "Josseph Paredes",
    correo: "22013190@uan.edu.mx",
    rol: "Administrador",
    activo: true,
    fechaRegistro: new Date().toISOString()
  }
];

// Estado global de la aplicación
const ADMIN_PIN = "2026"; // PIN inicial por defecto para cuentas nuevas de Administrador
const ALLOWED_DOMAIN = "@uan.edu.mx";
const SESSION_KEY = "uan_active_user_v1";
const LAST_EMAIL_KEY = "uan_last_email_v1";

function setSessionCookie(name, value, maxAgeSec = 31536000) {
  try {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAgeSec}; Path=/; SameSite=Lax${secure}`;
  } catch {}
}

function getSessionCookie(name) {
  try {
    const prefix = `${name}=`;
    const parts = (document.cookie || "").split(";");
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.startsWith(prefix)) {
        return decodeURIComponent(trimmed.slice(prefix.length));
      }
    }
  } catch {}
  return "";
}

function savePersistentSession(userObj) {
  if (!userObj) return;
  const serialized = JSON.stringify(userObj);
  try {
    localStorage.setItem(SESSION_KEY, serialized);
    if (userObj.correo) localStorage.setItem(LAST_EMAIL_KEY, userObj.correo);
  } catch {}
  setSessionCookie(SESSION_KEY, serialized, 31536000);
  if (userObj.correo) setSessionCookie(LAST_EMAIL_KEY, userObj.correo, 31536000);
}

function loadPersistentSession() {
  let raw = "";
  try { raw = localStorage.getItem(SESSION_KEY) || ""; } catch {}
  if (!raw) raw = getSessionCookie(SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && parsed.correo) {
      savePersistentSession(parsed);
      return parsed;
    }
  } catch {}
  return null;
}

function clearPersistentSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch {}
  setSessionCookie(SESSION_KEY, "", 0);
}

let db = null;
let useFirebase = false;
let currentUser = null;
let deferredInstallPrompt = null;
let recentSubmissions = [];
let recoveryState = null;
let onlyMyTickets = false;
let showDeletedAudit = false;
let ticketsInitialized = false;
let knownTicketSnapshots = new Map();
let mobileAlertsEnabled =
  localStorage.getItem("uan_admin_mobile_alerts") !== "0" &&
  typeof Notification !== "undefined" &&
  Notification.permission === "granted";
const _initialUrlParams = new URLSearchParams(window.location.search);
let pendingQrAula = _initialUrlParams.get("aula") || "";
let pendingQrEdificio = _initialUrlParams.get("edificio") || "";
if (pendingQrAula && window.history && window.history.replaceState) {
  window.history.replaceState({}, document.title, window.location.pathname);
}
let currentQrAulaObj = null;

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.innerWidth <= 768;
}

function updateNotifyButtonUI() {
  const box = $("admin-notify-box");
  const btn = $("btn-toggle-notify");
  const bellBtn = $("btn-topbar-notify");
  if (!currentUser) return;
  const isAdmin = currentUser.rol === "Administrador";
  if (box) box.classList.remove("hidden");

  const supported = "Notification" in window;
  const active = supported && mobileAlertsEnabled && Notification.permission === "granted";

  if (bellBtn) {
    bellBtn.classList.toggle("hidden", !supported);
    bellBtn.classList.toggle("active", active);
    bellBtn.title = active
      ? "Notificaciones y vibración activas (toca para desactivar)"
      : "Toca para activar notificaciones y vibración de nuevos reportes";
  }

  if (!btn) return;
  if (!supported) {
    btn.textContent = "Notificaciones no soportadas aquí";
    btn.disabled = true;
    return;
  }

  btn.disabled = false;
  const lbl = $("notify-box-label");
  if (lbl) {
    lbl.textContent = isAdmin
      ? "Notificaciones y vibración para soporte técnico"
      : "Avisos cuando atiendan tus reportes";
  }
  if (isAdmin) {
    btn.textContent = active ? "Alertas y vibración activas (Desactivar)" : "Activar alertas y vibración";
  } else {
    btn.textContent = active ? "Avisos de mis reportes activos (Desactivar)" : "Activar avisos de mis reportes";
  }
  btn.classList.toggle("btn-success", active);
  btn.classList.toggle("btn-outline", !active);
}

function triggerPhoneVibration(pattern = [260, 100, 260, 100, 340]) {
  if (navigator.vibrate) {
    try {
      navigator.vibrate(pattern);
    } catch {}
  }
}

async function ensureActiveServiceWorker() {
  if (!("serviceWorker" in navigator)) return null;
  try {
    let reg = await navigator.serviceWorker.getRegistration();
    if (!reg) {
      reg = await navigator.serviceWorker.register("sw.js");
    }
    const ready = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((resolve) => setTimeout(() => resolve(reg), 4000))
    ]);
    return ready || reg;
  } catch (e) {
    console.warn("SW no disponible:", e);
    return null;
  }
}

function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1174.66, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.28);
  } catch {}
}

async function sendBrowserNotification(title, body, tagKey = "") {
  triggerPhoneVibration([260, 100, 260, 100, 340]);
  playSoftChime();
  if (!("Notification" in window) || Notification.permission !== "granted") return false;
  const opts = {
    body,
    icon: "/assets/icon-512-any.png",
    badge: "/assets/logo-uan.png",
    vibrate: [260, 100, 260, 100, 340],
    renotify: true,
    requireInteraction: true,
    tag: tagKey || "soporte-uan-" + Date.now()
  };
  try {
    const reg = await ensureActiveServiceWorker();
    if (reg && typeof reg.showNotification === "function") {
      await reg.showNotification(title, opts);
      return true;
    }
  } catch (e) {
    console.warn("showNotification SW falló, intentando fallback:", e);
  }
  try {
    new Notification(title, { body, icon: "/assets/icon-512-any.png" });
    return true;
  } catch (e) {
    console.warn("No se pudo mostrar notificación:", e);
    return false;
  }
}

async function sendAdminPhoneNotification(title, body, tagKey = "") {
  if (!currentUser || currentUser.rol !== "Administrador") return;
  triggerPhoneVibration([260, 100, 260, 100, 340]);
  if (!mobileAlertsEnabled) return;
  await sendBrowserNotification(title, body, tagKey);
}

function getSeenCompletedSet(correo) {
  try {
    const key = "uan_seen_completed_" + String(correo || "").toLowerCase();
    const raw = localStorage.getItem(key);
    return raw ? new Set(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function saveSeenCompletedSet(correo, setObj) {
  try {
    const key = "uan_seen_completed_" + String(correo || "").toLowerCase();
    localStorage.setItem(key, JSON.stringify([...setObj]));
  } catch {}
}

function notifyUserTicketCompleted(t) {
  const msg = `Reporte completado: ${t.folio} (${t.aula}) ya fue atendido por soporte técnico.`;
  showToast(msg, true);
  sendBrowserNotification("Reporte completado · Soporte UAN", `Tu reporte ${t.folio} en ${t.aula} (${t.equipo}) ya fue atendido.`);
}

function checkUnseenCompletedForUser(ticketsList) {
  if (!currentUser || currentUser.rol === "Administrador") return;
  const email = (currentUser.correo || "").toLowerCase();
  if (!email) return;

  const myCompleted = ticketsList.filter(
    (t) => (t.correo || "").toLowerCase() === email && t.estatus === "Completado"
  );
  let seen = getSeenCompletedSet(email);
  const nowMs = Date.now();

  if (seen === null) {
    // Primera vez en este dispositivo: avisar solo si alguno se completó en las últimas 12 h
    seen = new Set();
    for (const t of myCompleted) {
      const closedMs = t.fechaCierre ? new Date(t.fechaCierre).getTime() : 0;
      if (closedMs && nowMs - closedMs < 12 * 60 * 60 * 1000) {
        notifyUserTicketCompleted(t);
      }
      seen.add(t.id);
    }
    saveSeenCompletedSet(email, seen);
    return;
  }

  let changed = false;
  for (const t of myCompleted) {
    if (!seen.has(t.id)) {
      notifyUserTicketCompleted(t);
      seen.add(t.id);
      changed = true;
    }
  }
  if (changed) saveSeenCompletedSet(email, seen);
}
let state = {
  tickets: [],
  usuarios: [],
  aulas: []
};
let pendingPhotoDataUrl = "";

function computePriority(categoria, descripcion = "", pcId = "") {
  const normDesc = String(descripcion || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const normPc = String(pcId || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  // 1. Riesgo eléctrico o daño físico grave -> siempre Alta
  if (/(humo|chispa|corto|quemad|olor a quemado|exploto|electrocut|fuego|sobrecalent)/.test(normDesc)) {
    return "Alta";
  }

  // 2. Urgencia académica explícita -> siempre Alta
  if (/(examen|exposicion|clase detenida|sin poder dar clase|urge|urgente|emergencia)/.test(normDesc)) {
    return "Alta";
  }

  const isTotalOutage = /(no prende|no enciende|no da imagen|sin senal|no proyecta|sin internet|no hay internet|no hay red|caido|sin conexion|no funciona|no sirve|no jala|roto|trozad|muerto|no arranca|pantalla negra|pantalla azul|bloquead)/.test(normDesc);
  const isPartialIssue = /(lento|lenta|intermitente|desconecta|borroso|parpadea|sin audio|cable|hdmi|vga|wifi|wi-fi|atascad|traba|error|falla|fallando|suelto|falso|no imprime|sin tinta|sin toner)/.test(normDesc);
  const isMinorIssue = /(mouse|raton|teclado|limpieza|sucio|actualizar|instalar|programa|software|volumen|ajustar|revisar|estetico|tapa|silla|boton flojo)/.test(normDesc);

  const isDocentePc = /(docente|maestro|profesor|escritorio|principal)/.test(normPc);
  const affectsWholeClass = categoria === "Proyector" || categoria === "Internet" || (categoria === "Computadora" && isDocentePc);

  // 3. Falla total en equipo que afecta a toda la clase -> Alta
  if (isTotalOutage && affectsWholeClass) {
    return "Alta";
  }

  // 4. Falla total en una sola PC de estudiante o impresora/otro -> Media (no detiene toda la clase)
  if (isTotalOutage && !affectsWholeClass) {
    return "Media";
  }

  // 5. Falla menor explícita (teclado, mouse, software, limpieza) -> Normal
  if (isMinorIssue && !isTotalOutage) {
    return "Normal";
  }

  // 6. Falla parcial o degradación -> Media
  if (isPartialIssue) {
    return "Media";
  }

  // 7. Por defecto según criticidad del equipo
  if (categoria === "Proyector" || categoria === "Internet") {
    return "Media";
  }
  return "Normal";
}

function getPriorityRank(prio) {
  if (prio === "Alta") return 1;
  if (prio === "Media") return 2;
  return 3;
}

function getEdificioForAula(aulaNombre) {
  const clean = String(aulaNombre || "");
  const exact = state.aulas.find((a) => a.nombre === clean);
  if (exact) return exact.edificio;
  const prefix = state.aulas.find((a) => clean.startsWith(a.nombre));
  if (prefix) return prefix.edificio;
  if (/administrativo|cub[ií]culo|posgrado|puerta/i.test(clean)) return "Edificio Administrativo";
  return "Sin edificio";
}

function updateCubiculoField() {
  const aulaVal = $("ticket-aula")?.value || "";
  const grp = $("ticket-cubiculo-group");
  const inp = $("ticket-cubiculo-num");
  if (!grp || !inp) return;

  const isCub = /cub[ií]culos/i.test(aulaVal);
  grp.classList.toggle("hidden", !isCub);
  inp.required = isCub;
  if (isCub) {
    const aulaObj = state.aulas.find((a) => a.nombre === aulaVal);
    const maxC = aulaObj?.maxCubiculo || (aulaVal.includes("28") ? 28 : aulaVal.includes("22") ? 22 : 20);
    inp.max = String(maxC);
    inp.placeholder = `Número del 1 al ${maxC}`;
  } else {
    inp.value = "";
  }
}

async function loadOfficialAulasCatalog() {
  const ok = await showConfirmDialog(
    "Cargar catálogo oficial",
    "Esto cargará los 24 espacios oficiales de la Unidad Académica de Economía (Edificio 1, Edificio 2 y Edificio Administrativo) en tu base de datos. ¿Deseas continuar?",
    "Sí, cargar catálogo"
  );
  if (!ok) return;

  try {
    if (useFirebase && db) {
      const batch = writeBatch(db);
      const seedIds = new Set(SEED_AULAS.map((a) => a.id));
      for (const oldA of state.aulas) {
        if (!seedIds.has(oldA.id)) {
          batch.delete(doc(db, "aulas", oldA.id));
        }
      }
      for (const a of SEED_AULAS) {
        batch.set(doc(db, "aulas", a.id), a);
      }
      await batch.commit();
    } else {
      state.aulas = [...SEED_AULAS];
      saveLocalState();
      renderAll();
    }
    showToast("Catálogo oficial de 24 espacios cargado");
  } catch (err) {
    console.error("Error cargando catálogo:", err);
    showToast("Error al cargar el catálogo oficial");
  }
}

// =========================================
// MENÚS DESPLEGABLES PERSONALIZADOS (CUSTOM SELECT)
// =========================================
function buildCustomSelect(selectEl) {
  if (!selectEl || selectEl.dataset.cselectReady === "1") return;
  selectEl.dataset.cselectReady = "1";
  selectEl.classList.add("cselect-native-hidden");

  const wrapper = document.createElement("div");
  wrapper.className = "cselect";
  wrapper.dataset.for = selectEl.id;

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "cselect-trigger";
  trigger.innerHTML = `<span class="cselect-label"></span><svg class="cselect-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>`;

  const menu = document.createElement("div");
  menu.className = "cselect-menu";

  selectEl.parentNode.insertBefore(wrapper, selectEl);
  wrapper.appendChild(selectEl);
  wrapper.appendChild(trigger);
  wrapper.appendChild(menu);

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = wrapper.classList.contains("open");
    document.querySelectorAll(".cselect.open").forEach((el) => el.classList.remove("open"));
    if (!isOpen) wrapper.classList.add("open");
  });

  syncCustomSelect(selectEl);
}

function syncCustomSelect(selectEl) {
  if (!selectEl) return;
  const wrapper = selectEl.closest(".cselect");
  if (!wrapper) return;
  const trigger = wrapper.querySelector(".cselect-trigger");
  const label = wrapper.querySelector(".cselect-label");
  const menu = wrapper.querySelector(".cselect-menu");

  const selectedOpt = selectEl.options[selectEl.selectedIndex];
  const txt = selectedOpt ? selectedOpt.textContent : "";
  label.textContent = txt;
  trigger.classList.toggle("is-placeholder", !selectEl.value);

  menu.innerHTML = Array.from(selectEl.options)
    .map((opt) => {
      const isSelected = opt.value === selectEl.value;
      return `<button type="button" class="cselect-option ${isSelected ? "selected" : ""}" data-val="${escapeHtml(opt.value)}">
        <span>${escapeHtml(opt.textContent)}</span>
        ${isSelected ? '<span class="check-mark">✓</span>' : ""}
      </button>`;
    })
    .join("");

  menu.querySelectorAll(".cselect-option").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      selectEl.value = btn.dataset.val;
      selectEl.dispatchEvent(new Event("change", { bubbles: true }));
      syncCustomSelect(selectEl);
      wrapper.classList.remove("open");
    });
  });
}

function initAllCustomSelects() {
  document.querySelectorAll("select").forEach((sel) => buildCustomSelect(sel));
  document.addEventListener("click", () => {
    document.querySelectorAll(".cselect.open").forEach((el) => el.classList.remove("open"));
  });
}

// =========================================
// CLASIFICADOR AUTOMÁTICO DE EQUIPOS REPORTADOS
// =========================================
function classifyEquipment(rawText) {
  const clean = String(rawText || "").trim();
  if (!clean) return { categoria: "Otro equipo", etiqueta: "Otro equipo" };
  const norm = clean
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (norm === "proyector") return { categoria: "Proyector", etiqueta: "Proyector" };
  if (norm === "computadora") return { categoria: "Computadora", etiqueta: "Computadora" };
  if (norm === "internet") return { categoria: "Internet", etiqueta: "Internet" };
  if (norm === "impresora") return { categoria: "Impresora", etiqueta: "Impresora" };

  const formatted = clean.charAt(0).toUpperCase() + clean.slice(1);

  if (/(impresora|toner|tinta|escaner|multifuncional)/.test(norm)) {
    return { categoria: "Impresora", etiqueta: `Impresora (${formatted})` };
  }
  if (/(proyector|canon|hdmi|vga|pantalla|control|lente|imagen|proyeccion)/.test(norm)) {
    return { categoria: "Proyector", etiqueta: `Proyector (${formatted})` };
  }
  if (/(compu|pc|monitor|teclado|mouse|raton|cpu|windows|software|laptop)/.test(norm)) {
    return { categoria: "Computadora", etiqueta: `Computadora (${formatted})` };
  }
  if (/(internet|wifi|wi-fi|red|ethernet|modem|router|senal|conexion|cable de red)/.test(norm)) {
    return { categoria: "Internet", etiqueta: `Internet (${formatted})` };
  }
  return { categoria: "Otro equipo", etiqueta: formatted };
}

// =========================================
// UTILIDADES
// =========================================
const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getInitials(name) {
  const parts = String(name || "U").trim().split(/\s+/);
  return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "U";
}

function formatDate(iso) {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return d.toLocaleString("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return iso;
  }
}

let successOverlayTimer = null;

function showReportSuccessAnimation(folio, aula, prioridad) {
  const overlay = $("modal-send-success");
  if (!overlay) {
    showToast(`Reporte ${folio} enviado (Prioridad ${prioridad})`);
    return;
  }
  if (successOverlayTimer) clearTimeout(successOverlayTimer);

  const sub = $("success-sub");
  const pill = $("success-pill");
  if (sub) sub.textContent = `${aula} · Prioridad ${prioridad}`;
  if (pill) pill.textContent = `${folio} · Registrado`;

  // Reiniciar animaciones SVG/CSS limpiamente
  overlay.classList.remove("hidden", "closing");
  const card = overlay.querySelector(".success-card");
  if (card) {
    const clone = card.cloneNode(true);
    card.replaceWith(clone);
  }

  // Vibración táctil sutil en teléfonos compatibles
  if (navigator.vibrate) {
    try { navigator.vibrate([25, 45, 60]); } catch {}
  }

  const dismiss = () => {
    if (overlay.classList.contains("hidden") || overlay.classList.contains("closing")) return;
    overlay.classList.add("closing");
    setTimeout(() => {
      overlay.classList.add("hidden");
      overlay.classList.remove("closing");
    }, 280);
  };

  overlay.onclick = dismiss;
  successOverlayTimer = setTimeout(dismiss, 1850);
}

function showToast(msg, isAlert = false) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.toggle("toast-alert", isAlert);
  el.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.add("hidden"), isAlert ? 4500 : 3000);
}

function openModal(id) {
  $(id).classList.remove("hidden");
}

function closeModal(id) {
  $(id).classList.add("hidden");
}

function showConfirmDialog(title, message, okLabel = "Sí, eliminar") {
  return new Promise((resolve) => {
    const modal = $("modal-confirm");
    $("confirm-title").textContent = title;
    $("confirm-message").textContent = message;
    $("confirm-ok-btn").textContent = okLabel;
    modal.classList.remove("hidden");

    const cleanup = (result) => {
      modal.classList.add("hidden");
      $("confirm-ok-btn").onclick = null;
      $("confirm-cancel-btn").onclick = null;
      $("confirm-close-x").onclick = null;
      resolve(result);
    };

    $("confirm-ok-btn").onclick = () => cleanup(true);
    $("confirm-cancel-btn").onclick = () => cleanup(false);
    $("confirm-close-x").onclick = () => cleanup(false);
  });
}

function setDbStatus(mode, text) {
  const loginStatus = $("login-db-status");
  const appBadge = $("app-db-badge");
  const dotClass = mode === "online" ? "online" : mode === "local" ? "local" : "connecting";
  loginStatus.title = text;
  loginStatus.innerHTML = `<span class="status-dot ${dotClass}"></span>`;
  appBadge.innerHTML = `<span class="status-dot ${dotClass}"></span><span class="db-pill-text">${mode === "online" ? "Firebase en vivo" : "Modo local"}</span>`;
}

function getEquipmentIconSvg(equipo) {
  if (equipo === "Proyector") {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="7" width="20" height="10" rx="2"/><circle cx="15" cy="12" r="2.5"/><line x1="6" y1="12" x2="9" y2="12"/><line x1="6" y1="17" x2="5" y2="20"/><line x1="18" y1="17" x2="19" y2="20"/></svg>`;
  }
  if (equipo === "Computadora") {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`;
  }
  if (equipo === "Impresora") {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1"/></svg>`;
}

// Comprimir imagen a DataURL ligero para Firestore
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// =========================================
// CAPA DE PERSISTENCIA (FIREBASE + RESPAldo LOCAL)
// =========================================
const LOCAL_KEY = "soporte_economia_uan_v1";

function saveLocalState() {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("No se pudo guardar en localStorage:", e);
  }
}

function loadLocalFallback() {
  useFirebase = false;
  setDbStatus("local", "Modo local (sin conexión a Firebase)");
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) {
      state = JSON.parse(raw);
    } else {
      state = { tickets: [], usuarios: [...SEED_USUARIOS], aulas: [...SEED_AULAS] };
      saveLocalState();
    }
  } catch {
    state = { tickets: [], usuarios: [...SEED_USUARIOS], aulas: [...SEED_AULAS] };
  }
  renderAll();
}

async function initDatabase() {
  try {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);

    // Probar conexión y sembrar aulas/usuarios si están vacías
    const [aulasSnap, usuariosSnap] = await Promise.all([
      getDocs(collection(db, "aulas")),
      getDocs(collection(db, "usuarios"))
    ]);

    if (aulasSnap.empty) {
      for (const a of SEED_AULAS) {
        await setDoc(doc(db, "aulas", a.id), a);
      }
    }
    if (usuariosSnap.empty) {
      for (const u of SEED_USUARIOS) {
        await setDoc(doc(db, "usuarios", u.id), u);
      }
    }

    useFirebase = true;
    setDbStatus("online", "Conectado en tiempo real a Firebase (soporte-economia-uan)");

    // Suscripciones en tiempo real
    onSnapshot(collection(db, "tickets"), (snap) => {
      const incoming = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => new Date(b.fechaCreacion || 0) - new Date(a.fechaCreacion || 0));

      // Avisos en tiempo real al Administrador (vibración + toast + notificación en teléfono)
      if (ticketsInitialized && currentUser && currentUser.rol === "Administrador") {
        for (const t of incoming) {
          const prev = knownTicketSnapshots.get(t.id);
          if (!prev && t.estatus === "Pendiente") {
            const msg = `${t.folio} · ${t.aula} (${t.equipo}) — Prioridad ${t.prioridad || "Normal"}`;
            showToast(`Nuevo reporte: ${msg}`, true);
            sendAdminPhoneNotification("Nuevo reporte de falla · UAN", msg, `nuevo-${t.id}`);
          } else if (prev && prev.estatus !== t.estatus) {
            const msg = `${t.folio} (${t.aula}) cambió a ${t.estatus}`;
            sendAdminPhoneNotification("Movimiento en ticket · UAN", msg, `mov-${t.id}-${t.estatus}`);
          }
        }
      }

      // Avisos al usuario que reportó cuando su ticket es atendido / completado
      if (currentUser && currentUser.rol !== "Administrador") {
        const myEmail = (currentUser.correo || "").toLowerCase();
        if (ticketsInitialized) {
          const seen = getSeenCompletedSet(myEmail) || new Set();
          let updatedSeen = false;
          for (const t of incoming) {
            if ((t.correo || "").toLowerCase() !== myEmail) continue;
            const prev = knownTicketSnapshots.get(t.id);
            if (prev && prev.estatus !== "Completado" && t.estatus === "Completado") {
              notifyUserTicketCompleted(t);
              seen.add(t.id);
              updatedSeen = true;
            }
          }
          if (updatedSeen) saveSeenCompletedSet(myEmail, seen);
        } else {
          checkUnseenCompletedForUser(incoming);
        }
      }

      knownTicketSnapshots = new Map(incoming.map((t) => [t.id, { estatus: t.estatus }]));
      ticketsInitialized = true;
      state.tickets = incoming;
      renderAll();
      if ($("modal-ticket-form") && !$("modal-ticket-form").classList.contains("hidden")) {
        checkLiveDuplicateHint();
      }
    });

    onSnapshot(collection(db, "usuarios"), (snap) => {
      state.usuarios = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.nombre || "").localeCompare(b.nombre || ""));
      if (currentUser && state.usuarios.length > 0) {
        const liveMe = state.usuarios.find(
          (u) => (u.correo || "").toLowerCase() === (currentUser.correo || "").toLowerCase()
        );
        if (liveMe) {
          currentUser = { ...currentUser, activo: liveMe.activo !== false, rol: liveMe.rol, nombre: liveMe.nombre };
          savePersistentSession(currentUser);
        } else if (!snap.metadata?.fromCache) {
          logout();
          showAuthError("Tu cuenta fue dada de baja. Contacta al área de soporte técnico.");
          return;
        }
      }
      renderAll();
    });

    let aulasMigratedOnce = false;
    onSnapshot(collection(db, "aulas"), (snap) => {
      state.aulas = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.nombre || "").localeCompare(b.nombre || "", "es", { numeric: true }));

      // Migración automática única: renombrar "Salón X" -> "Eco X" y "Puerta 1/2" -> "Puerta A/B"
      if (!aulasMigratedOnce && state.aulas.length > 0) {
        aulasMigratedOnce = true;
        const toFix = [];
        for (const a of state.aulas) {
          let newName = a.nombre || "";
          if (/^sal[oó]n\s+(\d+)$/i.test(newName)) {
            newName = newName.replace(/^sal[oó]n\s+(\d+)$/i, "Eco $1");
          } else if (/Puerta\s+1\b/i.test(newName)) {
            newName = newName.replace(/Puerta\s+1\b/i, "Puerta A");
          } else if (/Puerta\s+2\b/i.test(newName)) {
            newName = newName.replace(/Puerta\s+2\b/i, "Puerta B");
          }
          if (newName !== a.nombre) {
            toFix.push({ id: a.id, nombre: newName });
          }
        }
        if (toFix.length > 0) {
          const batch = writeBatch(db);
          for (const item of toFix) {
            batch.update(doc(db, "aulas", item.id), { nombre: item.nombre });
          }
          batch.commit().catch((e) => console.warn("Error migrando nombres de aulas:", e));
        }
      }

      renderAll();
    });
  } catch (err) {
    console.warn("Error conectando con Firebase, usando modo local:", err);
    loadLocalFallback();
  }
}

async function persistSave(colName, id, data) {
  if (useFirebase && db) {
    await setDoc(doc(db, colName, id), data);
  } else {
    const arr = state[colName];
    const idx = arr.findIndex((x) => x.id === id);
    if (idx >= 0) arr[idx] = { id, ...data };
    else arr.unshift({ id, ...data });
    saveLocalState();
    renderAll();
  }
}

async function persistUpdate(colName, id, partial) {
  if (useFirebase && db) {
    await updateDoc(doc(db, colName, id), partial);
  } else {
    const item = state[colName].find((x) => x.id === id);
    if (item) Object.assign(item, partial);
    saveLocalState();
    renderAll();
  }
}

async function persistDelete(colName, id) {
  if (useFirebase && db) {
    await deleteDoc(doc(db, colName, id));
  } else {
    state[colName] = state[colName].filter((x) => x.id !== id);
    saveLocalState();
    renderAll();
  }
}

// =========================================
// SESIÓN Y ROLES
// =========================================
function showAuthError(msg) {
  const box = $("auth-error");
  if (!msg) {
    box.classList.add("hidden");
    box.textContent = "";
    return;
  }
  box.textContent = msg;
  box.classList.remove("hidden");
}

function loginWith(inputVal, pinVal = "") {
  showAuthError("");
  let cleanEmail = (inputVal || "").trim().toLowerCase();
  if (!cleanEmail) return;

  // Si escribió solo su matrícula (ej. 22013190), completar @uan.edu.mx automáticamente
  if (!cleanEmail.includes("@") && /^\d{5,12}$/.test(cleanEmail)) {
    cleanEmail = `${cleanEmail}${ALLOWED_DOMAIN}`;
  }

  // Seguridad: solo correos institucionales @uan.edu.mx
  if (!cleanEmail.endsWith(ALLOWED_DOMAIN)) {
    showAuthError(`Acceso restringido: solo se permiten correos institucionales (${ALLOWED_DOMAIN}) o matrículas activas.`);
    return;
  }

  const existing = state.usuarios.find((u) => (u.correo || "").toLowerCase() === cleanEmail);
  if (!existing) {
    $("admin-pin-group").classList.add("hidden");
    showAuthError("Tu correo o matrícula aún no está dado de alta. Solicita tu acceso en el área de soporte técnico.");
    return;
  }

  if (existing.activo === false) {
    $("admin-pin-group").classList.add("hidden");
    showAuthError("Tu cuenta está suspendida temporalmente por mal uso del sistema. Acude al área de soporte técnico para reactivarla.");
    return;
  }

  // Seguridad adicional: cuentas con rol Administrador requieren PIN
  if (existing.rol === "Administrador") {
    const pinGroup = $("admin-pin-group");
    if (pinGroup.classList.contains("hidden")) {
      pinGroup.classList.remove("hidden");
      $("login-pin").value = "";
      $("login-pin").focus();
      showAuthError("Cuenta administrativa detectada. Ingresa el PIN de seguridad para continuar.");
      return;
    }
    const expectedPin = existing.pin || ADMIN_PIN;
    if (String(pinVal || "").trim() !== String(expectedPin)) {
      showAuthError("PIN de Administrador incorrecto.");
      $("login-pin").focus();
      return;
    }
  } else {
    $("admin-pin-group").classList.add("hidden");
  }

  currentUser = { ...existing };
  savePersistentSession(currentUser);
  enterApp();
  if (ticketsInitialized) checkUnseenCompletedForUser(state.tickets);
}

function enterApp() {
  $("login-screen").classList.add("hidden");
  $("app-shell").classList.remove("hidden");

  const isAdmin = currentUser.rol === "Administrador";
  document.querySelectorAll(".admin-only").forEach((el) => {
    el.classList.toggle("hidden", !isAdmin);
  });

  // Resetear filtro: en la pantalla principal solo se muestran activos; botón muestra completados
  onlyMyTickets = false;
  const mineBtn = $("btn-filter-mine");
  if (mineBtn) {
    mineBtn.classList.remove("active");
    mineBtn.setAttribute("aria-pressed", "false");
    mineBtn.textContent = "Ver completados";
  }

  const initials = getInitials(currentUser.nombre);
  $("profile-avatar").textContent = initials;
  $("profile-name-short").textContent = currentUser.nombre;
  $("profile-role-short").textContent = currentUser.rol;

  $("profile-modal-avatar").textContent = initials;
  $("profile-modal-name").textContent = currentUser.nombre;
  $("profile-modal-email").textContent = currentUser.correo;
  $("profile-modal-role").textContent = currentUser.rol.toUpperCase();
  $("profile-modal-role").classList.toggle("admin", isAdmin);
  if ($("profile-admin-pin")) {
    $("profile-admin-pin").value = "";
  }
  updateNotifyButtonUI();

  switchTab("tickets");
  renderAll();

  // Si llegó desde un QR (?aula=...&edificio=...), abrir directamente el formulario con esa ubicación
  if (pendingQrAula) {
    const aulaFromQr = pendingQrAula;
    const edifFromQr = pendingQrEdificio;
    pendingQrAula = "";
    pendingQrEdificio = "";
    openTicketForm("", aulaFromQr, edifFromQr);
  }
}

function logout() {
  currentUser = null;
  clearPersistentSession();
  closeModal("modal-profile");
  $("admin-pin-group")?.classList.add("hidden");
  if ($("login-pin")) $("login-pin").value = "";
  $("app-shell").classList.add("hidden");
  $("login-screen").classList.remove("hidden");
}

let tabSwitchTimer = null;

function switchTab(tabName) {
  const target = $("tab-" + tabName);
  if (!target) return;

  document.querySelectorAll(".nav-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === tabName);
  });

  const current = document.querySelector(".tab-panel.active");
  if (current === target) return;

  if (tabSwitchTimer) {
    clearTimeout(tabSwitchTimer);
    tabSwitchTimer = null;
  }

  document.querySelectorAll(".tab-panel.leaving").forEach((p) => p.classList.remove("leaving"));

  if (current) {
    current.classList.remove("active");
    current.classList.add("leaving");
    tabSwitchTimer = setTimeout(() => {
      current.classList.remove("leaving");
      target.classList.add("active");
      if (window.scrollY > 40) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      tabSwitchTimer = null;
    }, 135);
  } else {
    target.classList.add("active");
  }
}

// =========================================
// RENDERIZADO DE VISTAS
// =========================================
function renderAll() {
  if (!currentUser) return;
  populateAulaSelect();
  renderTicketsGrid();
  if (currentUser.rol === "Administrador") {
    renderDetallados();
    renderUsuarios();
  }
  renderAulas();
}

function normalizeSearchText(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/([a-z])(\d)/g, "$1 $2")
    .replace(/\bsalon\b/g, "eco")
    .replace(/\blab\b/g, "laboratorio")
    .trim();
}

function setSelectedAula(aulaNombre) {
  if ($("ticket-aula")) $("ticket-aula").value = aulaNombre || "";
  if ($("ticket-aula-search")) $("ticket-aula-search").value = aulaNombre || "";
  $("ticket-aula-suggestions")?.classList.add("hidden");
  updateCubiculoField();
  updateLiveHints();
}

function renderAulaSuggestions(query) {
  const box = $("ticket-aula-suggestions");
  if (!box) return;
  const qNorm = normalizeSearchText(query);
  if (!qNorm) {
    box.classList.add("hidden");
    box.innerHTML = "";
    return;
  }

  const preferAdmin =
    (/(^|\s)(ed|adm)/.test(qNorm) || qNorm.includes("piso") || qNorm.includes("puerta") || qNorm.includes("cubiculo")) &&
    !/\bedif\w*\s*[12]\b/.test(qNorm);

  const matches = state.aulas
    .filter((a) => {
      const hay = normalizeSearchText(`${a.nombre} ${a.edificio} ${a.piso}`);
      return hay.includes(qNorm);
    })
    .sort((a, b) => {
      if (preferAdmin) {
        const aAdm = (a.edificio || "").toLowerCase().includes("administrativo") ? 0 : 1;
        const bAdm = (b.edificio || "").toLowerCase().includes("administrativo") ? 0 : 1;
        if (aAdm !== bAdm) return aAdm - bAdm;
      }
      return (a.nombre || "").localeCompare(b.nombre || "", "es", { numeric: true });
    })
    .slice(0, 8);

  if (matches.length === 0) {
    box.innerHTML = `<div style="padding:10px 12px;font-size:0.84rem;color:#64748b;">No se encontró ningún espacio con «${escapeHtml(query)}».</div>`;
    box.classList.remove("hidden");
    return;
  }

  box.innerHTML = matches
    .map(
      (a) => `<button type="button" class="aula-sug-item" data-aula="${escapeHtml(a.nombre)}">
        <span><strong>${escapeHtml(a.nombre)}</strong></span>
        <small>${escapeHtml(a.edificio)}</small>
      </button>`
    )
    .join("");

  box.querySelectorAll(".aula-sug-item").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      setSelectedAula(btn.dataset.aula);
    });
  });

  box.classList.remove("hidden");
}

function populateAulaSelect() {
  // Mantiene compatibilidad si se refrescan aulas desde Firebase
}

function getActiveTickets() {
  return state.tickets.filter((t) => t.estatus !== "Eliminado");
}

function getStatusOrderRank(estatus) {
  if (estatus === "En Proceso") return 0;
  if (estatus === "Pendiente") return 1;
  if (estatus === "Completado") return 2;
  return 3;
}

function renderTicketsGrid() {
  const grid = $("tickets-grid");
  const empty = $("tickets-empty");
  const q = ($("search-tickets").value || "").trim().toLowerCase();
  const isAdmin = currentUser.rol === "Administrador";

  const myEmail = (currentUser.correo || "").toLowerCase();
  const visible = getActiveTickets()
    .filter((t) => {
      const isMine = (t.correo || "").toLowerCase() === myEmail;
      // Privacidad: los usuarios estándar únicamente ven sus propios reportes
      if (!isAdmin && !isMine) return false;
      // En la pantalla principal (para Admin y Usuario), ocultar Completados salvo que activen "Ver completados"
      if (!onlyMyTickets && t.estatus === "Completado") return false;
      if (!q) return true;
      return (
        (t.folio || "").toLowerCase().includes(q) ||
        (t.aula || "").toLowerCase().includes(q) ||
        (t.equipo || "").toLowerCase().includes(q) ||
        (t.descripcion || "").toLowerCase().includes(q) ||
        (t.estatus || "").toLowerCase().includes(q) ||
        (t.prioridad || "").toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      // Pendientes y En Proceso siempre arriba; Completados se mueven hacia abajo
      const sa = getStatusOrderRank(a.estatus);
      const sb = getStatusOrderRank(b.estatus);
      if (sa !== sb) return sa - sb;
      return new Date(b.fechaCreacion || 0) - new Date(a.fechaCreacion || 0);
    });

  if (visible.length === 0) {
    grid.innerHTML = "";
    empty.classList.remove("hidden");
    return;
  }

  empty.classList.add("hidden");
  grid.innerHTML = visible
    .map((t) => {
      const statusClass = "status-" + (t.estatus || "Pendiente").replace(/\s+/g, "-");
      const prio = t.prioridad || computePriority(t.categoria || t.equipo, t.descripcion, t.pcId);
      const thumb = t.foto
        ? `<img src="${t.foto}" alt="Evidencia ${escapeHtml(t.folio)}" />`
        : `<div class="ticket-thumb-placeholder">${getEquipmentIconSvg(t.categoria || t.equipo)}<span>${escapeHtml(t.equipo)}</span></div>`;

      const reporterLine = isAdmin
        ? `<span>${escapeHtml(t.correo)}</span>`
        : `<span>${escapeHtml(t.equipo)}</span>`;

      return `
        <article class="ticket-card" data-ticket-id="${escapeHtml(t.id)}">
          <div class="ticket-thumb">
            ${thumb}
            <span class="ticket-folio-tag">${escapeHtml(t.folio)}</span>
          </div>
          <div class="ticket-card-body">
            <div class="ticket-card-top">
              <span class="ticket-aula">${escapeHtml(t.aula)}</span>
              <span class="status-badge ${statusClass}">${escapeHtml(t.estatus)}</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
              <div class="ticket-equipo">${escapeHtml(t.equipo)}</div>
              <span class="prio-badge prio-${escapeHtml(prio)}">${escapeHtml(prio)}</span>
            </div>
            <p class="ticket-desc">${escapeHtml(t.descripcion)}</p>
            <div class="ticket-meta">
              ${reporterLine}
              <span>${formatDate(t.fechaCreacion)}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  grid.querySelectorAll(".ticket-card").forEach((card) => {
    card.addEventListener("click", () => openTicketDetail(card.dataset.ticketId));
  });
}

function renderAdminCharts(active) {
  const eqBox = $("chart-equipos");
  const aulaBox = $("chart-aulas");
  if (!eqBox || !aulaBox) return;

  const total = active.length;
  if (total === 0) {
    const emptyMsg = `<p style="font-size:0.83rem;color:#64748b;">Aún no hay reportes registrados.</p>`;
    eqBox.innerHTML = emptyMsg;
    aulaBox.innerHTML = emptyMsg;
    return;
  }

  // 1. Fallas por categoría de equipo
  const cats = ["Proyector", "Computadora", "Internet", "Impresora", "Otro equipo"];
  const eqCounts = cats
    .map((c) => ({
      label: c,
      count: active.filter((t) => (t.categoria || t.equipo) === c).length
    }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count);

  eqBox.innerHTML = eqCounts
    .map((item) => {
      const pct = Math.round((item.count / total) * 100);
      return `
        <div class="bar-row">
          <div class="bar-label-line">
            <span>${escapeHtml(item.label)}</span>
            <span>${item.count} (${pct}%)</span>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
        </div>
      `;
    })
    .join("");

  // 2. Top 5 aulas con más reportes
  const aulaMap = {};
  for (const t of active) {
    let key = t.aula || "Sin aula";
    if (/^Piso 1\s*·\s*Cub[ií]culo/i.test(key)) {
      key = "Edificio Administrativo · Piso 1";
    }
    aulaMap[key] = (aulaMap[key] || 0) + 1;
  }
  const topAulas = Object.entries(aulaMap)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const maxAula = topAulas[0]?.count || 1;

  aulaBox.innerHTML = topAulas
    .map((item) => {
      const pct = Math.round((item.count / maxAula) * 100);
      const edif = getEdificioForAula(item.label);
      const edifSuffix = item.label.toLowerCase().includes(edif.toLowerCase())
        ? ""
        : ` <small style="color:#64748b;">(${escapeHtml(edif)})</small>`;
      return `
        <div class="bar-row">
          <div class="bar-label-line">
            <span>${escapeHtml(item.label)}${edifSuffix}</span>
            <span>${item.count}</span>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
        </div>
      `;
    })
    .join("");
}

function matchesDateRange(isoDate, range) {
  if (!range || range === "todo") return true;
  if (!isoDate) return false;
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();

  if (range === "hoy") {
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  }
  if (range === "semana") {
    const startOfWeek = new Date(now);
    const day = startOfWeek.getDay(); // 0=Dom, 1=Lun...
    const diffToMonday = day === 0 ? 6 : day - 1;
    startOfWeek.setDate(startOfWeek.getDate() - diffToMonday);
    startOfWeek.setHours(0, 0, 0, 0);
    return d >= startOfWeek;
  }
  if (range === "mes") {
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }
  return true;
}

function getDateRangeLabel(range) {
  if (range === "hoy") return "Hoy";
  if (range === "semana") return "Esta semana";
  if (range === "mes") return "Este mes";
  return "Histórico completo";
}

function renderDetallados() {
  const fFecha = $("filter-fecha")?.value || "todo";
  const active = getActiveTickets().filter((t) => matchesDateRange(t.fechaCreacion, fFecha));
  const pendientes = active.filter((t) => t.estatus === "Pendiente").length;
  const proceso = active.filter((t) => t.estatus === "En Proceso").length;
  const completados = active.filter((t) => t.estatus === "Completado");

  $("m-total").textContent = pendientes + proceso;
  $("m-pendientes").textContent = pendientes;
  $("m-proceso").textContent = proceso;
  $("m-completados").textContent = completados.length;

  const conTiempo = completados.filter((t) => typeof t.tiempoAtencionMin === "number");
  if (conTiempo.length > 0) {
    const avg = conTiempo.reduce((sum, t) => sum + t.tiempoAtencionMin, 0) / conTiempo.length;
    $("m-promedio").textContent = `${avg.toFixed(1)} min`;
  } else {
    $("m-promedio").textContent = "—";
  }

  renderAdminCharts(active);

  const q = ($("search-detallados").value || "").trim().toLowerCase();
  const fEst = $("filter-estatus").value;
  const fEq = $("filter-equipo").value;
  const sortMode = $("sort-detallados")?.value || "recientes";

  const baseList = showDeletedAudit
    ? state.tickets.filter((t) => t.estatus === "Eliminado" && matchesDateRange(t.fechaCreacion, fFecha))
    : active;

  let filtered = baseList.filter((t) => {
    const cat = t.categoria || t.equipo;
    if (!showDeletedAudit && fEst !== "Todos" && t.estatus !== fEst) return false;
    if (fEq !== "Todos" && cat !== fEq) return false;
    if (!q) return true;
    return (
      (t.folio || "").toLowerCase().includes(q) ||
      (t.aula || "").toLowerCase().includes(q) ||
      (t.equipo || "").toLowerCase().includes(q) ||
      (cat || "").toLowerCase().includes(q) ||
      (t.descripcion || "").toLowerCase().includes(q) ||
      (t.correo || "").toLowerCase().includes(q) ||
      (t.estatus || "").toLowerCase().includes(q) ||
      (t.atendidoPor || "").toLowerCase().includes(q) ||
      (t.completadoPor || "").toLowerCase().includes(q)
    );
  });

  if (sortMode === "prioridad") {
    filtered = [...filtered].sort((a, b) => {
      const sa = getStatusOrderRank(a.estatus);
      const sb = getStatusOrderRank(b.estatus);
      if (sa !== sb) return sa - sb;
      const pa = getPriorityRank(a.prioridad || computePriority(a.categoria || a.equipo, a.descripcion, a.pcId));
      const pb = getPriorityRank(b.prioridad || computePriority(b.categoria || b.equipo, b.descripcion, b.pcId));
      if (pa !== pb) return pa - pb;
      return new Date(b.fechaCreacion || 0) - new Date(a.fechaCreacion || 0);
    });
  } else if (sortMode === "ruta") {
    filtered = [...filtered].sort((a, b) => {
      const sa = getStatusOrderRank(a.estatus);
      const sb = getStatusOrderRank(b.estatus);
      if (sa !== sb) return sa - sb;
      const ea = getEdificioForAula(a.aula);
      const eb = getEdificioForAula(b.aula);
      const cmp = ea.localeCompare(eb, "es", { numeric: true });
      if (cmp !== 0) return cmp;
      const pa = getPriorityRank(a.prioridad || computePriority(a.categoria || a.equipo, a.descripcion, a.pcId));
      const pb = getPriorityRank(b.prioridad || computePriority(b.categoria || b.equipo, b.descripcion, b.pcId));
      return pa - pb;
    });
  } else {
    filtered = [...filtered].sort((a, b) => {
      const sa = getStatusOrderRank(a.estatus);
      const sb = getStatusOrderRank(b.estatus);
      if (sa !== sb) return sa - sb;
      return new Date(b.fechaCreacion || 0) - new Date(a.fechaCreacion || 0);
    });
  }

  const tbody = $("detallados-tbody");
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="11" style="text-align:center;padding:24px;color:#64748b;">No hay tickets con los filtros seleccionados.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map((t) => {
      const statusClass = "status-" + (t.estatus || "Pendiente").replace(/\s+/g, "-");
      const prio = t.prioridad || computePriority(t.categoria || t.equipo, t.descripcion, t.pcId);
      const edif = getEdificioForAula(t.aula);
      const tiempoStr = typeof t.tiempoAtencionMin === "number" ? `${t.tiempoAtencionMin} min` : "—";
      const tecnicoLabel = t.completadoPor || t.atendidoPor || "Sin asignar";
      return `
        <tr>
          <td><strong>${escapeHtml(t.folio)}</strong></td>
          <td><strong>${escapeHtml(t.aula)}</strong><br><small style="color:#64748b;">${escapeHtml(edif)}</small></td>
          <td><span class="prio-badge prio-${escapeHtml(prio)}">${escapeHtml(prio)}</span></td>
          <td>${escapeHtml(t.equipo)}</td>
          <td>${escapeHtml(t.descripcion)}</td>
          <td>${escapeHtml(t.correo)}</td>
          <td><span class="status-badge ${statusClass}">${escapeHtml(t.estatus)}</span></td>
          <td>${escapeHtml(tecnicoLabel)}</td>
          <td>${formatDate(t.fechaCreacion)}</td>
          <td>${tiempoStr}</td>
          <td>
            <div style="display:flex;gap:6px;">
              <button class="btn btn-outline btn-sm btn-ver-ticket" data-id="${escapeHtml(t.id)}">Gestionar</button>
              ${t.estatus === "Eliminado" ? `<button class="btn btn-info btn-sm btn-restore-ticket" data-id="${escapeHtml(t.id)}">Restaurar</button>` : ""}
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll(".btn-ver-ticket").forEach((btn) => {
    btn.addEventListener("click", () => openTicketDetail(btn.dataset.id));
  });

  tbody.querySelectorAll(".btn-restore-ticket").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await persistUpdate("tickets", btn.dataset.id, { estatus: "Pendiente" });
      showToast("Ticket restaurado a Pendiente");
    });
  });
}

function isCurrentUserSuspended() {
  if (!currentUser) return false;
  if (currentUser.activo === false) return true;
  const liveMe = state.usuarios.find(
    (u) => (u.correo || "").toLowerCase() === (currentUser.correo || "").toLowerCase()
  );
  return liveMe ? liveMe.activo === false : false;
}

function renderUsuarios() {
  const list = $("usuarios-list");
  const q = ($("search-usuarios").value || "").trim().toLowerCase();

  const visible = state.usuarios.filter((u) => {
    if (!q) return true;
    const estadoTxt = u.activo === false ? "suspendida inactiva" : "activa";
    return (
      (u.nombre || "").toLowerCase().includes(q) ||
      (u.correo || "").toLowerCase().includes(q) ||
      (u.rol || "").toLowerCase().includes(q) ||
      estadoTxt.includes(q)
    );
  });

  list.innerHTML = visible
    .map((u) => {
      const isAdmin = u.rol === "Administrador";
      const isSuspended = u.activo === false;
      const isSelf = currentUser && (u.correo || "").toLowerCase() === (currentUser.correo || "").toLowerCase();
      const suspendedBadge = isSuspended
        ? `<span class="role-pill suspended">Suspendida</span>`
        : "";
      const suspendBtn = isSelf
        ? ""
        : isSuspended
          ? `<button class="btn btn-success btn-sm btn-toggle-suspend" data-id="${escapeHtml(u.id)}" data-name="${escapeHtml(u.nombre)}" data-suspended="1">Reactivar</button>`
          : `<button class="btn btn-warning btn-sm btn-toggle-suspend" data-id="${escapeHtml(u.id)}" data-name="${escapeHtml(u.nombre)}" data-suspended="0">Suspender</button>`;
      const delBtn = isSelf
        ? ""
        : `<button class="btn btn-danger btn-sm btn-del-user" data-id="${escapeHtml(u.id)}" data-name="${escapeHtml(u.nombre)}">Eliminar</button>`;
      return `
        <div class="user-row ${isSuspended ? "user-row-suspended" : ""}">
          <div class="user-row-left">
            <div class="avatar-md">${getInitials(u.nombre)}</div>
            <div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                <span class="role-pill ${isAdmin ? "admin" : ""}">${escapeHtml(u.rol)}</span>
                ${suspendedBadge}
              </div>
              <h4>${escapeHtml(u.nombre)}</h4>
              <p style="font-size:0.84rem;color:#475569;">${escapeHtml(u.correo)}</p>
            </div>
          </div>
          <div class="user-row-actions">
            <button class="btn btn-outline btn-sm btn-edit-user" data-id="${escapeHtml(u.id)}">Editar</button>
            ${suspendBtn}
            ${delBtn}
          </div>
        </div>
      `;
    })
    .join("");

  list.querySelectorAll(".btn-edit-user").forEach((btn) => {
    btn.addEventListener("click", () => openUserForm(btn.dataset.id));
  });

  list.querySelectorAll(".btn-toggle-suspend").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const currentlySuspended = btn.dataset.suspended === "1";
      const ok = await showConfirmDialog(
        currentlySuspended ? "Reactivar cuenta" : "Suspender cuenta",
        currentlySuspended
          ? `¿Desea reactivar la cuenta de ${btn.dataset.name} para que pueda volver a enviar reportes?`
          : `¿Desea suspender temporalmente la cuenta de ${btn.dataset.name}? No podrá enviar nuevos reportes hasta que soporte técnico la reactive.`,
        currentlySuspended ? "Sí, reactivar" : "Sí, suspender"
      );
      if (ok) {
        await persistUpdate("usuarios", btn.dataset.id, { activo: currentlySuspended });
        showToast(currentlySuspended ? "Cuenta reactivada correctamente" : "Cuenta suspendida temporalmente");
      }
    });
  });

  list.querySelectorAll(".btn-del-user").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const ok = await showConfirmDialog(
        "Eliminar cuenta",
        `¿Desea eliminar permanentemente la cuenta de ${btn.dataset.name}?`,
        "Sí, eliminar"
      );
      if (ok) {
        await persistDelete("usuarios", btn.dataset.id);
        showToast("Cuenta eliminada correctamente");
      }
    });
  });
}

const openAulaGroups = new Set();

function renderSingleAulaCard(a, isAdmin) {
  const actions = isAdmin
    ? `<div style="display:flex;gap:6px;flex-wrap:wrap;">
         <button class="btn btn-outline btn-sm btn-qr-aula" data-id="${escapeHtml(a.id)}">QR</button>
         <button class="btn btn-outline btn-sm btn-edit-aula" data-id="${escapeHtml(a.id)}">Editar</button>
         <button class="btn btn-danger btn-sm btn-del-aula" data-id="${escapeHtml(a.id)}">Baja</button>
       </div>`
    : `<button class="btn btn-outline btn-sm btn-report-aula" data-aula="${escapeHtml(a.nombre)}">Reportar aquí</button>`;
  return `
    <div class="aula-card">
      <div>
        <h4>${escapeHtml(a.nombre)}</h4>
        <p>${escapeHtml(a.edificio)} · ${escapeHtml(a.piso)}</p>
      </div>
      ${actions}
    </div>
  `;
}

function sortAulasNaturally(arr) {
  return [...arr].sort((a, b) =>
    (a.nombre || "").localeCompare(b.nombre || "", "es", { numeric: true, sensitivity: "base" })
  );
}

function renderAulaGroupCard(groupKey, title, subtitle, items, isAdmin) {
  if (!items.length) return "";
  const isOpen = openAulaGroups.has(groupKey);
  const countLabel = items.length === 1 ? "1 espacio" : `${items.length} espacios`;
  return `
    <div class="aula-group-card ${isOpen ? "open" : ""}" data-group="${escapeHtml(groupKey)}">
      <button type="button" class="aula-group-header" aria-expanded="${isOpen ? "true" : "false"}">
        <div class="aula-group-title">
          <h4>${escapeHtml(title)}</h4>
          <p>${escapeHtml(subtitle)}</p>
        </div>
        <div class="aula-group-right">
          <span class="aula-count-pill">${escapeHtml(countLabel)}</span>
          <svg class="aula-group-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </div>
      </button>
      <div class="aula-group-body">
        ${sortAulasNaturally(items).map((a) => renderSingleAulaCard(a, isAdmin)).join("")}
      </div>
    </div>
  `;
}

function renderAulas() {
  const list = $("aulas-list");
  if (!list) return;
  const q = ($("search-aulas")?.value || "").trim().toLowerCase();
  const isAdmin = currentUser.rol === "Administrador";

  if (q) {
    const visible = sortAulasNaturally(
      state.aulas.filter((a) => {
        return (
          (a.nombre || "").toLowerCase().includes(q) ||
          (a.edificio || "").toLowerCase().includes(q) ||
          (a.piso || "").toLowerCase().includes(q)
        );
      })
    );

    if (!visible.length) {
      list.innerHTML = `<div class="empty-state">No se encontraron aulas que coincidan con "${escapeHtml(q)}".</div>`;
      return;
    }

    list.innerHTML = `<div class="aulas-direct-grid">${visible.map((a) => renderSingleAulaCard(a, isAdmin)).join("")}</div>`;
  } else {
    const adminGroup = [];
    const ed1Group = [];
    const ed2Group = [];
    const directCards = [];

    for (const a of state.aulas) {
      const nombre = (a.nombre || "").toLowerCase();
      const edif = (a.edificio || "").toLowerCase();

      if (nombre.includes("posgrado") || nombre.includes("laboratorio") || nombre.includes("taller")) {
        directCards.push(a);
      } else if (edif.includes("administrativo")) {
        adminGroup.push(a);
      } else if (edif.includes("edificio 1")) {
        ed1Group.push(a);
      } else if (edif.includes("edificio 2")) {
        ed2Group.push(a);
      } else {
        directCards.push(a);
      }
    }

    const directPriority = (a) => {
      const n = (a.nombre || "").toLowerCase();
      if (n.includes("laboratorio 1")) return 1;
      if (n.includes("laboratorio 2")) return 2;
      if (n.includes("taller")) return 3;
      if (n.includes("posgrado")) return 4;
      return 10;
    };
    directCards.sort((a, b) => directPriority(a) - directPriority(b) || (a.nombre || "").localeCompare(b.nombre || "", "es", { numeric: true }));

    const sectionsHtml = [
      renderAulaGroupCard("admin", "Edificio Administrativo", "Piso 1, Piso 2 y Piso 3 · Puerta A y Puerta B", adminGroup, isAdmin),
      renderAulaGroupCard("ed1", "Edificio 1 (Eco 1 – Eco 5)", "Salones del Eco 1 al Eco 5", ed1Group, isAdmin),
      renderAulaGroupCard("ed2", "Edificio 2 (Eco 6 – Eco 15)", "Salones del Eco 6 al Eco 15", ed2Group, isAdmin),
      directCards.length
        ? `<div class="aulas-direct-grid">${directCards.map((a) => renderSingleAulaCard(a, isAdmin)).join("")}</div>`
        : ""
    ].join("");

    list.innerHTML = sectionsHtml || `<div class="empty-state">No hay aulas registradas todavía.</div>`;

    list.querySelectorAll(".aula-group-header").forEach((header) => {
      header.addEventListener("click", () => {
        const card = header.closest(".aula-group-card");
        if (!card) return;
        const key = card.dataset.group;
        const willOpen = !card.classList.contains("open");
        card.classList.toggle("open", willOpen);
        header.setAttribute("aria-expanded", String(willOpen));
        if (willOpen) openAulaGroups.add(key);
        else openAulaGroups.delete(key);
      });
    });
  }

  if (isAdmin) {
    list.querySelectorAll(".btn-qr-aula").forEach((btn) => {
      btn.addEventListener("click", () => {
        const aulaObj = state.aulas.find((x) => x.id === btn.dataset.id);
        if (aulaObj) openAulaQrModal(aulaObj);
      });
    });
    list.querySelectorAll(".btn-edit-aula").forEach((btn) => {
      btn.addEventListener("click", () => openAulaForm(btn.dataset.id));
    });
    list.querySelectorAll(".btn-del-aula").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const ok = await showConfirmDialog(
          "Dar de baja aula",
          "¿Desea dar de baja esta aula del catálogo?",
          "Sí, dar de baja"
        );
        if (ok) {
          await persistDelete("aulas", btn.dataset.id);
          showToast("Aula eliminada del catálogo");
        }
      });
    });
  } else {
    list.querySelectorAll(".btn-report-aula").forEach((btn) => {
      btn.addEventListener("click", () => openTicketForm("", btn.dataset.aula));
    });
  }
}

// =========================================
// ACCIONES DE TICKETS (CREAR, EDITAR, DETALLE, BORRADO LÓGICO)
// =========================================
function generateNextFolio() {
  let maxNum = 0;
  for (const t of state.tickets) {
    const match = String(t.folio || "").match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return "TIC-" + String(maxNum + 1).padStart(3, "0");
}

function openAulaQrModal(aulaObj) {
  currentQrAulaObj = aulaObj;
  const targetUrl = `${window.location.origin}/?aula=${encodeURIComponent(aulaObj.nombre)}&edificio=${encodeURIComponent(aulaObj.edificio || "")}&qr=1`;
  const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&margin=10&data=${encodeURIComponent(targetUrl)}`;
  $("qr-aula-title").textContent = `Código QR · ${aulaObj.nombre}`;
  $("qr-aula-sub").textContent = `${aulaObj.edificio} · ${aulaObj.piso}`;
  $("qr-image").src = qrImgUrl;
  openModal("modal-aula-qr");
}

function printAulaQrPoster() {
  if (!currentQrAulaObj) return;
  const a = currentQrAulaObj;
  const targetUrl = `${window.location.origin}/?aula=${encodeURIComponent(a.nombre)}&edificio=${encodeURIComponent(a.edificio || "")}&qr=1`;
  const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=12&data=${encodeURIComponent(targetUrl)}`;
  const win = window.open("", "_blank", "width=620,height=780");
  if (!win) {
    showToast("Permite ventanas emergentes para imprimir el cartel QR");
    return;
  }
  win.document.write(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8" />
      <title>Cartel QR - ${escapeHtml(a.nombre)}</title>
      <style>
        body { font-family: Arial, sans-serif; text-align: center; padding: 36px; color: #0f172a; }
        .card { border: 3px solid #1e3a8a; border-radius: 18px; padding: 32px; max-width: 480px; margin: 0 auto; }
        .sub { color: #1e3a8a; font-weight: bold; font-size: 14px; letter-spacing: 1px; text-transform: uppercase; }
        h1 { font-size: 38px; margin: 10px 0 4px; color: #1e3a8a; }
        .loc { font-size: 16px; color: #475569; margin-bottom: 20px; }
        img.qr { width: 290px; height: 290px; border: 1px solid #cbd5e1; border-radius: 12px; padding: 10px; }
        p.inst { font-size: 16px; margin-top: 20px; line-height: 1.5; }
        .url { font-size: 12px; color: #64748b; margin-top: 12px; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="sub">Universidad Autónoma de Nayarit · Unidad Académica de Economía</div>
        <h1>${escapeHtml(a.nombre)}</h1>
        <div class="loc">${escapeHtml(a.edificio)} · ${escapeHtml(a.piso)}</div>
        <img class="qr" src="${qrImgUrl}" alt="QR ${escapeHtml(a.nombre)}" onload="window.print()" />
        <p class="inst"><strong>¿Falló el proyector, la computadora o el internet?</strong><br>Escanea este código QR para reportar la falla en segundos.</p>
        <div class="url">${escapeHtml(targetUrl)}</div>
      </div>
    </body>
    </html>
  `);
  win.document.close();
}

function syncQuickChipsUI(val) {
  const clean = String(val || "").trim().toLowerCase();
  document.querySelectorAll(".chip-btn[data-equip]").forEach((btn) => {
    btn.classList.toggle("active", (btn.dataset.equip || "").toLowerCase() === clean);
  });
}

function normalizeAulaForDup(aula) {
  return normalizeSearchText(aula).replace(/\s+/g, " ");
}

function normalizePcIdForDup(pcId) {
  const norm = normalizeSearchText(pcId);
  if (!norm) return "";
  if (/(docente|maestro|profesor|escritorio|principal)/.test(norm)) return "docente";
  const numMatch = norm.match(/(\d+)/);
  if (numMatch) return "pc" + String(parseInt(numMatch[1], 10));
  return norm.replace(/[^a-z0-9]/g, "");
}

function normalizeOtherEquipForDup(raw) {
  const norm = normalizeSearchText(raw);
  if (/(impresora|toner|tinta|escaner|multifuncional)/.test(norm)) return "impresora";
  if (/(aire|clima|minisplit|acondicionado|ventilador)/.test(norm)) return "clima";
  if (/(bocina|audio|sonido|microfono|altavoz)/.test(norm)) return "audio";
  if (/(luz|foco|lampara|iluminacion|apagador)/.test(norm)) return "iluminacion";
  if (/(contacto|enchufe|corriente|extension|regulador|no break)/.test(norm)) return "electrico";
  return norm.replace(/[^a-z0-9]/g, "");
}

function getEffectiveFormAula() {
  let aula = ($("ticket-aula")?.value || "").trim();
  if (!aula) {
    const typed = ($("ticket-aula-search")?.value || "").trim();
    if (typed) {
      const qNorm = normalizeSearchText(typed);
      const match = state.aulas.find((a) => normalizeSearchText(a.nombre) === qNorm);
      if (match) aula = match.nombre;
    }
  }
  const cubNum = ($("ticket-cubiculo-num")?.value || "").trim();
  if (aula && /cub[ií]culos/i.test(aula) && cubNum) {
    aula = `${aula.replace(/\s*\(Cubículos.*?\)/i, "").replace(/\s*·\s*Cubículos.*/i, "")} · Cubículo ${cubNum}`;
  }
  return aula;
}

function findDuplicateTicket(aula, categoria, pcId = "", rawEquipo = "") {
  const normAula = normalizeAulaForDup(aula);
  if (!normAula || !categoria) return null;
  const normPc = normalizePcIdForDup(pcId);
  const normOther = categoria === "Otro equipo" ? normalizeOtherEquipForDup(rawEquipo) : "";

  const matchesTarget = (t) => {
    if (normalizeAulaForDup(t.aula) !== normAula) return false;
    const tCat = t.categoria || classifyEquipment(t.equipo).categoria;
    if (tCat !== categoria) return false;
    if (categoria === "Computadora") {
      if (!normPc) return false;
      return normalizePcIdForDup(t.pcId || t.equipo) === normPc;
    }
    if (categoria === "Otro equipo") {
      return normalizeOtherEquipForDup(t.equipoPersonalizado || t.equipo) === normOther;
    }
    return true;
  };

  const activeDup = state.tickets.find(
    (t) => (t.estatus === "Pendiente" || t.estatus === "En Proceso") && matchesTarget(t)
  );
  if (activeDup) return { type: "active", ticket: activeDup };

  const nowMs = Date.now();
  const recentClosed = state.tickets.find(
    (t) =>
      t.estatus === "Completado" &&
      t.fechaCierre &&
      nowMs - new Date(t.fechaCierre).getTime() < 15 * 60 * 1000 &&
      matchesTarget(t)
  );
  if (recentClosed) return { type: "recent", ticket: recentClosed };

  return null;
}

function checkLiveDuplicateHint() {
  const alertBox = $("duplicate-alert");
  if (!alertBox) return;
  if ($("ticket-edit-id")?.value) {
    alertBox.classList.add("hidden");
    return;
  }
  const aula = getEffectiveFormAula();
  const rawEq = ($("ticket-equipo-input")?.value || "").trim();
  if (!aula || !rawEq) {
    alertBox.classList.add("hidden");
    return;
  }
  const { categoria } = classifyEquipment(rawEq);
  const pcId = categoria === "Computadora" ? ($("ticket-pc-id")?.value || "").trim() : "";
  if (categoria === "Computadora" && !pcId) {
    alertBox.classList.add("hidden");
    return;
  }
  const dup = findDuplicateTicket(aula, categoria, pcId, rawEq);
  if (dup && dup.type === "active") {
    alertBox.textContent = `Este equipo ya cuenta con un reporte activo (${dup.ticket.folio}) y está siendo atendido por soporte técnico. No es necesario duplicarlo.`;
    alertBox.classList.remove("hidden");
  } else if (dup && dup.type === "recent") {
    alertBox.textContent = `Este mismo equipo acaba de ser atendido hace unos minutos (${dup.ticket.folio}). Verifica si ya funciona antes de levantar otro reporte.`;
    alertBox.classList.remove("hidden");
  } else {
    alertBox.classList.add("hidden");
  }
}

function updateLiveHints() {
  const eqVal = ($("ticket-equipo-input")?.value || "").trim();
  const descVal = ($("ticket-descripcion")?.value || "").trim();
  const classHint = $("auto-classify-hint");
  const prioHint = $("auto-priority-hint");
  const pcGroup = $("ticket-pc-id-group");
  const pcInput = $("ticket-pc-id");

  let categoria = "Otro equipo";
  if (eqVal) {
    const { categoria: cat, etiqueta } = classifyEquipment(eqVal);
    categoria = cat;
    if (etiqueta.toLowerCase() !== eqVal.toLowerCase() || !["Proyector", "Computadora", "Internet", "Impresora"].includes(eqVal)) {
      classHint.textContent = `Categoría asignada: ${cat}`;
      classHint.classList.remove("hidden");
    } else {
      classHint.classList.add("hidden");
    }
  } else {
    classHint.classList.add("hidden");
  }

  // Si es Computadora, pedir número de etiqueta (al lado del equipo en laboratorios) o ubicación exacta
  const isPc = categoria === "Computadora";
  if (pcGroup && pcInput) {
    pcGroup.classList.toggle("hidden", !isPc);
    pcInput.required = isPc;
    if (!isPc) {
      pcInput.value = "";
    } else {
      const aulaActual = getEffectiveFormAula();
      const isLab = /laboratorio|taller/i.test(aulaActual);
      const pcLabel = $("ticket-pc-id-label");
      if (pcLabel) {
        pcLabel.textContent = isLab
          ? "Número de computadora (etiqueta al lado de la PC) *"
          : "¿Cuál computadora es? (Número de etiqueta o ubicación) *";
      }
      pcInput.placeholder = isLab
        ? "Escribe el número al lado de la computadora (ej. 12)"
        : "Escribe el número de PC (ej. 12) o toca Escritorio del docente";
    }
  }

  if (descVal.length >= 3) {
    const prio = computePriority(categoria, descVal, pcInput ? pcInput.value : "");
    prioHint.innerHTML = `Prioridad detectada automáticamente: <span class="prio-badge prio-${prio}">${prio}</span>`;
    prioHint.classList.remove("hidden");
  } else {
    prioHint.classList.add("hidden");
  }

  checkLiveDuplicateHint();
}

function openTicketForm(editId = "", preselectAula = "", qrEdificio = "") {
  if (!editId && isCurrentUserSuspended()) {
    showToast("Tu cuenta está suspendida temporalmente por mal uso y no puede enviar nuevos reportes. Acude a soporte técnico.", true);
    return;
  }
  const form = $("ticket-form");
  if (form) form.reset();
  $("duplicate-alert")?.classList.add("hidden");
  const qrBanner = $("qr-location-banner");
  if (qrBanner) {
    qrBanner.textContent = "";
    qrBanner.classList.add("hidden");
  }
  $("ticket-foto-preview")?.classList.add("hidden");
  if ($("ticket-foto-preview")) $("ticket-foto-preview").innerHTML = "";
  $("auto-classify-hint")?.classList.add("hidden");
  $("auto-priority-hint")?.classList.add("hidden");
  $("ticket-pc-id-group")?.classList.add("hidden");
  if ($("ticket-pc-id")) $("ticket-pc-id").required = false;
  $("ticket-cubiculo-group")?.classList.add("hidden");
  if ($("ticket-cubiculo-num")) {
    $("ticket-cubiculo-num").required = false;
    $("ticket-cubiculo-num").value = "";
  }
  syncQuickChipsUI("");
  pendingPhotoDataUrl = "";
  if ($("ticket-edit-id")) $("ticket-edit-id").value = editId;

  if (editId) {
    const t = state.tickets.find((x) => x.id === editId);
    if (!t) return;
    if ($("ticket-form-title")) $("ticket-form-title").textContent = `Editar ${t.folio}`;
    if ($("btn-save-ticket")) $("btn-save-ticket").textContent = "Guardar cambios";
    setSelectedAula(t.aula);
    if ($("ticket-equipo-input")) $("ticket-equipo-input").value = t.equipoPersonalizado || t.equipo;
    syncQuickChipsUI($("ticket-equipo-input")?.value || "");
    if ($("ticket-descripcion")) $("ticket-descripcion").value = t.descripcion;
    updateLiveHints();
    if (t.pcId && $("ticket-pc-id")) $("ticket-pc-id").value = t.pcId;
    if (t.foto && $("ticket-foto-preview")) {
      pendingPhotoDataUrl = t.foto;
      $("ticket-foto-preview").innerHTML = `<img src="${t.foto}" alt="Vista previa" />`;
      $("ticket-foto-preview").classList.remove("hidden");
    }
  } else {
    if ($("ticket-form-title")) $("ticket-form-title").textContent = "Nuevo Reporte de Falla";
    if ($("btn-save-ticket")) $("btn-save-ticket").textContent = "Enviar reporte";
    if (preselectAula) {
      setSelectedAula(preselectAula);
      if (qrBanner && (qrEdificio || preselectAula)) {
        const edifText = qrEdificio || getEdificioForAula(preselectAula);
        if (qrEdificio) {
          qrBanner.textContent = `Ubicación detectada por QR: ${preselectAula}${edifText && edifText !== "Sin edificio" ? ` (${edifText})` : ""}`;
          qrBanner.classList.remove("hidden");
        }
      }
    } else {
      setSelectedAula("");
    }
  }

  updateCubiculoField();
  openModal("modal-ticket-form");
  if (!editId && preselectAula) {
    if (/cub[ií]culos/i.test(preselectAula)) {
      $("ticket-cubiculo-num")?.focus();
    } else {
      $("ticket-equipo-input")?.focus();
    }
  }
}

function openTicketDetail(ticketId) {
  const t = state.tickets.find((x) => x.id === ticketId);
  if (!t) return;

  const isAdmin = currentUser.rol === "Administrador";
  const isOwner = (t.correo || "").toLowerCase() === (currentUser.correo || "").toLowerCase();
  if (!isAdmin && !isOwner) return;
  const statusClass = "status-" + (t.estatus || "Pendiente").replace(/\s+/g, "-");

  $("detail-folio").textContent = `Ticket ${t.folio}`;
  $("detail-status-badge").textContent = t.estatus;
  $("detail-status-badge").className = `status-badge ${statusClass}`;

  const photoHtml = t.foto ? `<img src="${t.foto}" alt="Evidencia" class="detail-photo" />` : "";
  const correoRow = isAdmin
    ? `<div class="detail-item"><span>Reportado por</span><strong>${escapeHtml(t.correo)}</strong></div>`
    : "";
  const cierreRow = t.fechaCierre
    ? `<div class="detail-item"><span>Fecha de cierre</span><strong>${formatDate(t.fechaCierre)}</strong></div>
       <div class="detail-item"><span>Tiempo de atención</span><strong>${t.tiempoAtencionMin} minutos</strong></div>`
    : "";

  let tecnicoRow = "";
  if (t.completadoPor && t.atendidoPor && t.completadoPor !== t.atendidoPor) {
    tecnicoRow = `
      <div class="detail-item"><span>Tomado en proceso por</span><strong>${escapeHtml(t.atendidoPor)}</strong></div>
      <div class="detail-item"><span>Completado por</span><strong>${escapeHtml(t.completadoPor)}</strong></div>
    `;
  } else if (t.completadoPor) {
    tecnicoRow = `<div class="detail-item"><span>Atendido y completado por</span><strong>${escapeHtml(t.completadoPor)}</strong></div>`;
  } else if (t.atendidoPor) {
    tecnicoRow = `<div class="detail-item"><span>En atención por</span><strong>${escapeHtml(t.atendidoPor)}</strong></div>`;
  }

  const prio = t.prioridad || computePriority(t.categoria || t.equipo, t.descripcion, t.pcId);
  const edif = getEdificioForAula(t.aula);

  $("detail-body").innerHTML = `
    ${photoHtml}
    <div class="detail-grid">
      <div class="detail-item"><span>Aula y edificio</span><strong>${escapeHtml(t.aula)} (${escapeHtml(edif)})</strong></div>
      <div class="detail-item"><span>Equipo con falla</span><strong>${escapeHtml(t.equipo)}</strong></div>
      <div class="detail-item"><span>Prioridad</span><strong><span class="prio-badge prio-${escapeHtml(prio)}">${escapeHtml(prio)}</span></strong></div>
      <div class="detail-item"><span>Fecha y hora de reporte</span><strong>${formatDate(t.fechaCreacion)}</strong></div>
      ${correoRow}
      ${tecnicoRow}
      ${cierreRow}
    </div>
    <div class="detail-desc-box">
      <span style="display:block;font-size:0.78rem;color:#475569;margin-bottom:4px;">Descripción del problema</span>
      <p>${escapeHtml(t.descripcion)}</p>
    </div>
  `;

  const actions = [];
  if (isAdmin) {
    actions.push(`<button class="btn btn-outline btn-sm" id="act-edit">Editar</button>`);
    if (t.estatus !== "Pendiente") {
      actions.push(`<button class="btn btn-outline btn-sm" id="act-pending">Volver a Pendiente</button>`);
    }
    if (t.estatus !== "En Proceso") {
      actions.push(`<button class="btn btn-info btn-sm" id="act-process">Marcar En Proceso</button>`);
    }
    if (t.estatus !== "Completado") {
      actions.push(`<button class="btn btn-success btn-sm" id="act-complete">✓ Marcar como Completado</button>`);
    }
  }
  // Regla de borrado: Administrador puede eliminar cualquier ticket;
  // Usuario estándar SOLO puede cancelar su propio ticket si sigue "Pendiente"
  if (isAdmin) {
    actions.push(`<button class="btn btn-danger btn-sm" id="act-delete">Eliminar ticket</button>`);
  } else if (isOwner && t.estatus === "Pendiente") {
    actions.push(`<button class="btn btn-danger btn-sm" id="act-delete">Cancelar mi reporte</button>`);
  }

  $("detail-actions").innerHTML = actions.join("");

  $("act-edit")?.addEventListener("click", () => {
    closeModal("modal-ticket-detail");
    openTicketForm(t.id);
  });

  $("act-pending")?.addEventListener("click", async () => {
    await persistUpdate("tickets", t.id, {
      estatus: "Pendiente",
      atendidoPor: "",
      atendidoPorCorreo: "",
      completadoPor: "",
      completadoPorCorreo: "",
      fechaEnProceso: null,
      fechaCierre: null,
      tiempoAtencionMin: null
    });
    closeModal("modal-ticket-detail");
    showToast(`${t.folio} regresado a Pendiente`);
  });

  $("act-process")?.addEventListener("click", async () => {
    await persistUpdate("tickets", t.id, {
      estatus: "En Proceso",
      atendidoPor: currentUser.nombre,
      atendidoPorCorreo: currentUser.correo,
      fechaEnProceso: new Date().toISOString(),
      completadoPor: "",
      completadoPorCorreo: "",
      fechaCierre: null,
      tiempoAtencionMin: null
    });
    closeModal("modal-ticket-detail");
    showToast(`${t.folio} en proceso por ${currentUser.nombre}`);
  });

  $("act-complete")?.addEventListener("click", async () => {
    const now = new Date();
    const start = new Date(t.fechaCreacion);
    const diffMin = Math.max(1, Math.round((now - start) / 60000));
    await persistUpdate("tickets", t.id, {
      estatus: "Completado",
      atendidoPor: t.atendidoPor || currentUser.nombre,
      atendidoPorCorreo: t.atendidoPorCorreo || currentUser.correo,
      completadoPor: currentUser.nombre,
      completadoPorCorreo: currentUser.correo,
      fechaCierre: now.toISOString(),
      tiempoAtencionMin: diffMin
    });
    closeModal("modal-ticket-detail");
    showToast(`${t.folio} completado por ${currentUser.nombre} (${diffMin} min)`);
  });

  $("act-delete")?.addEventListener("click", async () => {
    const ok = await showConfirmDialog(
      `Eliminar ticket ${t.folio}`,
      `¿Desea eliminar el ticket ${t.folio}? Se aplicará borrado lógico para conservar el historial.`,
      "Sí, eliminar"
    );
    if (ok) {
      await persistUpdate("tickets", t.id, { estatus: "Eliminado" });
      closeModal("modal-ticket-detail");
      showToast(`${t.folio} eliminado de la vista principal`);
    }
  });

  openModal("modal-ticket-detail");
}

// =========================================
// ACCIONES DE USUARIOS Y AULAS (ADMIN)
// =========================================
function openUserForm(editId = "") {
  $("user-form").reset();
  $("user-edit-id").value = editId;
  const delBtn = $("btn-delete-user-modal");
  if (editId) {
    const u = state.usuarios.find((x) => x.id === editId);
    if (!u) return;
    $("user-form-title").textContent = "Editar Usuario";
    $("user-nombre").value = u.nombre;
    $("user-correo").value = u.correo;
    $("user-rol").value = u.rol;
    if ($("user-pin")) $("user-pin").value = "";
    // Privacidad: nunca mostrar el PIN de otro administrador al editar
    $("user-pin-group")?.classList.add("hidden");
    const isSelf = currentUser && (u.correo || "").toLowerCase() === (currentUser.correo || "").toLowerCase();
    delBtn.classList.toggle("hidden", isSelf);
  } else {
    $("user-form-title").textContent = "Agregar Usuario";
    if ($("user-pin")) $("user-pin").value = "";
    $("user-pin-group")?.classList.toggle("hidden", $("user-rol").value !== "Administrador");
    delBtn.classList.add("hidden");
  }
  syncCustomSelect($("user-rol"));
  openModal("modal-user-form");
}

function openAulaForm(editId = "") {
  $("aula-form").reset();
  $("aula-edit-id").value = editId;
  if (editId) {
    const a = state.aulas.find((x) => x.id === editId);
    if (!a) return;
    $("aula-form-title").textContent = "Editar Aula";
    $("aula-nombre").value = a.nombre;
    $("aula-edificio").value = a.edificio;
    $("aula-piso").value = a.piso;
  } else {
    $("aula-form-title").textContent = "Agregar Aula";
  }
  syncCustomSelect($("aula-edificio"));
  syncCustomSelect($("aula-piso"));
  openModal("modal-aula-form");
}

// =========================================
// IMPORTACIÓN MASIVA DE ALUMNOS (EXCEL / CSV)
// =========================================
let pendingImportUsers = [];

function openImportModal() {
  pendingImportUsers = [];
  $("excel-file-input").value = "";
  $("import-preview-box").classList.add("hidden");
  $("import-preview-list").innerHTML = "";
  $("btn-confirm-import").disabled = true;
  $("btn-confirm-import").textContent = "Dar de alta estudiantes";
  openModal("modal-import-excel");
}

function downloadImportTemplate() {
  const csv = "\uFEFFMatricula,Nombre\r\n22013191,Ana Lopez\r\n22013192,Carlos Ramirez\r\n22013193,\r\n";
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "plantilla_matriculas_uan.csv";
  a.click();
  URL.revokeObjectURL(url);
  showToast("Plantilla descargada");
}

async function handleExcelFileSelect(file) {
  pendingImportUsers = [];
  $("btn-confirm-import").disabled = true;
  if (!file) {
    $("import-preview-box").classList.add("hidden");
    return;
  }

  try {
    const buffer = await file.arrayBuffer();
    if (typeof window.XLSX === "undefined") {
      showToast("No se pudo cargar el lector de Excel. Verifica tu conexión.");
      return;
    }
    const wb = window.XLSX.read(buffer, { type: "array" });
    const firstSheet = wb.Sheets[wb.SheetNames[0]];
    const rows = window.XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: "" });

    const existingEmails = new Set(state.usuarios.map((u) => (u.correo || "").toLowerCase()));
    const seenInFile = new Set();
    let skippedExisting = 0;

    for (const row of rows) {
      if (!Array.isArray(row)) continue;
      const cells = row.map((c) => String(c ?? "").trim()).filter(Boolean);
      if (cells.length === 0) continue;

      let correo = "";
      let matricula = "";
      let nombre = "";

      for (const cell of cells) {
        const lower = cell.toLowerCase();
        // Ignorar encabezados comunes
        if (/^(matricula|matrícula|correo|email|nombre|alumno|estudiante|rol|id)$/i.test(lower)) {
          continue;
        }
        if (lower.includes("@")) {
          correo = lower;
          const numMatch = lower.match(/^(\d{5,12})@/);
          if (numMatch) matricula = numMatch[1];
        } else if (/^\d{5,12}$/.test(cell)) {
          matricula = cell;
          if (!correo) correo = `${cell}@uan.edu.mx`;
        } else if (!nombre && /[a-záéíóúñ]{2,}/i.test(cell)) {
          nombre = cell;
        }
      }

      if (!correo) continue;
      if (existingEmails.has(correo) || seenInFile.has(correo)) {
        skippedExisting++;
        continue;
      }

      seenInFile.add(correo);
      pendingImportUsers.push({
        id: `usr-${matricula || Date.now()}-${seenInFile.size}`,
        matricula: matricula || "",
        nombre: nombre || (matricula ? `Estudiante ${matricula}` : correo.split("@")[0]),
        correo,
        password: "",
        rol: "Usuario",
        activo: true,
        fechaRegistro: new Date().toISOString()
      });
    }

    const previewBox = $("import-preview-box");
    const summary = $("import-summary");
    const listEl = $("import-preview-list");
    previewBox.classList.remove("hidden");

    if (pendingImportUsers.length === 0) {
      summary.textContent = skippedExisting > 0
        ? `Los ${skippedExisting} registros del archivo ya estaban dados de alta.`
        : "No se encontraron matrículas ni correos válidos en el archivo.";
      listEl.innerHTML = "";
      return;
    }

    summary.textContent = `Listos para dar de alta: ${pendingImportUsers.length} estudiante(s)` +
      (skippedExisting > 0 ? ` (${skippedExisting} omitidos por ya existir)` : "");

    const sample = pendingImportUsers.slice(0, 12);
    listEl.innerHTML = sample
      .map((u) => `<div style="padding:3px 0;border-bottom:1px solid #e2e8f0;"><strong>${escapeHtml(u.correo)}</strong> — ${escapeHtml(u.nombre)}</div>`)
      .join("") +
      (pendingImportUsers.length > 12
        ? `<div style="padding-top:6px;color:#64748b;">... y ${pendingImportUsers.length - 12} estudiante(s) más.</div>`
        : "");

    $("btn-confirm-import").disabled = false;
    $("btn-confirm-import").textContent = `Dar de alta (${pendingImportUsers.length})`;
  } catch (err) {
    console.error("Error leyendo Excel:", err);
    showToast("No se pudo leer el archivo. Usa formato .xlsx, .xls o .csv.");
  }
}

async function confirmBulkImport() {
  if (pendingImportUsers.length === 0) return;
  const btn = $("btn-confirm-import");
  btn.disabled = true;
  btn.textContent = "Guardando en Firebase...";

  try {
    if (useFirebase && db) {
      // Subir en lotes de hasta 450 documentos (límite Firestore = 500 por batch)
      for (let i = 0; i < pendingImportUsers.length; i += 450) {
        const chunk = pendingImportUsers.slice(i, i + 450);
        const batch = writeBatch(db);
        for (const u of chunk) {
          batch.set(doc(db, "usuarios", u.id), u);
        }
        await batch.commit();
      }
    } else {
      for (const u of pendingImportUsers) {
        state.usuarios.push(u);
      }
      saveLocalState();
      renderAll();
    }

    const total = pendingImportUsers.length;
    pendingImportUsers = [];
    closeModal("modal-import-excel");
    showToast(`Se dieron de alta ${total} estudiante(s) correctamente`);
  } catch (err) {
    console.error("Error en alta masiva:", err);
    showToast("Ocurrió un error al guardar en Firebase.");
    btn.disabled = false;
    btn.textContent = `Dar de alta (${pendingImportUsers.length})`;
  }
}

// Resumen imprimible / PDF para la dirección de la facultad
function printMonthlySummaryPdf() {
  const fFecha = $("filter-fecha")?.value || "todo";
  const periodoTxt = getDateRangeLabel(fFecha);
  const active = getActiveTickets().filter((t) => matchesDateRange(t.fechaCreacion, fFecha));
  const deletedCount = state.tickets.filter((t) => t.estatus === "Eliminado" && matchesDateRange(t.fechaCreacion, fFecha)).length;
  const pend = active.filter((t) => t.estatus === "Pendiente").length;
  const proc = active.filter((t) => t.estatus === "En Proceso").length;
  const comp = active.filter((t) => t.estatus === "Completado");
  const conTiempo = comp.filter((t) => typeof t.tiempoAtencionMin === "number");
  const avgStr = conTiempo.length > 0
    ? `${(conTiempo.reduce((s, t) => s + t.tiempoAtencionMin, 0) / conTiempo.length).toFixed(1)} minutos`
    : "Sin tickets cerrados aún";

  const cats = ["Proyector", "Computadora", "Internet", "Impresora", "Otro equipo"];
  const eqRows = cats
    .map((c) => {
      const n = active.filter((t) => (t.categoria || t.equipo) === c).length;
      const pct = active.length > 0 ? ((n / active.length) * 100).toFixed(1) : "0.0";
      return `<tr><td>${c}</td><td>${n}</td><td>${pct}%</td></tr>`;
    })
    .join("");

  const ticketRows = active
    .map((t) => {
      const prio = t.prioridad || computePriority(t.categoria || t.equipo, t.descripcion, t.pcId);
      const mins = typeof t.tiempoAtencionMin === "number" ? `${t.tiempoAtencionMin} min` : "—";
      const tec = t.completadoPor || t.atendidoPor || "—";
      return `<tr>
        <td>${escapeHtml(t.folio)}</td>
        <td>${escapeHtml(t.aula)} (${escapeHtml(getEdificioForAula(t.aula))})</td>
        <td>${escapeHtml(prio)}</td>
        <td>${escapeHtml(t.equipo)}</td>
        <td>${escapeHtml(t.estatus)}</td>
        <td>${escapeHtml(tec)}</td>
        <td>${escapeHtml(formatDate(t.fechaCreacion))}</td>
        <td>${mins}</td>
      </tr>`;
    })
    .join("");

  const fechaHoy = new Date().toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" });
  const win = window.open("", "_blank", "width=920,height=760");
  if (!win) {
    showToast("Permite ventanas emergentes para generar el Resumen PDF");
    return;
  }
  win.document.write(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8" />
      <title>Resumen de Incidencias Técnicas · UAN Economía</title>
      <style>
        body { font-family: Arial, sans-serif; color: #0f172a; margin: 32px; font-size: 13px; }
        .head { border-bottom: 2px solid #1e3a8a; padding-bottom: 12px; margin-bottom: 18px; }
        .head h1 { margin: 0 0 4px; font-size: 20px; color: #1e3a8a; }
        .head p { margin: 2px 0; color: #475569; }
        .kpis { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 20px; }
        .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; text-align: center; }
        .kpi span { display: block; font-size: 11px; color: #475569; }
        .kpi strong { font-size: 18px; color: #1e3a8a; }
        h2 { font-size: 15px; color: #1e3a8a; margin: 18px 0 8px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        th, td { border: 1px solid #cbd5e1; padding: 7px 8px; text-align: left; }
        th { background: #f1f5f9; font-size: 12px; }
        .foot { margin-top: 24px; font-size: 11px; color: #64748b; text-align: right; }
      </style>
    </head>
    <body>
      <div class="head">
        <h1>Reporte de Incidencias Técnicas</h1>
        <p><strong>Universidad Autónoma de Nayarit · Unidad Académica de Economía</strong></p>
        <p>Fecha de emisión: ${fechaHoy} · Periodo: <strong>${escapeHtml(periodoTxt)}</strong> · Eliminados en auditoría: ${deletedCount}</p>
      </div>
      <div class="kpis">
        <div class="kpi"><span>Reportes activos</span><strong>${pend + proc}</strong></div>
        <div class="kpi"><span>Pendientes</span><strong>${pend}</strong></div>
        <div class="kpi"><span>En Proceso</span><strong>${proc}</strong></div>
        <div class="kpi"><span>Completados</span><strong>${comp.length}</strong></div>
        <div class="kpi"><span>Tiempo promedio</span><strong>${avgStr}</strong></div>
      </div>
      <h2>Distribución por tipo de equipo</h2>
      <table>
        <thead><tr><th>Categoría de equipo</th><th>Cantidad</th><th>Porcentaje</th></tr></thead>
        <tbody>${eqRows}</tbody>
      </table>
      <h2>Detalle de incidencias registradas</h2>
      <table>
        <thead><tr><th>Folio</th><th>Aula / Edificio</th><th>Prioridad</th><th>Equipo</th><th>Estatus</th><th>Técnico</th><th>Fecha</th><th>Atención</th></tr></thead>
        <tbody>${ticketRows || '<tr><td colspan="8" style="text-align:center;">Sin registros</td></tr>'}</tbody>
      </table>
      <div class="foot">Generado desde Soporte Técnico UAN (soporte-economia-uan.web.app)</div>
      <script>window.onload = () => window.print();<\/script>
    </body>
    </html>
  `);
  win.document.close();
}

// Exportar tabla a CSV con soporte UTF-8 para Excel
function exportTicketsCsv() {
  const fFecha = $("filter-fecha")?.value || "todo";
  const rows = getActiveTickets().filter((t) => matchesDateRange(t.fechaCreacion, fFecha));
  if (rows.length === 0) {
    showToast("No hay tickets en el periodo seleccionado para exportar");
    return;
  }
  const headers = ["Folio", "Edificio", "Aula", "Prioridad", "Categoria", "Equipo", "Descripcion", "Reportador", "Estatus", "AtendidoPor", "CompletadoPor", "FechaCreacion", "FechaCierre", "TiempoAtencionMin"];
  const csvLines = [headers.join(",")];
  for (const t of rows) {
    const prio = t.prioridad || computePriority(t.categoria || t.equipo, t.descripcion, t.pcId);
    const vals = [
      t.folio,
      getEdificioForAula(t.aula),
      t.aula,
      prio,
      t.categoria || t.equipo,
      t.equipo,
      t.descripcion,
      t.correo,
      t.estatus,
      t.atendidoPor || "",
      t.completadoPor || "",
      t.fechaCreacion || "",
      t.fechaCierre || "",
      t.tiempoAtencionMin ?? ""
    ].map((v) => `"${String(v).replace(/"/g, '""')}"`);
    csvLines.push(vals.join(","));
  }
  const blob = new Blob(["\uFEFF" + csvLines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `reportes_soporte_economia_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  showToast("Archivo CSV descargado");
}

// =========================================
// EVENTOS
// =========================================
function bindEvents() {
  $("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    loginWith($("login-email").value, $("login-pin").value);
  });

  $("login-email").addEventListener("input", () => {
    $("admin-pin-group").classList.add("hidden");
    $("login-pin").value = "";
    showAuthError("");
  });

  $("btn-profile-menu").addEventListener("click", () => openModal("modal-profile"));
  $("btn-logout").addEventListener("click", logout);

  // Botones de instalación PWA (acceso directo como aplicación independiente)
  const triggerInstall = async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === "accepted") {
      showToast("Aplicación instalada como acceso directo");
      $("btn-install-app").classList.add("hidden");
      $("btn-install-login").classList.add("hidden");
    }
    deferredInstallPrompt = null;
  };
  $("btn-install-app").addEventListener("click", triggerInstall);
  $("btn-install-login").addEventListener("click", triggerInstall);

  // Eliminar usuario desde el modal Editar Usuario
  $("btn-delete-user-modal").addEventListener("click", async () => {
    const editId = $("user-edit-id").value;
    if (!editId) return;
    const u = state.usuarios.find((x) => x.id === editId);
    if (!u) return;
    const ok = await showConfirmDialog(
      "Eliminar cuenta",
      `¿Desea eliminar permanentemente la cuenta de ${u.nombre}?`,
      "Sí, eliminar"
    );
    if (ok) {
      await persistDelete("usuarios", editId);
      closeModal("modal-user-form");
      showToast("Cuenta eliminada correctamente");
    }
  });

  // Chips rápidos y detección automática en vivo de equipo y prioridad
  document.querySelectorAll(".chip-btn:not(.chip-pc)").forEach((btn) => {
    btn.addEventListener("click", () => {
      $("ticket-equipo-input").value = btn.dataset.equip;
      syncQuickChipsUI(btn.dataset.equip);
      updateLiveHints();
      if (btn.dataset.equip === "Computadora") {
        $("ticket-pc-id").focus();
      } else {
        $("ticket-descripcion").focus();
      }
    });
  });

  document.querySelectorAll(".chip-pc").forEach((btn) => {
    btn.addEventListener("click", () => {
      $("ticket-pc-id").value = btn.dataset.pc;
      updateLiveHints();
      $("ticket-descripcion").focus();
    });
  });

  $("ticket-pc-id")?.addEventListener("input", updateLiveHints);

  $("user-rol")?.addEventListener("change", () => {
    const isCreating = !$("user-edit-id")?.value;
    $("user-pin-group")?.classList.toggle("hidden", !(isCreating && $("user-rol").value === "Administrador"));
  });

  $("btn-save-my-pin")?.addEventListener("click", async () => {
    if (!currentUser || currentUser.rol !== "Administrador") return;
    const newPin = ($("profile-admin-pin")?.value || "").trim();
    if (!/^\d{4,8}$/.test(newPin)) {
      showToast("El PIN debe tener entre 4 y 8 números");
      return;
    }
    await persistUpdate("usuarios", currentUser.id, { pin: newPin });
    currentUser.pin = newPin;
    localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
    if ($("profile-admin-pin")) $("profile-admin-pin").value = "";
    showToast("Tu PIN de Administrador se actualizó");
  });

  // Recuperación de PIN en 2 pasos
  $("btn-open-recover-pin")?.addEventListener("click", () => {
    recoveryState = null;
    $("recover-error")?.classList.add("hidden");
    $("recover-step1-form")?.reset();
    $("recover-step2-form")?.reset();
    $("recover-step1-form")?.classList.remove("hidden");
    $("recover-step2-form")?.classList.add("hidden");
    const preEmail = ($("login-email")?.value || "").trim().toLowerCase();
    if (preEmail) {
      $("rec-email").value = preEmail.includes("@") ? preEmail : `${preEmail}${ALLOWED_DOMAIN}`;
    }
    openModal("modal-recover-pin");
  });

  $("recover-step1-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const errBox = $("recover-error");
    errBox?.classList.add("hidden");
    const email = ($("rec-email")?.value || "").trim().toLowerCase();
    const name = ($("rec-name")?.value || "").trim().toLowerCase();

    const adminUser = state.usuarios.find(
      (u) => (u.correo || "").toLowerCase() === email && u.rol === "Administrador"
    );
    if (!adminUser) {
      errBox.textContent = "No se encontró una cuenta de Administrador con ese correo.";
      errBox.classList.remove("hidden");
      return;
    }
    const storedName = (adminUser.nombre || "").trim().toLowerCase();
    if (storedName !== name) {
      errBox.textContent = "El nombre completo no coincide con el registrado en esta cuenta.";
      errBox.classList.remove("hidden");
      return;
    }

    // Generar código temporal de 6 dígitos (Paso 2)
    const code = String(Math.floor(100000 + Math.random() * 900000));
    recoveryState = { userId: adminUser.id, email: adminUser.correo, code, expiresAt: Date.now() + 5 * 60 * 1000 };
    $("rec-code-banner").textContent = `Código de verificación: ${code}`;
    $("recover-step1-form").classList.add("hidden");
    $("recover-step2-form").classList.remove("hidden");
    $("rec-code-input")?.focus();
  });

  $("recover-step2-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errBox = $("recover-error");
    errBox?.classList.add("hidden");
    if (!recoveryState || Date.now() > recoveryState.expiresAt) {
      errBox.textContent = "El código expiró. Inicia el proceso nuevamente.";
      errBox.classList.remove("hidden");
      return;
    }
    const enteredCode = ($("rec-code-input")?.value || "").trim();
    const newPin = ($("rec-new-pin")?.value || "").trim();
    if (enteredCode !== recoveryState.code) {
      errBox.textContent = "El código de verificación de 6 dígitos es incorrecto.";
      errBox.classList.remove("hidden");
      return;
    }
    if (!/^\d{4,8}$/.test(newPin)) {
      errBox.textContent = "El nuevo PIN debe tener entre 4 y 8 números.";
      errBox.classList.remove("hidden");
      return;
    }

    await persistUpdate("usuarios", recoveryState.userId, { pin: newPin });
    recoveryState = null;
    closeModal("modal-recover-pin");
    if ($("login-pin")) $("login-pin").value = "";
    showToast("PIN restablecido correctamente. Ya puedes iniciar sesión.");
  });

  $("ticket-equipo-input")?.addEventListener("input", () => {
    syncQuickChipsUI($("ticket-equipo-input").value);
    updateLiveHints();
  });

  $("ticket-descripcion")?.addEventListener("input", updateLiveHints);
  $("ticket-cubiculo-num")?.addEventListener("input", checkLiveDuplicateHint);

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
  });

  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) overlay.classList.add("hidden");
    });
  });

  $("btn-open-new-ticket").addEventListener("click", () => openTicketForm());
  $("btn-open-new-user").addEventListener("click", () => openUserForm());
  $("btn-open-import-excel").addEventListener("click", openImportModal);
  $("btn-download-template").addEventListener("click", downloadImportTemplate);
  $("excel-file-input").addEventListener("change", (e) => handleExcelFileSelect(e.target.files?.[0]));
  $("btn-confirm-import").addEventListener("click", confirmBulkImport);
  $("btn-open-new-aula")?.addEventListener("click", () => openAulaForm());
  $("btn-seed-aulas")?.addEventListener("click", loadOfficialAulasCatalog);

  $("ticket-aula-search")?.addEventListener("input", () => {
    const typed = $("ticket-aula-search").value;
    if ($("ticket-aula")) $("ticket-aula").value = "";
    updateCubiculoField();
    renderAulaSuggestions(typed);
  });

  $("ticket-aula-search")?.addEventListener("focus", () => {
    const typed = $("ticket-aula-search").value;
    if (typed.trim()) renderAulaSuggestions(typed);
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest?.(".aula-combo")) {
      $("ticket-aula-suggestions")?.classList.add("hidden");
    }
  });
  $("btn-print-summary").addEventListener("click", printMonthlySummaryPdf);
  $("btn-export-csv").addEventListener("click", exportTicketsCsv);

  $("btn-toggle-deleted").addEventListener("click", () => {
    showDeletedAudit = !showDeletedAudit;
    $("btn-toggle-deleted").classList.toggle("active", showDeletedAudit);
    $("btn-toggle-deleted").setAttribute("aria-pressed", String(showDeletedAudit));
    renderDetallados();
  });

  const handleToggleNotify = async () => {
    if (!("Notification" in window)) {
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      showToast(
        isIOS
          ? "En iPhone instala primero la app en Inicio (Compartir → Agregar a inicio) para activar notificaciones"
          : "Este navegador no soporta notificaciones"
      );
      return;
    }
    const isAdmin = currentUser && currentUser.rol === "Administrador";
    if (mobileAlertsEnabled && Notification.permission === "granted") {
      mobileAlertsEnabled = false;
      localStorage.setItem("uan_admin_mobile_alerts", "0");
      setSessionCookie("uan_admin_mobile_alerts", "0", 31536000);
      updateNotifyButtonUI();
      showToast("Notificaciones desactivadas en este dispositivo");
      return;
    }
    if (Notification.permission === "denied") {
      showToast("Notificaciones bloqueadas: toca el candado 🔒 arriba → Permisos → Activar Notificaciones", true);
      return;
    }
    let perm = Notification.permission;
    if (perm !== "granted") {
      try {
        perm = await Notification.requestPermission();
      } catch {
        perm = await new Promise((resolve) => Notification.requestPermission(resolve));
      }
    }
    if (perm === "granted") {
      await ensureActiveServiceWorker();
      mobileAlertsEnabled = true;
      localStorage.setItem("uan_admin_mobile_alerts", "1");
      setSessionCookie("uan_admin_mobile_alerts", "1", 31536000);
      updateNotifyButtonUI();
      showToast("Notificaciones y vibración activadas correctamente");
      if (isAdmin) {
        await sendAdminPhoneNotification(
          "Alertas activadas · Soporte UAN",
          "Tu teléfono vibrará y te avisará cada vez que llegue un reporte nuevo.",
          "test-notify-admin"
        );
      } else {
        await sendBrowserNotification(
          "Avisos activados · Soporte UAN",
          "Te notificaremos cuando tus reportes sean atendidos y completados.",
          "test-notify-user"
        );
      }
    } else {
      showToast("Permiso de notificaciones no concedido. Puedes activarlo en el candado 🔒 del navegador.");
    }
  };
  $("btn-toggle-notify")?.addEventListener("click", handleToggleNotify);
  $("btn-topbar-notify")?.addEventListener("click", handleToggleNotify);

  $("btn-filter-mine").addEventListener("click", () => {
    onlyMyTickets = !onlyMyTickets;
    $("btn-filter-mine").classList.toggle("active", onlyMyTickets);
    $("btn-filter-mine").setAttribute("aria-pressed", String(onlyMyTickets));
    renderTicketsGrid();
  });

  $("btn-print-qr").addEventListener("click", printAulaQrPoster);

  $("search-tickets").addEventListener("input", renderTicketsGrid);
  $("search-detallados").addEventListener("input", renderDetallados);
  $("filter-fecha")?.addEventListener("change", renderDetallados);
  $("filter-estatus").addEventListener("change", renderDetallados);
  $("filter-equipo").addEventListener("change", renderDetallados);
  $("sort-detallados").addEventListener("change", renderDetallados);
  $("search-usuarios").addEventListener("input", renderUsuarios);
  $("search-aulas").addEventListener("input", renderAulas);

  $("ticket-foto").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      pendingPhotoDataUrl = "";
      $("ticket-foto-preview").classList.add("hidden");
      return;
    }
    try {
      pendingPhotoDataUrl = await compressImage(file);
      $("ticket-foto-preview").innerHTML = `<img src="${pendingPhotoDataUrl}" alt="Vista previa" />`;
      $("ticket-foto-preview").classList.remove("hidden");
    } catch {
      showToast("No se pudo procesar la imagen");
    }
  });

  // Guardar nuevo ticket o edición (con clasificador automático, prioridad automática, anti-duplicados y anti-spam)
  $("ticket-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = $("ticket-edit-id").value;
    if (!editId && isCurrentUserSuspended()) {
      const alertBox = $("duplicate-alert");
      if (alertBox) {
        alertBox.textContent = "Tu cuenta está suspendida temporalmente por mal uso del sistema y no puede enviar nuevos reportes. Acude a soporte técnico.";
        alertBox.classList.remove("hidden");
      }
      return;
    }
    let aula = ($("ticket-aula")?.value || "").trim();
    const typedAula = ($("ticket-aula-search")?.value || "").trim();
    if (!aula && typedAula) {
      const qNorm = normalizeSearchText(typedAula);
      const exactMatch = state.aulas.find((a) => normalizeSearchText(a.nombre) === qNorm);
      const firstMatch = exactMatch || state.aulas.find((a) => normalizeSearchText(`${a.nombre} ${a.edificio}`).includes(qNorm));
      if (firstMatch) {
        aula = firstMatch.nombre;
      } else {
        const alertBox = $("duplicate-alert");
        alertBox.textContent = "Selecciona un aula o espacio válido de las sugerencias que aparecen al escribir.";
        alertBox.classList.remove("hidden");
        $("ticket-aula-search")?.focus();
        return;
      }
    }
    const cubNum = ($("ticket-cubiculo-num")?.value || "").trim();
    if (/cub[ií]culos/i.test(aula)) {
      if (!cubNum) {
        const alertBox = $("duplicate-alert");
        alertBox.textContent = "Indica el número de cubículo para ubicar exactamente la falla.";
        alertBox.classList.remove("hidden");
        $("ticket-cubiculo-num")?.focus();
        return;
      }
      aula = `${aula.replace(/\s*\(Cubículos.*?\)/i, "").replace(/\s*·\s*Cubículos.*/i, "")} · Cubículo ${cubNum}`;
    }
    const rawEquipo = $("ticket-equipo-input").value.trim();
    const descripcion = $("ticket-descripcion").value.trim();

    if (!aula || !rawEquipo || !descripcion) return;

    const classified = classifyEquipment(rawEquipo);
    const categoria = classified.categoria;
    let pcId = categoria === "Computadora" ? ($("ticket-pc-id").value || "").trim() : "";
    if (categoria === "Computadora" && !pcId) {
      const alertBox = $("duplicate-alert");
      alertBox.textContent = "Indica el número de computadora (el número al lado de la PC) o selecciona Escritorio del docente.";
      alertBox.classList.remove("hidden");
      $("ticket-pc-id").focus();
      return;
    }
    if (categoria === "Computadora" && /^\d{1,3}$/.test(pcId)) {
      pcId = `PC-${pcId}`;
    }
    const equipo = pcId ? `${classified.etiqueta} · ${pcId}` : classified.etiqueta;
    const equipoPersonalizado = rawEquipo;
    const prioridad = computePriority(categoria, descripcion, pcId);

    // Regla anti-duplicados (por Aula + Categoría + PC específica) y anti-spam
    if (!editId) {
      if (currentUser.rol !== "Administrador") {
        const nowTs = Date.now();
        recentSubmissions = recentSubmissions.filter((ts) => nowTs - ts < 120000);
        if (recentSubmissions.length >= 3) {
          const alertBox = $("duplicate-alert");
          alertBox.textContent = "Has enviado varios reportes seguidos. Espera un momento antes de enviar otro.";
          alertBox.classList.remove("hidden");
          return;
        }
      }

      const dup = findDuplicateTicket(aula, categoria, pcId, rawEquipo);
      if (dup && dup.type === "active") {
        const alertBox = $("duplicate-alert");
        alertBox.textContent = `Este equipo ya cuenta con un reporte activo (${dup.ticket.folio}) y está en proceso de atención por soporte técnico.`;
        alertBox.classList.remove("hidden");
        return;
      }
      if (dup && dup.type === "recent") {
        const alertBox = $("duplicate-alert");
        alertBox.textContent = `Este mismo equipo acaba de marcarse como atendido (${dup.ticket.folio}) hace unos minutos. Verifica si ya funciona antes de abrir otro reporte.`;
        alertBox.classList.remove("hidden");
        return;
      }

      const folio = generateNextFolio();
      const id = folio.toLowerCase() + "-" + Date.now();
      const newTicket = {
        id,
        folio,
        correo: currentUser.correo,
        aula,
        categoria,
        equipo,
        equipoPersonalizado,
        pcId,
        prioridad,
        descripcion,
        foto: pendingPhotoDataUrl || "",
        estatus: "Pendiente",
        fechaCreacion: new Date().toISOString(),
        fechaCierre: null,
        tiempoAtencionMin: null
      };
      const saveBtn = $("btn-save-ticket");
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = "Enviando...";
      }
      try {
        await persistSave("tickets", id, newTicket);
        recentSubmissions.push(Date.now());
        closeModal("modal-ticket-form");
        showReportSuccessAnimation(folio, aula, prioridad);
      } finally {
        if (saveBtn) {
          saveBtn.disabled = false;
          saveBtn.textContent = "Enviar reporte";
        }
      }
      if (currentUser.rol !== "Administrador" && "Notification" in window && Notification.permission === "default") {
        Notification.requestPermission().then((perm) => {
          if (perm === "granted") {
            mobileAlertsEnabled = true;
            localStorage.setItem("uan_admin_mobile_alerts", "1");
            updateNotifyButtonUI();
          }
        }).catch(() => {});
      }
    } else {
      await persistUpdate("tickets", editId, {
        aula,
        categoria,
        equipo,
        equipoPersonalizado,
        pcId,
        prioridad,
        descripcion,
        foto: pendingPhotoDataUrl || ""
      });
      closeModal("modal-ticket-form");
      showToast("Cambios guardados");
    }
  });

  $("user-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = $("user-edit-id").value;
    const nombre = $("user-nombre").value.trim();
    const rawCorreo = $("user-correo").value.trim().toLowerCase().replace(/\s+/g, "");
    const rol = $("user-rol").value;
    const rawPin = ($("user-pin").value || "").trim();
    if (!nombre || !rawCorreo) return;
    const correo = rawCorreo.includes("@") ? rawCorreo : `${rawCorreo}${ALLOWED_DOMAIN}`;
    if (!correo.endsWith(ALLOWED_DOMAIN) || correo === ALLOWED_DOMAIN) {
      showToast(`Ingresa una matrícula válida o un correo ${ALLOWED_DOMAIN}`);
      return;
    }
    if (!editId && state.usuarios.some((u) => (u.correo || "").toLowerCase() === correo)) {
      showToast(`Ya existe un usuario registrado con ${correo}`);
      return;
    }
    if (rol === "Administrador" && rawPin && !/^\d{4,8}$/.test(rawPin)) {
      showToast("El PIN de Administrador debe tener entre 4 y 8 números");
      return;
    }

    if (editId) {
      // Al editar, nunca sobreescribir ni exponer el PIN existente de otro administrador
      const existingU = state.usuarios.find((x) => x.id === editId);
      const updatePayload = { nombre, correo, rol };
      if (rol === "Administrador" && existingU && !existingU.pin) {
        updatePayload.pin = ADMIN_PIN;
      } else if (rol !== "Administrador") {
        updatePayload.pin = "";
      }
      await persistUpdate("usuarios", editId, updatePayload);
      if (currentUser && currentUser.id === editId) {
        currentUser = { ...currentUser, ...updatePayload };
        localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
      }
      showToast(`Usuario actualizado (${correo})`);
    } else {
      const pinToSave = rol === "Administrador" ? (rawPin || ADMIN_PIN) : "";
      const id = "usr-" + Date.now();
      await persistSave("usuarios", id, {
        id,
        nombre,
        correo,
        rol,
        pin: pinToSave,
        activo: true,
        fechaRegistro: new Date().toISOString()
      });
      showToast(`Usuario agregado (${correo})`);
    }
    closeModal("modal-user-form");
  });

  $("aula-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = $("aula-edit-id").value;
    const nombre = $("aula-nombre").value.trim();
    const edificio = $("aula-edificio").value;
    const piso = $("aula-piso").value;
    if (!nombre) return;

    if (editId) {
      await persistUpdate("aulas", editId, { nombre, edificio, piso });
      showToast("Aula actualizada");
    } else {
      const id = "al-" + Date.now();
      await persistSave("aulas", id, { id, nombre, edificio, piso });
      showToast("Aula agregada al catálogo");
    }
    closeModal("modal-aula-form");
  });
}

// =========================================
// ARRANQUE, PWA Y SESIÓN PERSISTENTE
// =========================================
initAllCustomSelects();
bindEvents();

// Registro de Service Worker e instalación como App (PWA)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  $("btn-install-app")?.classList.remove("hidden");
  $("btn-install-login")?.classList.remove("hidden");
});

const restoredUser = loadPersistentSession();
if (restoredUser) {
  currentUser = restoredUser;
  enterApp();
} else {
  const lastMail = localStorage.getItem(LAST_EMAIL_KEY) || getSessionCookie(LAST_EMAIL_KEY);
  if (lastMail && $("login-email")) $("login-email").value = lastMail;
}

initDatabase();

// Desvanecer suavemente la pantalla de bienvenida
const splashEl = $("app-splash");
if (splashEl) {
  setTimeout(() => {
    splashEl.classList.add("fade-out");
    setTimeout(() => splashEl.remove(), 440);
  }, 720);
}
