(() => {
  // js/config.js
  var SUPABASE_URL = "https://hqpfstrqeexznlkkxath.supabase.co";
  var SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhxcGZzdHJxZWV4em5sa2t4YXRoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3MTE1MDMsImV4cCI6MjExMzI4NzUwM30.yl-xQ-6FQnqNZk36SNZmpw6o3JrOpokDtx4Yf9b4TqI";
  var isConfigured = () => !SUPABASE_URL.includes("YOUR-PROJECT-REF") && !SUPABASE_ANON_KEY.includes("YOUR-ANON");

  // js/app.js
  var createClient = window.supabase.createClient;
  window.__hadrahBooted = true;
  var $ = (s) => document.querySelector(s);
  var esc = (s) => String(s != null ? s : "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var initials = (name) => (name || "\u0647").trim().slice(0, 2);
  var AV_COLORS = ["#0b8a63", "#7b5cff", "#c94f7c", "#2f7fc4", "#c47b2f", "#4f9e57"];
  var avColor = (id) => AV_COLORS[[...String(id)].reduce((a, c) => a + c.charCodeAt(0), 0) % AV_COLORS.length];
  var fmtTime = (ts) => new Date(ts).toLocaleTimeString("ar", { hour: "numeric", minute: "2-digit" });
  var fmtDay = (ts) => {
    const d = new Date(ts), now = /* @__PURE__ */ new Date();
    if (d.toDateString() === now.toDateString()) return fmtTime(ts);
    const y = new Date(now);
    y.setDate(now.getDate() - 1);
    if (d.toDateString() === y.toDateString()) return "\u0623\u0645\u0633";
    return d.toLocaleDateString("ar", { day: "numeric", month: "short" });
  };
  var fmtAgo = (ts) => {
    const m = Math.max(0, Math.floor((Date.now() - new Date(ts).getTime()) / 6e4));
    if (m < 1) return "\u0627\u0644\u0622\u0646";
    if (m < 60) return `\u0645\u0646\u0630 ${m} \u062F`;
    const h = Math.floor(m / 60);
    if (h < 24) return `\u0645\u0646\u0630 ${h} \u0633`;
    return fmtDay(ts);
  };
  var fmtLeft = (ts) => {
    const m = Math.floor((new Date(ts).getTime() - Date.now()) / 6e4);
    if (m <= 0) return "\u0627\u0646\u062A\u0647\u062A";
    if (m < 60) return `\u062A\u0646\u062A\u0647\u064A \u0628\u0639\u062F ${m} \u062F`;
    return `\u062A\u0646\u062A\u0647\u064A \u0628\u0639\u062F ${Math.floor(m / 60)} \u0633`;
  };
  var fmtSize = (n) => !n ? "" : n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(0) + " KB" : (n / 1048576).toFixed(1) + " MB";
  function addPasswordEyes(root = document) {
    root.querySelectorAll('input[type="password"]:not([data-pw-eye])').forEach((input) => {
      input.dataset.pwEye = "1";
      const wrap = document.createElement("span");
      wrap.className = "pw-wrap";
      input.parentNode.insertBefore(wrap, input);
      wrap.appendChild(input);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pw-eye";
      btn.textContent = "\u{1F441}\uFE0F";
      btn.setAttribute("aria-label", "\u0625\u0638\u0647\u0627\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631");
      btn.setAttribute("aria-pressed", "false");
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.textContent = show ? "\u{1F648}" : "\u{1F441}\uFE0F";
        btn.setAttribute("aria-label", show ? "\u0625\u062E\u0641\u0627\u0621 \u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631" : "\u0625\u0638\u0647\u0627\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631");
        btn.setAttribute("aria-pressed", String(show));
        input.focus({ preventScroll: true });
        const end = input.value.length;
        try {
          input.setSelectionRange(end, end);
        } catch (e2) {
        }
      });
      wrap.appendChild(btn);
    });
  }
  addPasswordEyes();
  new MutationObserver((muts) => {
    if (muts.some((m) => [...m.addedNodes].some((n) => {
      var _a4, _b;
      return n.nodeType === 1 && (((_a4 = n.matches) == null ? void 0 : _a4.call(n, 'input[type="password"]')) || ((_b = n.querySelector) == null ? void 0 : _b.call(n, 'input[type="password"]')));
    })))
      addPasswordEyes();
  }).observe(document.body, { childList: true, subtree: true });
  var sb = null;
  var me = null;
  var chats = [];
  var profilesCache = /* @__PURE__ */ new Map();
  var currentChat = null;
  var currentMessages = [];
  var pendingMessages = [];
  var reactionsMap = /* @__PURE__ */ new Map();
  var replyTo = null;
  var filter = "all";
  var showArchived = false;
  var searchQuery = "";
  var chatChannel = null;
  var typingTimer = null;
  var lowData = localStorage.getItem("hadrah-lowdata") === "1";
  var chatLists = [];
  var listItems = /* @__PURE__ */ new Map();
  var selectedChats = /* @__PURE__ */ new Set();
  var chatSelectMode = false;
  var selectedMsgs = /* @__PURE__ */ new Set();
  var msgSelectMode = false;
  var pollVotes = /* @__PURE__ */ new Map();
  var starredSet = /* @__PURE__ */ new Set();
  var blockedEither = false;
  var presenceTimer = null;
  var statusTimer = null;
  var settingsView = "main";
  var currentPane = "chats";
  var chatCloseTimer = null;
  function friendlyErr(e) {
    const m = String((e == null ? void 0 : e.message) || e || "");
    const code = String((e == null ? void 0 : e.code) || "");
    if (/row-level security/i.test(m)) return "\u0644\u0627 \u062A\u0645\u0644\u0643 \u0635\u0644\u0627\u062D\u064A\u0629 \u0644\u0647\u0630\u0627 \u0627\u0644\u0625\u062C\u0631\u0627\u0621 \u2014 \u062D\u062F\u0651\u062B \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0623\u0648 \u0633\u062C\u0651\u0644 \u062E\u0631\u0648\u062C\u0643 \u0648\u062F\u062E\u0648\u0644\u0643 \u062B\u0645 \u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B";
    if (/duplicate|unique/i.test(m)) return "\u0645\u0648\u062C\u0648\u062F \u0645\u0633\u0628\u0642\u0627\u064B";
    if (/foreign key/i.test(m)) return "\u0628\u064A\u0627\u0646\u0627\u062A \u0645\u0631\u062A\u0628\u0637\u0629 \u0645\u0641\u0642\u0648\u062F\u0629 \u2014 \u062D\u062F\u0651\u062B \u0627\u0644\u0635\u0641\u062D\u0629 \u0648\u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B";
    if (/fetch|network/i.test(m)) return "\u0645\u0634\u0643\u0644\u0629 \u0627\u062A\u0635\u0627\u0644 \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0625\u0646\u062A\u0631\u0646\u062A";
    if (code === "email_address_not_authorized" || /not authorized/i.test(m))
      return "\u062E\u062F\u0645\u0629 \u0627\u0644\u0628\u0631\u064A\u062F \u0641\u064A \u0647\u062F\u0631\u0647 \u0644\u0645 \u062A\u064F\u0641\u0639\u064E\u0651\u0644 \u0628\u0639\u062F \u0644\u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0625\u0644\u0649 \u0643\u0644 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645\u064A\u0646 \u2014 \u062C\u0631\u0651\u0628 \u0644\u0627\u062D\u0642\u0627\u064B \u0623\u0648 \u062A\u0648\u0627\u0635\u0644 \u0645\u0639 \u0625\u062F\u0627\u0631\u0629 \u0647\u062F\u0631\u0647";
    if (code === "over_email_send_rate_limit" || /rate limit/i.test(m))
      return "\u0648\u0635\u0644\u0646\u0627 \u062D\u062F \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0645\u0624\u0642\u062A\u0627\u064B \u2014 \u0627\u0646\u062A\u0638\u0631 \u0633\u0627\u0639\u0629 \u0648\u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B";
    if (code === "otp_expired" || /expired/i.test(m))
      return "\u0627\u0646\u062A\u0647\u062A \u0635\u0644\u0627\u062D\u064A\u0629 \u0627\u0644\u0643\u0648\u062F \u2014 \u0627\u0637\u0644\u0628 \u0643\u0648\u062F\u0627\u064B \u062C\u062F\u064A\u062F\u0627\u064B";
    if (/invalid.*(otp|token|code)|token.*invalid/i.test(m))
      return "\u0627\u0644\u0643\u0648\u062F \u063A\u064A\u0631 \u0635\u062D\u064A\u062D \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646\u0647 \u0648\u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B";
    if (/already.*(registered|exists)|email.*exists/i.test(m))
      return "\u0647\u0630\u0627 \u0627\u0644\u0628\u0631\u064A\u062F \u0645\u0631\u062A\u0628\u0637 \u0628\u062D\u0633\u0627\u0628 \u0622\u062E\u0631 \u0641\u064A \u0647\u062F\u0631\u0647";
    if (/invalid.*email|email.*invalid/i.test(m)) return "\u0635\u064A\u063A\u0629 \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629";
    if (/password.*(short|weak|least)/i.test(m)) return "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0642\u0635\u064A\u0631\u0629 \u2014 \u0666 \u0623\u062D\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644";
    return m;
  }
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.add("hidden"), 2600);
  }
  function canSeePhoto(p) {
    var _a4;
    if (!(p == null ? void 0 : p.avatar_url)) return false;
    if (!me || p.id === me.id) return true;
    const v = ((_a4 = p.privacy) == null ? void 0 : _a4.photo) || "everyone";
    if (v === "nobody") return false;
    if (v === "contacts") {
      return chats.some((e) => {
        var _a5;
        return e.chat.type === "dm" && ((_a5 = e.partner) == null ? void 0 : _a5.id) === p.id;
      });
    }
    return true;
  }
  function avatarHtml(p, cls = "") {
    if (canSeePhoto(p) && !(lowData && p.id !== (me == null ? void 0 : me.id))) return `<span class="avatar ${cls}"><img src="${esc(p.avatar_url)}" alt=""></span>`;
    const name = (p == null ? void 0 : p.display_name) || (p == null ? void 0 : p.name) || "\u0647\u062F\u0631\u0647";
    return `<span class="avatar ${cls}" style="background:${avColor((p == null ? void 0 : p.id) || name)}">${esc(initials(name))}</span>`;
  }
  var offlineSyncFailed = false;
  var offlineSyncing = false;
  var isOfflineNow = () => !navigator.onLine || offlineSyncFailed;
  function renderOfflineBanner() {
    var _a4;
    (_a4 = document.querySelector("#offline-banner")) == null ? void 0 : _a4.remove();
  }
  async function cacheOfflineSnapshot(kind, data) {
    if (!me || !window.indexedDB) return;
    try {
      await idbPut(
        "offline",
        me.id + ":" + kind,
        { at: (/* @__PURE__ */ new Date()).toISOString(), data }
      );
      for (const profile of profilesCache.values())
        if (profile == null ? void 0 : profile.id) await idbPut("profiles", profile.id, profile);
    } catch (e) {
    }
  }
  async function restoreOfflineSnapshot(kind) {
    var _a4;
    if (!me || !window.indexedDB) return null;
    try {
      const snap = await idbGet("offline", me.id + ":" + kind);
      return (_a4 = snap == null ? void 0 : snap.data) != null ? _a4 : null;
    } catch (e) {
      return null;
    }
  }
  var MEDIA_CACHE = "hadrah-media-v1";
  var MEDIA_CACHE_MAX_BYTES = 24 * 1024 * 1024;
  var mediaCacheQueue = /* @__PURE__ */ new Set();
  var mediaCacheRunning = false;
  async function cacheMediaUrls(urls, limit = 36) {
    var _a4;
    if (!window.caches || !navigator.onLine) return;
    [...new Set((urls || []).filter((u) => typeof u === "string" && /^https:\/\//.test(u)))].slice(0, limit).forEach((u) => mediaCacheQueue.add(u.split("#")[0]));
    if (mediaCacheRunning) return;
    mediaCacheRunning = true;
    try {
      const cache = await caches.open(MEDIA_CACHE);
      while (mediaCacheQueue.size && navigator.onLine) {
        const url = mediaCacheQueue.values().next().value;
        mediaCacheQueue.delete(url);
        try {
          if (await cache.match(url)) continue;
          const res = await fetch(url, { credentials: "omit" });
          if (!res.ok) continue;
          const len = Number(res.headers.get("content-length") || 0);
          if (len > MEDIA_CACHE_MAX_BYTES) {
            try {
              await ((_a4 = res.body) == null ? void 0 : _a4.cancel());
            } catch (e) {
            }
            continue;
          }
          const blob = await res.blob();
          if (!blob.size || blob.size > MEDIA_CACHE_MAX_BYTES) continue;
          await cache.put(url, new Response(blob, {
            headers: { "Content-Type": blob.type || res.headers.get("content-type") || "application/octet-stream" }
          }));
        } catch (e) {
        }
      }
      const keys = await cache.keys();
      for (const req of keys.slice(0, Math.max(0, keys.length - 160)))
        await cache.delete(req);
    } catch (e) {
    } finally {
      mediaCacheRunning = false;
    }
  }
  async function cachedMediaUrl(url) {
    if (!url || !window.caches) return null;
    try {
      const cache = await caches.open(MEDIA_CACHE);
      const res = await cache.match(String(url).split("#")[0]);
      if (!res) return null;
      return URL.createObjectURL(await res.blob());
    } catch (e) {
      return null;
    }
  }
  async function hydrateCachedMedia(root = document) {
    if (navigator.onLine || !window.caches || !(root == null ? void 0 : root.querySelectorAll)) return;
    const els = root.querySelectorAll(
      "img[src^='http'],video[src^='http'],audio[src^='http'],video[poster^='http']"
    );
    await Promise.all([...els].slice(0, 80).map(async (el) => {
      for (const attr of ["src", "poster"]) {
        const url = el.getAttribute(attr);
        if (!url || !/^https:\/\//.test(url) || el.dataset["cached" + attr]) continue;
        const blobUrl = await cachedMediaUrl(url);
        if (blobUrl && el.isConnected) {
          el.dataset["cached" + attr] = "1";
          el.setAttribute(attr, blobUrl);
          if (el.tagName === "VIDEO") {
            try {
              el.load();
            } catch (e) {
            }
          }
        }
      }
    }));
  }
  var _hydrateTimer = null;
  function scheduleHydrateCachedMedia() {
    if (navigator.onLine) return;
    clearTimeout(_hydrateTimer);
    _hydrateTimer = setTimeout(() => hydrateCachedMedia(document), 60);
  }
  async function syncAfterReconnect() {
    if (!me || offlineSyncing || !navigator.onLine) return;
    offlineSyncing = true;
    offlineSyncFailed = false;
    try {
      await loadMyProfile().catch(() => null);
      await Promise.allSettled([
        loadChats(),
        loadNotes(),
        loadStatuses(),
        loadChannels(),
        loadChatLists()
      ]);
      if (currentChat) await loadMessages().catch(() => {
      });
      renderOfflineBanner();
      window.dispatchEvent(new Event("hadrah:online"));
      if (!offlineSyncFailed) toast("\u0639\u0627\u062F \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u2014 \u062A\u0645\u062A \u0645\u0632\u0627\u0645\u0646\u0629 \u0647\u062F\u0631\u0647 \u2705");
    } finally {
      offlineSyncing = false;
    }
  }
  window.addEventListener("offline", () => {
    offlineSyncFailed = true;
    renderOfflineBanner();
    scheduleHydrateCachedMedia();
  });
  window.addEventListener("online", () => {
    offlineSyncFailed = false;
    renderOfflineBanner();
    syncAfterReconnect();
  });
  new MutationObserver(scheduleHydrateCachedMedia).observe(document.body, { childList: true, subtree: true });
  var APP_VERSION = "1.2.39";
  var APP_VERSION_CODE = 45;
  var updateForce = false;
  async function checkForUpdate() {
    try {
      const url = SUPABASE_URL + "/storage/v1/object/public/app/version.json?t=" + Date.now();
      const r = await fetch(url, { cache: "no-store" });
      if (!r.ok) return;
      const v = await r.json();
      const latest = Number(v.latest_version_code || 0);
      if (!latest || latest <= APP_VERSION_CODE) {
        updateForce = false;
        try {
          localStorage.removeItem("hadrah-update-snooze");
        } catch (e) {
        }
        if (document.querySelector("#upd-now")) closeModal();
        return;
      }
      if (document.querySelector("#upd-now")) return;
      const force = v.force_update === true || APP_VERSION_CODE < Number(v.min_supported_version_code || 0);
      if (!force) {
        const snooze = Number(localStorage.getItem("hadrah-update-snooze") || 0);
        if (Date.now() < snooze) return;
      }
      updateForce = force;
      const dl = v.download_url || SUPABASE_URL + "/storage/v1/object/public/app/hadrah.apk";
      const msg = v.message_ar || "\u064A\u062A\u0648\u0641\u0631 \u062A\u062D\u062F\u064A\u062B \u062C\u062F\u064A\u062F \u0644\u0647\u062F\u0631\u0647 \u2014 \u0636\u0631\u0648\u0631\u064A \u0627\u0644\u062A\u062D\u062F\u064A\u062B \u0644\u0644\u0627\u0633\u062A\u0645\u0631\u0627\u0631 \u0628\u0623\u0641\u0636\u0644 \u062A\u062C\u0631\u0628\u0629.";
      openModal(`
      <h3 style="margin:0 0 8px">\u{1F4F2} \u062A\u062D\u062F\u064A\u062B \u062C\u062F\u064A\u062F ${esc(v.latest_version || "")}</h3>
      <p style="color:var(--muted);line-height:1.9">${esc(msg)}</p>
      <p style="color:var(--muted);font-size:.85em">\u0646\u0633\u062E\u062A\u0643 \u0627\u0644\u062D\u0627\u0644\u064A\u0629 ${APP_VERSION} \u2014 \u0627\u0644\u062A\u062D\u062F\u064A\u062B \u064A\u062B\u0628\u0651\u062A \u0641\u0648\u0642\u0647\u0627 \u0648\u0644\u0627 \u064A\u0645\u0633\u062D \u062D\u0633\u0627\u0628\u0643 \u0648\u0644\u0627 \u0645\u062D\u0627\u062F\u062B\u0627\u062A\u0643.</p>
      <div class="modal-actions">
        ${force ? "" : '<button class="btn" id="upd-later">\u0644\u0627\u062D\u0642\u0627\u064B</button>'}
        <button class="btn primary" id="upd-now">\u062D\u0645\u0651\u0644 \u0627\u0644\u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0622\u0646</button>
      </div>`);
      $("#upd-now").onclick = () => {
        location.href = dl;
      };
      const later = $("#upd-later");
      if (later) later.onclick = () => {
        try {
          localStorage.setItem("hadrah-update-snooze", String(Date.now() + 24 * 3600 * 1e3));
        } catch (e) {
        }
        closeModal();
      };
    } catch (e) {
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) checkForUpdate();
  });
  window.addEventListener("pageshow", () => checkForUpdate());
  function openModal(html) {
    $("#modal-card").innerHTML = html;
    $("#modal").classList.remove("hidden");
  }
  function closeModal() {
    $("#modal").classList.add("hidden");
    $("#modal").classList.remove("fs");
    $("#modal-card").innerHTML = "";
  }
  $("#modal").addEventListener("click", (e) => {
    if (e.target.id === "modal" && !updateForce) closeModal();
  });
  function closeChatView() {
    var _a4;
    const vc = $("#view-chat");
    vc.classList.remove("open");
    clearTimeout(chatCloseTimer);
    chatCloseTimer = setTimeout(() => vc.classList.add("hidden"), reducedMotion() ? 0 : 280);
    $("#view-main").classList.remove("hidden");
    if (chatChannel && sb) {
      sb.removeChannel(chatChannel);
      chatChannel = null;
    }
    currentChat = null;
    try {
      (_a4 = window.HadrahPush) == null ? void 0 : _a4.setForegroundChat("");
    } catch (e) {
    }
    if (sb) loadChats();
  }
  function handleBack() {
    if (appLocked) return false;
    const callEnd = document.querySelector(".cl-overlay:not(.cl-hidden) [data-act='end'], .cl-overlay:not(.cl-hidden) [data-act='decline']");
    if (callEnd) {
      callEnd.click();
      return true;
    }
    if (document.querySelector("#photo-viewer")) {
      closePhotoViewer();
      return true;
    }
    if (document.querySelector("#video-player")) {
      closeVideoPlayer();
      return true;
    }
    if (document.querySelector("#media-preview")) {
      closeMediaPreview();
      return true;
    }
    if (typeof recState !== "undefined" && recState) {
      cancelRecording();
      return true;
    }
    if (!$("#modal").classList.contains("hidden")) {
      if (updateForce) return true;
      clearTimeout(statusTimer);
      closeModal();
      return true;
    }
    if (!$("#search-overlay").classList.contains("hidden")) {
      closeSearchOverlay();
      return true;
    }
    if (msgSelectMode) {
      exitMsgSelect();
      return true;
    }
    if (!$("#view-chat").classList.contains("hidden")) {
      closeChatView();
      return true;
    }
    if (!$("#view-assistant").classList.contains("hidden")) {
      closeAssistant();
      return true;
    }
    if (chatSelectMode) {
      exitChatSelect();
      return true;
    }
    if (!$("#view-main").classList.contains("hidden")) {
      if (currentPane === "settings" && settingsView !== "main") {
        settingsView = settingsView === "profile-edit" ? "profile" : "main";
        renderSettings();
        return true;
      }
      if (currentPane !== "chats") {
        switchPane("chats");
        return true;
      }
      return false;
    }
    if (!$("#view-auth").classList.contains("hidden") && (!$("#forgot-box").classList.contains("hidden") || !$("#recovery-box").classList.contains("hidden"))) {
      showAuthPanel("login");
      return true;
    }
    return false;
  }
  window.__hadrahBack = handleBack;
  try {
    history.pushState({ hadrah: true }, "");
  } catch (e) {
  }
  window.addEventListener("popstate", () => {
    if (handleBack()) {
      try {
        history.pushState({ hadrah: true }, "");
      } catch (e) {
      }
    }
  });
  var ACCENT_PRESETS = [
    ["emerald", "\u0632\u0645\u0631\u062F\u064A", "#12c48b"],
    ["blue", "\u0623\u0632\u0631\u0642", "#2f7fc4"],
    ["violet", "\u0628\u0646\u0641\u0633\u062C\u064A", "#7b5cff"],
    ["pink", "\u0648\u0631\u062F\u064A", "#e0457b"],
    ["orange", "\u0628\u0631\u062A\u0642\u0627\u0644\u064A", "#e07b2a"],
    ["gold", "\u0630\u0647\u0628\u064A", "#d9a521"],
    ["red", "\u0623\u062D\u0645\u0631", "#d64541"],
    ["teal", "\u0633\u0645\u0627\u0648\u064A", "#17a2b8"]
  ];
  var hexRgb = (hex) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ""));
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  };
  var rgbHex = (r, g, b) => "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  var mixHex = (hex, other, f) => {
    const a = hexRgb(hex), b = hexRgb(other);
    if (!a || !b) return hex;
    return rgbHex(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f);
  };
  function accentHexOf(value) {
    const preset = ACCENT_PRESETS.find(([id]) => id === value);
    if (preset) return preset[2];
    return hexRgb(value) ? value.toLowerCase() : ACCENT_PRESETS[0][2];
  }
  function applyAccent(value) {
    const hex = accentHexOf(value || localStorage.getItem("hadrah-accent") || "emerald");
    const dark = document.documentElement.dataset.theme !== "light";
    const rgb = hexRgb(hex);
    const lum = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
    const root = document.documentElement.style;
    root.setProperty("--accent", hex);
    root.setProperty("--accent-deep", mixHex(hex, "#000000", 0.28));
    root.setProperty("--on-accent", lum > 0.55 ? "#14181d" : "#ffffff");
    root.setProperty("--bubble-out", dark ? mixHex(hex, "#10151a", 0.62) : mixHex(hex, "#ffffff", 0.78));
  }
  async function setAccent(value) {
    localStorage.setItem("hadrah-accent", value);
    applyAccent(value);
    if (me) await saveProfileJson("settings", { accent: value });
  }
  function applyTheme() {
    const t = localStorage.getItem("hadrah-theme") || "dark";
    document.documentElement.dataset.theme = t;
    $("#btn-theme").textContent = t === "dark" ? "\u2600\uFE0F" : "\u{1F319}";
    applyAccent();
  }
  $("#btn-theme").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("hadrah-theme", next);
    applyTheme();
  });
  applyTheme();
  var isSyntheticEmail = (em) => !em || /@hadrah\.app$/i.test(em);
  var looksLikeEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  var authRedirectTo = () => location.hostname === "appassets.androidplatform.net" ? "hadrah://auth-callback" : location.origin + location.pathname;
  var authMode = "login";
  $("#auth-toggle").addEventListener("click", () => {
    authMode = authMode === "login" ? "signup" : "login";
    $("#auth-name-wrap").classList.toggle("hidden", authMode === "login");
    $("#auth-email-wrap").classList.toggle("hidden", authMode === "login");
    $("#auth-submit").textContent = authMode === "login" ? "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644" : "\u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u062D\u0633\u0627\u0628";
    $("#auth-toggle").textContent = authMode === "login" ? "\u0644\u064A\u0633 \u0639\u0646\u062F\u0643 \u062D\u0633\u0627\u0628\u061F \u0623\u0646\u0634\u0626 \u062D\u0633\u0627\u0628\u0627\u064B" : "\u0639\u0646\u062F\u0643 \u062D\u0633\u0627\u0628\u061F \u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644";
    $("#auth-forgot").classList.toggle("hidden", authMode !== "login");
    $("#auth-error").textContent = "";
  });
  $("#auth-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!sb) return;
    const ident = $("#auth-username").value.trim().toLowerCase();
    const password = $("#auth-password").value;
    $("#auth-submit").disabled = true;
    $("#auth-error").textContent = "";
    try {
      if (authMode === "signup") {
        if (looksLikeEmail(ident) || !/^[a-z0-9_]{3,24}$/.test(ident))
          throw new Error("\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645: \u0663-\u0662\u0664 \u062D\u0631\u0641\u0627\u064B \u0625\u0646\u062C\u0644\u064A\u0632\u064A\u0627\u064B \u0623\u0648 \u0631\u0642\u0645\u0627\u064B \u0623\u0648 _");
        const linkEmail = $("#auth-email").value.trim().toLowerCase();
        if (linkEmail && (!looksLikeEmail(linkEmail) || /@hadrah\.app$/i.test(linkEmail)))
          throw new Error("\u0627\u0643\u062A\u0628 \u0628\u0631\u064A\u062F\u0627\u064B \u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A\u0627\u064B \u062D\u0642\u064A\u0642\u064A\u0627\u064B \u0635\u062D\u064A\u062D\u0627\u064B \u0645\u062B\u0644 you@gmail.com\u060C \u0623\u0648 \u0627\u062A\u0631\u0643\u0647 \u0641\u0627\u0631\u063A\u0627\u064B");
        if (!linkEmail && !confirm(
          "\u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u062D\u0633\u0627\u0628 \u062F\u0648\u0646 \u0628\u0631\u064A\u062F \u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A\u061F\n\n\u062F\u0648\u0646 \u0628\u0631\u064A\u062F \u0645\u0631\u062A\u0628\u0637 \u0644\u0646 \u062A\u0633\u062A\u0637\u064A\u0639 \u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0625\u0646 \u0646\u0633\u064A\u062A\u0647\u0627\u060C \u0648\u0642\u062F \u064A\u0636\u064A\u0639 \u062D\u0633\u0627\u0628\u0643. \u064A\u0645\u0643\u0646\u0643 \u0631\u0628\u0637 \u0628\u0631\u064A\u062F\u0643 \u0644\u0627\u062D\u0642\u0627\u064B \u0645\u0646 \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u2190 \u0627\u0644\u062D\u0633\u0627\u0628."
        ))
          return;
        const email = `${ident}@hadrah.app`;
        const { data, error } = await sb.auth.signUp({ email, password });
        if (error) throw new Error(friendlyErr(error));
        if (!data.session) {
          throw new Error("\u062A\u0645 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u062D\u0633\u0627\u0628 \u0644\u0643\u0646 \u062A\u0623\u0643\u064A\u062F \u0627\u0644\u0628\u0631\u064A\u062F \u0645\u0641\u0639\u0651\u0644 \u0641\u064A Supabase. \u0639\u0637\u0651\u0644\u0647 \u0645\u0646 Authentication \u062B\u0645 \u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 (\u0627\u0646\u0638\u0631 README).");
        }
        const display = $("#auth-name").value.trim() || ident;
        const { error: pErr } = await sb.from("profiles").insert({ id: data.user.id, username: ident, display_name: display });
        if (pErr) throw new Error("\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0645\u062D\u062C\u0648\u0632 \u0623\u0648 \u062D\u062F\u062B \u062E\u0637\u0623: " + friendlyErr(pErr));
        if (linkEmail) {
          const { error: lErr } = await sb.auth.updateUser(
            { email: linkEmail },
            { emailRedirectTo: authRedirectTo() }
          );
          toast(lErr ? "\u0623\u064F\u0646\u0634\u0626 \u062D\u0633\u0627\u0628\u0643\u060C \u0644\u0643\u0646 \u062A\u0639\u0630\u0631 \u0625\u0631\u0633\u0627\u0644 \u0643\u0648\u062F \u0631\u0628\u0637 \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0622\u0646: " + friendlyErr(lErr) + " \u2014 \u0623\u0643\u0645\u0644 \u0627\u0644\u0631\u0628\u0637 \u0645\u0646 \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u2190 \u0627\u0644\u062D\u0633\u0627\u0628" : "\u0623\u064F\u0646\u0634\u0626 \u062D\u0633\u0627\u0628\u0643 \u0648\u0623\u0631\u0633\u0644\u0646\u0627 \u0643\u0648\u062F \u062A\u0623\u0643\u064A\u062F \u0625\u0644\u0649 \u0628\u0631\u064A\u062F\u0643 \u2014 \u0623\u0643\u0645\u0644 \u0627\u0644\u0631\u0628\u0637 \u0645\u0646 \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u2190 \u0627\u0644\u062D\u0633\u0627\u0628");
        }
      } else {
        const candidates = looksLikeEmail(ident) ? [ident] : [...new Set([
          localStorage.getItem("hadrah-login-email-" + ident),
          `${ident}@hadrah.app`
        ].filter(Boolean))];
        let ok = false;
        for (const email of candidates) {
          const { error } = await sb.auth.signInWithPassword({ email, password });
          if (!error) {
            ok = true;
            break;
          }
        }
        if (!ok) throw new Error("\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645/\u0627\u0644\u0628\u0631\u064A\u062F \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629. \u0625\u0646 \u0631\u0628\u0637\u062A \u0628\u0631\u064A\u062F\u0627\u064B \u0645\u0646 \u0642\u0628\u0644 \u062C\u0631\u0651\u0628 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u0647.");
      }
      await enterApp();
    } catch (err) {
      $("#auth-error").textContent = err.message || String(err);
    } finally {
      $("#auth-submit").disabled = false;
    }
  });
  var authProviders = null;
  async function loadAuthProviders() {
    if (authProviders) return authProviders;
    try {
      const r = await fetch(
        SUPABASE_URL + "/auth/v1/settings",
        { headers: { apikey: SUPABASE_ANON_KEY } }
      );
      const d = await r.json();
      authProviders = d.external || {};
    } catch (e) {
      authProviders = {};
    }
    return authProviders;
  }
  async function refreshSocialButtons() {
    const ext = await loadAuthProviders();
    const fb = $("#login-facebook"), tw = $("#login-twitter"), note = $("#social-note");
    if (!fb || !tw) return;
    const anyOn = ext.facebook || ext.twitter;
    fb.textContent = ext.facebook ? "\u0641\u064A\u0633\u0628\u0648\u0643" : "\u0641\u064A\u0633\u0628\u0648\u0643 \u2014 \u0642\u0631\u064A\u0628\u0627\u064B";
    tw.textContent = ext.twitter ? "X (\u062A\u0648\u064A\u062A\u0631)" : "X (\u062A\u0648\u064A\u062A\u0631) \u2014 \u0642\u0631\u064A\u0628\u0627\u064B";
    fb.disabled = !ext.facebook;
    tw.disabled = !ext.twitter;
    fb.style.opacity = ext.facebook ? "" : ".55";
    tw.style.opacity = ext.twitter ? "" : ".55";
    if (note) note.textContent = anyOn ? "" : "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u0641\u064A\u0633\u0628\u0648\u0643 \u0648X \u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u062A\u0641\u0639\u064A\u0644 \u0635\u0627\u062D\u0628 \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u2014 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0623\u0648 \u0627\u0644\u0628\u0631\u064A\u062F \u064A\u0639\u0645\u0644 \u0627\u0644\u0622\u0646.";
  }
  async function socialLogin(provider) {
    if (!sb) return;
    const ext = await loadAuthProviders();
    if (!ext[provider]) {
      toast("\u0647\u0630\u0627 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u062A\u0641\u0639\u064A\u0644 \u0635\u0627\u062D\u0628 \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0641\u064A Supabase \u2014 \u0644\u0645 \u064A\u064F\u0641\u0639\u0651\u0644 \u0628\u0639\u062F");
      return;
    }
    const { error } = await sb.auth.signInWithOAuth({
      provider,
      options: { redirectTo: authRedirectTo() }
    });
    if (error) $("#auth-error").textContent = friendlyErr(error);
  }
  var _a;
  (_a = $("#login-facebook")) == null ? void 0 : _a.addEventListener("click", () => socialLogin("facebook"));
  var _a2;
  (_a2 = $("#login-twitter")) == null ? void 0 : _a2.addEventListener("click", () => socialLogin("twitter"));
  refreshSocialButtons();
  async function syncAccountEmail() {
    try {
      const { data: { user } } = await sb.auth.getUser();
      if (!user || !me) return null;
      const linked = isSyntheticEmail(user.email) ? null : user.email;
      const pending = user.new_email || null;
      if (linked) localStorage.setItem("hadrah-login-email-" + me.username, linked);
      await sb.from("account_emails").upsert({
        user_id: me.id,
        email: linked,
        pending_email: pending,
        linked_at: linked ? (/* @__PURE__ */ new Date()).toISOString() : null,
        updated_at: (/* @__PURE__ */ new Date()).toISOString()
      });
      return { linked, pending };
    } catch (e) {
      return null;
    }
  }
  var forgotEmail = "";
  function showAuthPanel(which) {
    $("#auth-form").classList.toggle("hidden", which !== "login");
    $("#auth-toggle").classList.toggle("hidden", which !== "login");
    $("#auth-forgot").classList.toggle("hidden", which !== "login");
    $("#forgot-box").classList.toggle("hidden", which !== "forgot");
    $("#recovery-box").classList.toggle("hidden", which !== "recovery");
  }
  $("#auth-forgot").addEventListener("click", () => {
    $("#forgot-id").value = $("#auth-username").value.trim();
    $("#forgot-error").textContent = "";
    showAuthPanel("forgot");
  });
  $("#forgot-back").addEventListener("click", () => showAuthPanel("login"));
  $("#forgot-send").addEventListener("click", async () => {
    if (!sb) return;
    const ident = $("#forgot-id").value.trim().toLowerCase();
    const errEl = $("#forgot-error");
    errEl.textContent = "";
    if (!ident) {
      errEl.textContent = "\u0627\u0643\u062A\u0628 \u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0623\u0648 \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0645\u0631\u062A\u0628\u0637";
      return;
    }
    $("#forgot-send").disabled = true;
    try {
      let email = ident;
      if (!looksLikeEmail(ident)) {
        const remembered = localStorage.getItem("hadrah-login-email-" + ident);
        if (remembered) {
          email = remembered;
        } else {
          const { data: hint } = await sb.rpc("masked_email_hint", { p_username: ident });
          if (hint) {
            $("#forgot-hint").textContent = `\u0628\u0631\u064A\u062F\u0643 \u0627\u0644\u0645\u0631\u062A\u0628\u0637 \u064A\u0634\u0628\u0647 ${hint} \u2014 \u0627\u0643\u062A\u0628\u0647 \u0643\u0627\u0645\u0644\u0627\u064B \u0647\u0646\u0627 \u0648\u0633\u0646\u0631\u0633\u0644 \u0625\u0644\u064A\u0647 \u0643\u0648\u062F \u0627\u0644\u062A\u062D\u0642\u0642.`;
            $("#forgot-id").value = "";
            $("#forgot-id").placeholder = "you@gmail.com";
            $("#forgot-id").focus();
            return;
          }
          errEl.textContent = "\u0644\u0627 \u064A\u0648\u062C\u062F \u0628\u0631\u064A\u062F \u0645\u0631\u062A\u0628\u0637 \u0628\u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628 \u0628\u0639\u062F\u060C \u0641\u0644\u0627 \u064A\u0645\u0643\u0646 \u0627\u0644\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0628\u0627\u0644\u0628\u0631\u064A\u062F. \u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0625\u0646 \u062A\u0630\u0643\u0651\u0631\u062A \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0648\u0627\u0631\u0628\u0637 \u0628\u0631\u064A\u062F\u0643 \u0645\u0646 \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u2190 \u0627\u0644\u062D\u0633\u0627\u0628.";
          return;
        }
      }
      const { error } = await sb.auth.resetPasswordForEmail(email, {
        redirectTo: authRedirectTo()
      });
      if (error) throw error;
      forgotEmail = email;
      $("#forgot-code-wrap").classList.remove("hidden");
      $("#forgot-hint").textContent = "\u0625\u0646 \u0643\u0627\u0646 \u0647\u0630\u0627 \u0627\u0644\u0628\u0631\u064A\u062F \u0645\u0631\u062A\u0628\u0637\u0627\u064B \u0628\u062D\u0633\u0627\u0628 \u0641\u064A \u0647\u062F\u0631\u0647\u060C \u0641\u0642\u062F \u0623\u0631\u0633\u0644\u0646\u0627 \u0625\u0644\u064A\u0647 \u0643\u0648\u062F \u062A\u062D\u0642\u0642. \u0623\u062F\u062E\u0644\u0647 \u0647\u0646\u0627 \u0645\u0639 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062C\u062F\u064A\u062F\u0629.";
      $("#forgot-code").focus();
    } catch (err) {
      errEl.textContent = friendlyErr(err);
    } finally {
      $("#forgot-send").disabled = false;
    }
  });
  $("#forgot-verify").addEventListener("click", async () => {
    if (!sb || !forgotEmail) return;
    const code = $("#forgot-code").value.trim();
    const pw = $("#forgot-newpass").value;
    const errEl = $("#forgot-error");
    errEl.textContent = "";
    if (!/^\d{6,8}$/.test(code)) {
      errEl.textContent = "\u0623\u062F\u062E\u0644 \u0643\u0648\u062F \u0627\u0644\u062A\u062D\u0642\u0642 \u0627\u0644\u0645\u0643\u0648\u0651\u0646 \u0645\u0646 \u0666 \u0623\u0631\u0642\u0627\u0645";
      return;
    }
    if (pw.length < 6) {
      errEl.textContent = "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062C\u062F\u064A\u062F\u0629 \u0666 \u0623\u062D\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644";
      return;
    }
    $("#forgot-verify").disabled = true;
    try {
      const { error } = await sb.auth.verifyOtp({
        email: forgotEmail,
        token: code,
        type: "recovery"
      });
      if (error) throw error;
      const { error: upErr } = await sb.auth.updateUser({ password: pw });
      if (upErr) throw upErr;
      toast("\u0639\u064F\u064A\u0651\u0646\u062A \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062C\u062F\u064A\u062F\u0629 \u2014 \u0623\u0647\u0644\u0627\u064B \u0628\u0639\u0648\u062F\u062A\u0643");
      await enterApp();
    } catch (err) {
      errEl.textContent = friendlyErr(err);
    } finally {
      $("#forgot-verify").disabled = false;
    }
  });
  function persistNativeSession(session) {
    var _a4;
    try {
      if (session == null ? void 0 : session.refresh_token) (_a4 = window.HadrahSession) == null ? void 0 : _a4.save(session.refresh_token);
    } catch (e) {
    }
  }
  function clearNativeSession() {
    var _a4;
    try {
      (_a4 = window.HadrahSession) == null ? void 0 : _a4.clear();
    } catch (e) {
    }
  }
  async function restoreNativeSession() {
    var _a4;
    try {
      const rt = (_a4 = window.HadrahSession) == null ? void 0 : _a4.load();
      if (!rt) return null;
      const { data, error } = await sb.auth.refreshSession({ refresh_token: rt });
      if (error || !(data == null ? void 0 : data.session)) return null;
      persistNativeSession(data.session);
      return data.session;
    } catch (e) {
      return null;
    }
  }
  var recovering = false;
  function watchRecovery() {
    sb.auth.onAuthStateChange((event, session) => {
      if (session) persistNativeSession(session);
      if (event === "SIGNED_OUT") clearNativeSession();
      if (event === "PASSWORD_RECOVERY") {
        recovering = true;
        $("#view-main").classList.add("hidden");
        $("#view-auth").classList.remove("hidden");
        showAuthPanel("recovery");
      }
    });
  }
  $("#recovery-save").addEventListener("click", async () => {
    const pw = $("#recovery-pass").value;
    if (pw.length < 6) {
      $("#recovery-error").textContent = "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0666 \u0623\u062D\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644";
      return;
    }
    $("#recovery-save").disabled = true;
    try {
      const { error } = await sb.auth.updateUser({ password: pw });
      if (error) throw error;
      recovering = false;
      toast("\u0639\u064F\u064A\u0651\u0646\u062A \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062C\u062F\u064A\u062F\u0629");
      await enterApp();
    } catch (err) {
      $("#recovery-error").textContent = friendlyErr(err);
    } finally {
      $("#recovery-save").disabled = false;
    }
  });
  function cachedMyProfile() {
    try {
      const cached = JSON.parse(localStorage.getItem("hadrah-me-cache") || "null");
      return (cached == null ? void 0 : cached.id) ? cached : null;
    } catch (e) {
      return null;
    }
  }
  async function loadMyProfile() {
    try {
      const { data: { user }, error: userErr } = await sb.auth.getUser();
      if (!user) {
        const cached = cachedMyProfile();
        if (cached && (isOfflineNow() || userErr)) {
          me = cached;
          profilesCache.set(me.id, me);
          return me;
        }
        return null;
      }
      let { data, error } = await sb.from("profiles").select("*").eq("id", user.id).single();
      if (!data && error && isOfflineNow()) {
        const cached = cachedMyProfile();
        if ((cached == null ? void 0 : cached.id) === user.id) {
          me = cached;
          profilesCache.set(me.id, me);
          return me;
        }
      }
      if (!data) {
        const meta = user.user_metadata || {};
        let base = String(meta.user_name || meta.preferred_username || (user.email || "user").split("@")[0]).toLowerCase().replace(/[^a-z0-9_]/g, "_").slice(0, 20);
        if (base.length < 3) base = "user_" + base;
        const display = meta.full_name || meta.name || base;
        for (let i = 0; i < 5 && !data; i++) {
          const username = i === 0 ? base : base + "_" + Math.random().toString(36).slice(2, 6);
          const ins = await sb.from("profiles").insert({ id: user.id, username, display_name: display }).select().single();
          data = ins.data;
        }
      }
      me = data;
      if (me) {
        profilesCache.set(me.id, me);
        try {
          localStorage.setItem("hadrah-me-cache", JSON.stringify(me));
        } catch (e) {
        }
      }
      return me;
    } catch (e) {
      const cached = cachedMyProfile();
      if (cached) {
        me = cached;
        profilesCache.set(me.id, me);
        return me;
      }
      return null;
    }
  }
  var appEntered = false;
  async function enterApp() {
    var _a4, _b;
    const cached = cachedMyProfile();
    if (cached && document.documentElement.classList.contains("has-session")) {
      me = cached;
      profilesCache.set(me.id, me);
      $("#view-auth").classList.add("hidden");
      $("#view-main").classList.remove("hidden");
      applyUserSettings();
      renderSettings();
      renderOfflineBanner();
      await Promise.allSettled([
        restoreCachedChats(),
        restoreCachedNotes(),
        restoreCachedStatuses(),
        restoreCachedChannels(),
        restoreCachedChatLists()
      ]);
      scheduleHydrateCachedMedia();
    }
    const profile = await loadMyProfile().catch(() => null);
    if (!profile) {
      let session = null;
      try {
        session = (await sb.auth.getSession()).data.session;
      } catch (e) {
      }
      if (!session && navigator.onLine) session = await restoreNativeSession();
      if (session && await loadMyProfile().catch(() => null)) {
      } else if (cached && isOfflineNow()) {
        me = cached;
        profilesCache.set(me.id, me);
      } else {
        if (!session && navigator.onLine) {
          document.documentElement.classList.remove("has-session");
          try {
            localStorage.removeItem("hadrah-me-cache");
          } catch (e) {
          }
          $("#view-main").classList.add("hidden");
          $("#view-auth").classList.remove("hidden");
          renderOfflineBanner();
        }
        return;
      }
    }
    syncAccountEmail();
    $("#view-auth").classList.add("hidden");
    $("#view-main").classList.remove("hidden");
    try {
      (_b = (_a4 = window.HadrahMedia) == null ? void 0 : _a4.ensureFolders) == null ? void 0 : _b.call(_a4);
    } catch (e) {
    }
    applyUserSettings();
    try {
      await ensureE2eeKey();
    } catch (e) {
    }
    await Promise.allSettled([
      restoreCachedChats(),
      restoreCachedNotes(),
      restoreCachedStatuses(),
      restoreCachedChannels(),
      restoreCachedChatLists()
    ]);
    renderSettings();
    renderOfflineBanner();
    scheduleHydrateCachedMedia();
    if (!appEntered) {
      appEntered = true;
      subscribeGlobal();
      startScheduledLoop();
      registerPushToken();
      resumeLiveShare();
      startPresence();
      window.__hadrahReady = true;
      window.dispatchEvent(new Event("hadrah:ready"));
      consumeInvite();
    }
    offlineSyncFailed = !navigator.onLine;
    await Promise.allSettled([
      loadChats(),
      loadNotes(),
      loadStatuses(),
      loadChannels(),
      loadChatLists()
    ]);
    if (!navigator.onLine) offlineSyncFailed = true;
    renderOfflineBanner();
    maybeAutoCloudBackup();
    maybePromptCloudRestore();
  }
  async function savePushToken(token) {
    if (!token || !me) return;
    try {
      await sb.from("device_tokens").upsert(
        {
          user_id: me.id,
          token,
          platform: "android",
          updated_at: (/* @__PURE__ */ new Date()).toISOString()
        },
        { onConflict: "token" }
      );
    } catch (e) {
    }
  }
  window.__hadrahPushToken = (token) => {
    savePushToken(token);
  };
  window.__hadrahOpenChat = (chatId) => {
    if (chatId && me) openChat(chatId);
  };
  function registerPushToken() {
    var _a4, _b, _c;
    try {
      if (!((_a4 = window.HadrahPush) == null ? void 0 : _a4.firebaseReady())) return;
      window.HadrahPush.fetchToken();
      if (!((_c = (_b = window.HadrahPush).hasPendingCall) == null ? void 0 : _c.call(_b))) {
        const pending = window.HadrahPush.pendingChatId();
        if (pending) openChat(pending);
      }
    } catch (e) {
    }
  }
  var _presenceStarted = false;
  var _accessToken = null;
  async function touchPresence() {
    var _a4;
    if (!sb || !me || document.hidden) return;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    me.last_seen_at = now;
    try {
      await sb.from("profiles").update({ last_seen_at: now }).eq("id", me.id);
    } catch (e) {
    }
    try {
      _accessToken = ((_a4 = (await sb.auth.getSession()).data.session) == null ? void 0 : _a4.access_token) || _accessToken;
    } catch (e) {
    }
  }
  function finalPresence() {
    if (!me || !_accessToken) return;
    try {
      fetch(SUPABASE_URL + "/rest/v1/profiles?id=eq." + me.id, {
        method: "PATCH",
        keepalive: true,
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: "Bearer " + _accessToken,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify({ last_seen_at: (/* @__PURE__ */ new Date()).toISOString() })
      }).catch(() => {
      });
    } catch (e) {
    }
  }
  function startPresence() {
    touchPresence();
    clearInterval(presenceTimer);
    presenceTimer = setInterval(touchPresence, 25e3);
    if (_presenceStarted) return;
    _presenceStarted = true;
    document.addEventListener("visibilitychange", () => {
      var _a4, _b;
      if (document.hidden) finalPresence();
      else {
        touchPresence();
        if (currentChat) {
          try {
            (_b = (_a4 = window.HadrahPush) == null ? void 0 : _a4.clearChatNotification) == null ? void 0 : _b.call(_a4, currentChat.chat.id);
          } catch (e) {
          }
        }
      }
    });
    window.addEventListener("pagehide", finalPresence);
    window.addEventListener("beforeunload", finalPresence);
    window.addEventListener("focus", touchPresence);
    window.addEventListener("pageshow", touchPresence);
    setInterval(async () => {
      if (!me || document.hidden) return;
      refreshPresenceUI();
      const ids = [...new Set(chats.filter((e) => e.chat.type === "dm" && e.partner).map((e) => e.partner.id))];
      if (!ids.length) return;
      try {
        const { data } = await sb.from("profiles").select("id,last_seen_at,privacy").in("id", ids);
        (data || []).forEach((row) => {
          const cached = profilesCache.get(row.id);
          if (cached) Object.assign(cached, row);
        });
        refreshPresenceUI();
      } catch (e) {
      }
    }, 3e4);
  }
  var isOnline = (p) => {
    var _a4;
    return !!(p == null ? void 0 : p.last_seen_at) && (((_a4 = p.privacy) == null ? void 0 : _a4.last_seen) || "everyone") !== "nobody" && Date.now() - new Date(p.last_seen_at) < 7e4;
  };
  function fmtLastSeen(ts) {
    const d = new Date(ts), now = /* @__PURE__ */ new Date();
    if (d.toDateString() === now.toDateString()) return "\u0627\u0644\u064A\u0648\u0645 " + fmtTime(ts);
    const y = new Date(now);
    y.setDate(now.getDate() - 1);
    if (d.toDateString() === y.toDateString()) return "\u0623\u0645\u0633 " + fmtTime(ts);
    return d.toLocaleDateString("ar", { day: "numeric", month: "short" }) + " " + fmtTime(ts);
  }
  function refreshChatSubtitle() {
    if (!currentChat) return;
    const sub = $("#chat-subtitle");
    if (!sub || sub.dataset.typing === "1") return;
    sub.textContent = presenceText(currentChat) + (currentChat.chat.type === "dm" && partnerPub(currentChat.partner) ? " \xB7 \u{1F512} \u0645\u0634\u0641\u0651\u0631\u0629" : "");
    sub.classList.toggle("online", currentChat.chat.type === "dm" && isOnline(currentChat.partner));
  }
  function refreshPresenceUI() {
    refreshChatSubtitle();
    document.querySelectorAll("#chat-list .chat-row").forEach((row) => {
      const e = chats.find((c) => c.chat.id === row.dataset.chat);
      const dot = row.querySelector(".presence-dot");
      if (dot) dot.classList.toggle(
        "hidden",
        !(e && e.chat.type === "dm" && isOnline(e.partner))
      );
    });
  }
  function applyUserSettings() {
    const st = (me == null ? void 0 : me.settings) || {};
    const lang = st.language || localStorage.getItem("hadrah-lang") || "ar";
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
    const labels = lang === "en" ? { chats: "Chats", status: "Status", reels: "Reels", communities: "Communities", calls: "Calls", settings: "Settings", friends: "Friends" } : { chats: "\u0627\u0644\u062F\u0631\u062F\u0634\u0627\u062A", status: "\u0627\u0644\u062D\u0627\u0644\u0627\u062A", reels: "\u0627\u0644\u0631\u064A\u0644\u0627\u062A", communities: "\u0627\u0644\u0645\u062C\u062A\u0645\u0639\u0627\u062A", calls: "\u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A", settings: "\u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A", friends: "\u0627\u0644\u0623\u0635\u062F\u0642\u0627\u0621" };
    document.querySelectorAll("#bottom-nav button").forEach((b) => {
      const i = b.querySelector("i");
      if (i) i.textContent = labels[b.dataset.pane || b.dataset.action] || i.textContent;
    });
    const fs = st.font_size || localStorage.getItem("hadrah-font") || "16";
    document.documentElement.style.fontSize = fs + "px";
    const wall = localStorage.getItem("hadrah-wallpaper");
    if (wall) $("#messages").style.background = wall;
    if (st.theme === "device") {
      const dark = matchMedia("(prefers-color-scheme: dark)").matches;
      localStorage.setItem("hadrah-theme", dark ? "dark" : "light");
      applyTheme();
    }
    if (st.accent) {
      localStorage.setItem("hadrah-accent", st.accent);
      applyAccent(st.accent);
    }
  }
  async function saveProfileJson(field, patch) {
    const cur = { ...me[field] || {}, ...patch };
    const { data, error } = await sb.from("profiles").update({ [field]: cur }).eq("id", me.id).select().single();
    if (error) {
      toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u062D\u0641\u0638: " + error.message);
      return false;
    }
    me = data;
    profilesCache.set(me.id, me);
    return true;
  }
  async function getProfiles(ids, localOnly = false) {
    const wanted = [...new Set(ids)].filter(Boolean);
    const missing = wanted.filter((id) => !profilesCache.has(id));
    if (missing.length && window.indexedDB) {
      await Promise.all(missing.map(async (id) => {
        try {
          const p = await idbGet("profiles", id);
          if (p == null ? void 0 : p.id) profilesCache.set(p.id, p);
        } catch (e) {
        }
      }));
    }
    const stillMissing = wanted.filter((id) => !profilesCache.has(id));
    if (stillMissing.length && !localOnly) {
      try {
        const { data, error } = await sb.from("profiles").select("*").in("id", stillMissing);
        if (!error) {
          (data || []).forEach((p) => profilesCache.set(p.id, p));
          if (window.indexedDB)
            for (const p of data || []) idbPut("profiles", p.id, p).catch(() => {
            });
          cacheMediaUrls((data || []).map((p) => p.avatar_url), 60);
        }
      } catch (e) {
      }
    }
    return profilesCache;
  }
  var _e2eeKey = null;
  var _sharedKeyCache = /* @__PURE__ */ new Map();
  var b64enc = (buf) => {
    const bytes = new Uint8Array(buf);
    let s = "";
    for (let i = 0; i < bytes.length; i += 32768)
      s += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
    return btoa(s);
  };
  var b64dec = (str) => {
    const s = atob(String(str || ""));
    const bytes = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
    return bytes;
  };
  function idbOpen() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open("hadrah-local", 3);
      req.onupgradeneeded = () => {
        const db = req.result;
        for (const store of ["keys", "archive", "chats", "messages", "profiles", "offline"])
          if (!db.objectStoreNames.contains(store)) db.createObjectStore(store);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function idbDelete(store, key) {
    const db = await idbOpen();
    return new Promise((resolve, reject) => {
      const req = db.transaction(store, "readwrite").objectStore(store).delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }
  async function idbClear(store) {
    const db = await idbOpen();
    return new Promise((resolve, reject) => {
      const req = db.transaction(store, "readwrite").objectStore(store).clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }
  async function idbCount(store) {
    const db = await idbOpen();
    return new Promise((resolve) => {
      const req = db.transaction(store).objectStore(store).count();
      req.onsuccess = () => resolve(req.result || 0);
      req.onerror = () => resolve(0);
    });
  }
  var stripForCache = (m) => {
    if (!m) return null;
    const { _plain, _pending, ...rest } = m;
    return rest;
  };
  async function cacheChatsSnapshot() {
    if (!me || !window.indexedDB) return;
    try {
      await idbPut("chats", me.id, {
        at: (/* @__PURE__ */ new Date()).toISOString(),
        entries: chats.map((e) => ({
          chat: e.chat,
          member: e.member,
          others: e.others,
          partner: e.partner || null,
          last: stripForCache(e.last),
          unread: e.unread,
          memberCount: e.memberCount || null
        }))
      });
      for (const p of profilesCache.values())
        if (p == null ? void 0 : p.id) await idbPut("profiles", p.id, p);
    } catch (e) {
    }
  }
  async function restoreCachedChats() {
    var _a4;
    if (!me || !window.indexedDB || chats.length) return false;
    try {
      const snap = await idbGet("chats", me.id);
      if (!((_a4 = snap == null ? void 0 : snap.entries) == null ? void 0 : _a4.length)) return false;
      chats = snap.entries;
      chats.forEach((e) => {
        if (e.partner) profilesCache.set(e.partner.id, e.partner);
      });
      await getProfiles(chats.flatMap((e) => {
        var _a5;
        return [
          (_a5 = e.partner) == null ? void 0 : _a5.id,
          ...(e.others || []).map((o) => o.user_id)
        ];
      }));
      await decryptMessages(chats.map((c) => c.last).filter(Boolean));
      renderChatList();
      renderChips();
      scheduleHydrateCachedMedia();
      return true;
    } catch (e) {
      return false;
    }
  }
  var messagesMemoryCache = /* @__PURE__ */ new Map();
  async function cacheMessages(chatId, msgs) {
    messagesMemoryCache.set(chatId, msgs);
    if (!me || !window.indexedDB) return;
    try {
      const keep = (msgs || []).filter((m) => m.id && !m.expires_at).slice(-300).map(stripForCache);
      await idbPut(
        "messages",
        me.id + ":" + chatId,
        { at: (/* @__PURE__ */ new Date()).toISOString(), msgs: keep }
      );
    } catch (e) {
    }
  }
  async function restoreCachedMessages(chatId) {
    var _a4;
    if (!me || !window.indexedDB) return null;
    try {
      const snap = await idbGet("messages", me.id + ":" + chatId);
      if (!((_a4 = snap == null ? void 0 : snap.msgs) == null ? void 0 : _a4.length)) return null;
      const now = Date.now();
      const msgs = snap.msgs.filter((m) => !m.expires_at || new Date(m.expires_at) > now);
      await getProfiles(msgs.map((m) => m.sender_id), true);
      await decryptMessages(msgs);
      return msgs;
    } catch (e) {
      return null;
    }
  }
  async function clearLocalCache() {
    for (const store of ["chats", "messages", "profiles", "offline"])
      try {
        await idbClear(store);
      } catch (e) {
      }
  }
  async function idbGet(store, key) {
    const db = await idbOpen();
    return new Promise((resolve, reject) => {
      const req = db.transaction(store).objectStore(store).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function idbPut(store, key, value) {
    const db = await idbOpen();
    return new Promise((resolve, reject) => {
      const req = db.transaction(store, "readwrite").objectStore(store).put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }
  var parsePub = (v) => {
    try {
      const j = typeof v === "string" ? JSON.parse(v) : v;
      return j && j.x && j.y ? { kty: "EC", crv: "P-256", x: j.x, y: j.y } : null;
    } catch (e) {
      return null;
    }
  };
  var pubId = (jwk) => jwk ? jwk.x + "." + jwk.y : "";
  var partnerPub = (profile) => parsePub(profile == null ? void 0 : profile.e2ee_public_key);
  var e2eeSupported = () => {
    var _a4;
    return !!(((_a4 = window.crypto) == null ? void 0 : _a4.subtle) && window.indexedDB);
  };
  async function ensureE2eeKey() {
    if (!me || !e2eeSupported()) return null;
    if (_e2eeKey) return _e2eeKey;
    let rec = null;
    try {
      rec = await idbGet("keys", "device:" + me.id);
    } catch (e) {
    }
    if ((rec == null ? void 0 : rec.privateKey) && parsePub(rec.publicJwk)) {
      _e2eeKey = { privateKey: rec.privateKey, publicJwk: parsePub(rec.publicJwk) };
    } else {
      const pair = await crypto.subtle.generateKey(
        { name: "ECDH", namedCurve: "P-256" },
        true,
        ["deriveKey", "deriveBits"]
      );
      const pub = await crypto.subtle.exportKey("jwk", pair.publicKey);
      _e2eeKey = { privateKey: pair.privateKey, publicJwk: parsePub(pub) };
      await idbPut(
        "keys",
        "device:" + me.id,
        {
          privateKey: pair.privateKey,
          publicJwk: _e2eeKey.publicJwk,
          created_at: (/* @__PURE__ */ new Date()).toISOString()
        }
      );
      _sharedKeyCache.clear();
    }
    const pubStr = JSON.stringify(_e2eeKey.publicJwk);
    if (me.e2ee_public_key !== pubStr) {
      const { data, error } = await sb.from("profiles").update({ e2ee_public_key: pubStr, e2ee_key_updated_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", me.id).select().single();
      if (!error && data) {
        me = data;
        profilesCache.set(me.id, me);
      }
    }
    return _e2eeKey;
  }
  async function sharedKeyFor(otherJwk) {
    const id = pubId(otherJwk);
    if (_sharedKeyCache.has(id)) return _sharedKeyCache.get(id);
    const mine = await ensureE2eeKey();
    if (!mine) throw new Error("e2ee-unavailable");
    const other = await crypto.subtle.importKey(
      "jwk",
      otherJwk,
      { name: "ECDH", namedCurve: "P-256" },
      false,
      []
    );
    const key = await crypto.subtle.deriveKey(
      { name: "ECDH", public: other },
      mine.privateKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
    _sharedKeyCache.set(id, key);
    return key;
  }
  async function buildDmTextPayload(partnerProfile, text) {
    const pub = partnerPub(partnerProfile);
    if (!pub) return { body: text, meta: {} };
    const mine = await ensureE2eeKey();
    if (!mine) throw new Error("e2ee-unavailable");
    const key = await sharedKeyFor(pub);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      new TextEncoder().encode(text)
    );
    return { body: "", meta: { e2ee: {
      v: 1,
      alg: "ECDH-P256+AES-256-GCM",
      iv: b64enc(iv),
      ct: b64enc(ct),
      pub: mine.publicJwk,
      to_pub: pub
    } } };
  }
  async function buildDmTextPayloadForChat(chatId, text) {
    const entry = chats.find((c) => c.chat.id === chatId);
    if (!entry || entry.chat.type !== "dm" || !entry.partner)
      return { body: text, meta: {} };
    return buildDmTextPayload(entry.partner, text);
  }
  var isE2eeMsg = (m) => {
    var _a4, _b;
    return !!((_b = (_a4 = m == null ? void 0 : m.meta) == null ? void 0 : _a4.e2ee) == null ? void 0 : _b.ct);
  };
  async function decryptMessage(m) {
    if (!m || !isE2eeMsg(m) || m._plain !== void 0) return m;
    try {
      const e = m.meta.e2ee;
      const other = parsePub(m.sender_id === (me == null ? void 0 : me.id) ? e.to_pub : e.pub);
      if (!other) throw new Error("no-pub");
      const key = await sharedKeyFor(other);
      const pt = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: b64dec(e.iv) },
        key,
        b64dec(e.ct)
      );
      m._plain = new TextDecoder().decode(pt);
    } catch (e) {
      m._plain = null;
    }
    return m;
  }
  async function decryptMessages(list) {
    await Promise.all((list || []).filter(isE2eeMsg).map(decryptMessage));
  }
  function msgText(m) {
    if (!m) return "";
    if (isE2eeMsg(m))
      return m._plain != null ? m._plain : "\u{1F512} \u0631\u0633\u0627\u0644\u0629 \u0645\u0634\u0641\u0651\u0631\u0629 \u2014 \u062A\u0639\u0630\u0651\u0631 \u0641\u0643\u0651\u0647\u0627 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632";
    return m.body || "";
  }
  async function fingerprintHex(jwk) {
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(pubId(jwk))
    );
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  async function safetyNumber(myJwk, theirJwk) {
    const parts = [pubId(myJwk), pubId(theirJwk)].sort().join("|");
    const digest = new Uint8Array(await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode("hadrah-safety:" + parts)
    ));
    const groups = [];
    for (let i = 0; i < 12; i++)
      groups.push(String((digest[i * 2] << 8 | digest[i * 2 + 1]) % 1e5).padStart(5, "0"));
    return groups.join(" ");
  }
  async function checkPartnerKeyChange(entry) {
    if (!entry || entry.chat.type !== "dm" || !entry.partner) return;
    const pub = partnerPub(entry.partner);
    if (!pub) return;
    const fp = (await fingerprintHex(pub)).slice(0, 32);
    const storeKey = "hadrah-e2ee-seen-" + entry.partner.id;
    const seen = localStorage.getItem(storeKey);
    if (seen && seen !== fp) {
      localStorage.setItem(storeKey, fp);
      openModal(`<h3>\u26A0\uFE0F \u062A\u063A\u064A\u0651\u0631 \u0645\u0641\u062A\u0627\u062D \u0627\u0644\u062A\u0634\u0641\u064A\u0631</h3>
      <p style="line-height:1.9">\u0645\u0641\u062A\u0627\u062D \u062A\u0634\u0641\u064A\u0631 <b>${esc(chatTitle(entry))}</b> \u062A\u063A\u064A\u0651\u0631 \u0639\u0646 \u0622\u062E\u0631 \u0645\u0631\u0629.
      \u0647\u0630\u0627 \u064A\u062D\u062F\u062B \u0639\u0627\u062F\u0629 \u0639\u0646\u062F \u062A\u063A\u064A\u064A\u0631 \u0627\u0644\u0647\u0627\u062A\u0641 \u0623\u0648 \u0625\u0639\u0627\u062F\u0629 \u062A\u062B\u0628\u064A\u062A \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0623\u0648 \u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0646\u0633\u062E\u0629 \u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629\u060C
      \u0644\u0643\u0646\u0647 \u0642\u062F \u064A\u0639\u0646\u064A \u0623\u064A\u0636\u0627\u064B \u0623\u0646 \u0634\u062E\u0635\u0627\u064B \u0622\u062E\u0631 \u064A\u062D\u0627\u0648\u0644 \u0627\u0646\u062A\u062D\u0627\u0644 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629.</p>
      <p style="line-height:1.9;color:var(--muted)">\u0644\u0644\u062A\u0623\u0643\u062F: \u0627\u0641\u062A\u062D \u0645\u0639\u0644\u0648\u0645\u0627\u062A \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0648\u0642\u0627\u0631\u0646
      \xAB\u0631\u0642\u0645 \u0627\u0644\u0623\u0645\u0627\u0646\xBB \u0645\u0639 \u0627\u0644\u0637\u0631\u0641 \u0627\u0644\u0622\u062E\u0631 \u0628\u0635\u0648\u062A\u0643 \u0623\u0648 \u0648\u062C\u0647\u0627\u064B \u0644\u0648\u062C\u0647 \u0642\u0628\u0644 \u0625\u0631\u0633\u0627\u0644 \u0634\u064A\u0621 \u062D\u0633\u0651\u0627\u0633.</p>
      <div class="modal-actions"><button class="btn primary" id="m-close">\u0641\u0647\u0645\u062A</button></div>`);
      $("#m-close").onclick = closeModal;
    } else if (!seen) localStorage.setItem(storeKey, fp);
  }
  async function safetyModal(entry) {
    const pub = partnerPub(entry.partner);
    const mine = await ensureE2eeKey().catch(() => null);
    let inner;
    if (!pub) {
      inner = `<p style="line-height:1.9">\u26A0\uFE0F <b>${esc(chatTitle(entry))}</b> \u0644\u0645 \u064A\u0641\u0639\u0651\u0644 \u0627\u0644\u062A\u0634\u0641\u064A\u0631
      \u0627\u0644\u0637\u0631\u0641\u064A \u0628\u0639\u062F (\u0646\u0633\u062E\u0629 \u0642\u062F\u064A\u0645\u0629 \u0645\u0646 \u0647\u062F\u0631\u0647 \u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0647 \u063A\u0627\u0644\u0628\u0627\u064B). \u0631\u0633\u0627\u0626\u0644\u0643\u0645\u0627 \u0627\u0644\u0646\u0635\u064A\u0629 \u0627\u0644\u0622\u0646
      <b>\u063A\u064A\u0631 \u0645\u0634\u0641\u0651\u0631\u0629</b> \u0648\u062A\u0638\u0647\u0631 \u0628\u0639\u0644\u0627\u0645\u0629 \xAB\u063A\u064A\u0631 \u0645\u0634\u0641\u0651\u0631\u0629\xBB. \u0645\u062A\u0649 \u062D\u062F\u0651\u062B \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0648\u0641\u062A\u062D\u0647\u060C
      \u0633\u064A\u0638\u0647\u0631 \u0647\u0646\u0627 \u0631\u0642\u0645 \u0627\u0644\u0623\u0645\u0627\u0646 \u0648\u062A\u0628\u062F\u0623 \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0646\u0635\u064A\u0629 \u0628\u0627\u0644\u062A\u0634\u0641\u064A\u0631 \u062A\u0644\u0642\u0627\u0626\u064A\u0627\u064B.</p>`;
    } else if (!mine) {
      inner = `<p style="line-height:1.9">\u26A0\uFE0F \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632/\u0627\u0644\u0645\u062A\u0635\u0641\u062D \u0644\u0627 \u064A\u062F\u0639\u0645 WebCrypto \u0623\u0648
      IndexedDB\u060C \u0641\u0627\u0644\u062A\u0634\u0641\u064A\u0631 \u0627\u0644\u0637\u0631\u0641\u064A \u063A\u064A\u0631 \u0645\u062A\u0627\u062D \u0639\u0644\u064A\u0647. \u062C\u0631\u0651\u0628 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u062A\u0637\u0628\u064A\u0642.</p>`;
    } else {
      const num = await safetyNumber(mine.publicJwk, pub);
      const myFp = (await fingerprintHex(mine.publicJwk)).slice(0, 32);
      const theirFp = (await fingerprintHex(pub)).slice(0, 32);
      inner = `<p style="line-height:1.9">\u{1F512} \u0627\u0644\u0631\u0633\u0627\u0626\u0644 <b>\u0627\u0644\u0646\u0635\u064A\u0629</b> \u0641\u064A \u0647\u0630\u0647 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0645\u0634\u0641\u0651\u0631\u0629
      \u0637\u0631\u0641\u0627\u064B \u0644\u0637\u0631\u0641 (ECDH P-256 + AES-256-GCM): \u062A\u064F\u0634\u0641\u0651\u0631 \u0639\u0644\u0649 \u062C\u0647\u0627\u0632 \u0627\u0644\u0645\u0631\u0633\u0644 \u0648\u0644\u0627 \u064A\u0631\u0649 \u0627\u0644\u062E\u0627\u062F\u0645
      \u0625\u0644\u0627 \u0646\u0635\u0627\u064B \u0645\u0634\u0641\u0651\u0631\u0627\u064B. \u0627\u0644\u0648\u0633\u0627\u0626\u0637 (\u0635\u0648\u0631/\u0635\u0648\u062A/\u0645\u0644\u0641\u0627\u062A) \u0648\u062A\u0639\u0644\u064A\u0642\u0627\u062A\u0647\u0627 <b>\u063A\u064A\u0631 \u0645\u0634\u0641\u0651\u0631\u0629 \u0628\u0639\u062F</b>\u060C
      \u0648\u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0627\u062A \u0648\u0627\u0644\u0642\u0646\u0648\u0627\u062A \u062E\u0627\u0631\u062C \u0627\u0644\u062A\u0634\u0641\u064A\u0631 \u062D\u0627\u0644\u064A\u0627\u064B.</p>
      <p style="line-height:1.9">\u0631\u0642\u0645 \u0627\u0644\u0623\u0645\u0627\u0646 \u2014 \u0642\u0627\u0631\u0646\u0647 \u0645\u0639 ${esc(chatTitle(entry))} \u062E\u0627\u0631\u062C \u0627\u0644\u062A\u0637\u0628\u064A\u0642
      (\u0645\u0643\u0627\u0644\u0645\u0629 \u0623\u0648 \u0648\u062C\u0647\u0627\u064B \u0644\u0648\u062C\u0647). \u0625\u0646 \u062A\u0637\u0627\u0628\u0642 \u0627\u0644\u0631\u0642\u0645\u0627\u0646 \u0639\u0646\u062F\u0643\u0645\u0627 \u0641\u0644\u0627 \u0648\u0633\u064A\u0637 \u0628\u064A\u0646\u0643\u0645\u0627:</p>
      <div class="safety-num" dir="ltr">${esc(num)}</div>
      <p style="color:var(--muted);line-height:1.9">\u0628\u0635\u0645\u0629 \u0645\u0641\u062A\u0627\u062D\u0643: <span dir="ltr">${esc(myFp)}</span><br>
      \u0628\u0635\u0645\u0629 \u0645\u0641\u062A\u0627\u062D \u0627\u0644\u0637\u0631\u0641 \u0627\u0644\u0622\u062E\u0631: <span dir="ltr">${esc(theirFp)}</span></p>
      <p style="color:var(--muted);line-height:1.9">\u0645\u0641\u062A\u0627\u062D\u0643 \u0627\u0644\u062E\u0627\u0635 \u0644\u0627 \u064A\u063A\u0627\u062F\u0631 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632 \u0625\u0644\u0627 \u062F\u0627\u062E\u0644
      \u0646\u0633\u062E\u0629 \u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629 \u0645\u0634\u0641\u0651\u0631\u0629 \u0628\u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631\u0643 \u0625\u0646 \u0635\u062F\u0651\u0631\u062A\u0647\u0627. \u0641\u0642\u062F\u0627\u0646 \u0627\u0644\u062C\u0647\u0627\u0632 \u0628\u0644\u0627 \u0646\u0633\u062E\u0629 \u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629 \u064A\u0639\u0646\u064A
      \u0623\u0646 \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0645\u0634\u0641\u0651\u0631\u0629 \u0627\u0644\u0642\u062F\u064A\u0645\u0629 \u0644\u0646 \u062A\u064F\u0641\u0643 \u0639\u0644\u0649 \u062C\u0647\u0627\u0632 \u062C\u062F\u064A\u062F.</p>`;
    }
    openModal(`<h3>\u{1F510} \u0627\u0644\u062A\u0634\u0641\u064A\u0631 \u0648\u0631\u0642\u0645 \u0627\u0644\u0623\u0645\u0627\u0646</h3>${inner}
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
  }
  var BACKUP_ITER = 21e4;
  async function backupKey(password, salt) {
    const base = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: BACKUP_ITER, hash: "SHA-256" },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }
  async function collectBackupData() {
    const mine = await ensureE2eeKey().catch(() => null);
    let privateJwk = null;
    if (mine) {
      try {
        privateJwk = await crypto.subtle.exportKey("jwk", mine.privateKey);
      } catch (e) {
      }
    }
    const outChats = [];
    let total = 0, truncated = false;
    for (const e of chats) {
      const msgs = [];
      for (let from = 0; from < 5e3; from += 1e3) {
        const { data } = await sb.from("messages").select("*").eq("chat_id", e.chat.id).order("created_at", { ascending: true }).range(from, from + 999);
        if (!(data == null ? void 0 : data.length)) break;
        await decryptMessages(data);
        for (const m of data) msgs.push({
          id: m.id,
          sender_id: m.sender_id,
          kind: m.kind,
          body: msgText(m),
          media_url: m.media_url || null,
          file_name: m.file_name || null,
          created_at: m.created_at,
          e2ee: isE2eeMsg(m),
          undecryptable: isE2eeMsg(m) && m._plain == null
        });
        if (data.length < 1e3) break;
        if (from + 1e3 >= 5e3) truncated = true;
      }
      total += msgs.length;
      outChats.push({
        id: e.chat.id,
        type: e.chat.type,
        title: chatTitle(e),
        partner: e.partner ? {
          id: e.partner.id,
          username: e.partner.username,
          display_name: e.partner.display_name
        } : null,
        messages: msgs
      });
    }
    return {
      format: "hadrah-backup-data",
      v: 1,
      created_at: (/* @__PURE__ */ new Date()).toISOString(),
      owner: {
        id: me.id,
        username: me.username,
        display_name: me.display_name,
        about: me.about || ""
      },
      settings: me.settings || {},
      privacy: me.privacy || {},
      e2ee_private_jwk: privateJwk,
      chats: outChats,
      message_count: total,
      truncated
    };
  }
  async function encryptBackupFile(data, password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await backupKey(password, salt);
    const ct = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      new TextEncoder().encode(JSON.stringify(data))
    );
    return {
      format: "hadrah-backup",
      v: 1,
      kdf: "PBKDF2-SHA256",
      iterations: BACKUP_ITER,
      cipher: "AES-256-GCM",
      created_at: data.created_at,
      owner_username: data.owner.username,
      owner_id: data.owner.id,
      message_count: data.message_count,
      salt: b64enc(salt),
      iv: b64enc(iv),
      ct: b64enc(ct)
    };
  }
  async function decryptBackupFile(fileObj, password) {
    if ((fileObj == null ? void 0 : fileObj.format) !== "hadrah-backup") throw new Error("bad-format");
    const key = await backupKey(password, b64dec(fileObj.salt));
    const pt = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: b64dec(fileObj.iv) },
      key,
      b64dec(fileObj.ct)
    );
    const data = JSON.parse(new TextDecoder().decode(pt));
    if ((data == null ? void 0 : data.format) !== "hadrah-backup-data") throw new Error("bad-format");
    return data;
  }
  async function restoreBackupData(data) {
    var _a4;
    const summary = { key: false, settings: false, archived: 0, ownerMismatch: false };
    if (((_a4 = data.owner) == null ? void 0 : _a4.id) !== me.id) summary.ownerMismatch = true;
    if (data.e2ee_private_jwk && !summary.ownerMismatch) {
      const priv = await crypto.subtle.importKey(
        "jwk",
        data.e2ee_private_jwk,
        { name: "ECDH", namedCurve: "P-256" },
        true,
        ["deriveKey", "deriveBits"]
      );
      const publicJwk = parsePub(data.e2ee_private_jwk);
      await idbPut(
        "keys",
        "device:" + me.id,
        {
          privateKey: priv,
          publicJwk,
          created_at: (/* @__PURE__ */ new Date()).toISOString(),
          restored_at: (/* @__PURE__ */ new Date()).toISOString()
        }
      );
      _e2eeKey = { privateKey: priv, publicJwk };
      _sharedKeyCache.clear();
      const { data: row } = await sb.from("profiles").update({
        e2ee_public_key: JSON.stringify(publicJwk),
        e2ee_key_updated_at: (/* @__PURE__ */ new Date()).toISOString()
      }).eq("id", me.id).select().single();
      if (row) {
        me = row;
        profilesCache.set(me.id, me);
      }
      summary.key = true;
    }
    if (!summary.ownerMismatch && (data.settings || data.privacy)) {
      const patch = {};
      if (data.settings) patch.settings = data.settings;
      if (data.privacy) patch.privacy = data.privacy;
      const { data: row, error } = await sb.from("profiles").update(patch).eq("id", me.id).select().single();
      if (!error && row) {
        me = row;
        profilesCache.set(me.id, me);
        summary.settings = true;
      }
    }
    await idbPut("archive", "archive:" + me.id, data);
    summary.archived = data.message_count || 0;
    return summary;
  }
  var cloudBackupPath = () => me.id + "/backup.json";
  async function uploadCloudBackup(fileObj) {
    if ((fileObj == null ? void 0 : fileObj.format) !== "hadrah-backup" || !fileObj.ct || fileObj.chats)
      throw new Error("refusing to upload non-encrypted backup");
    const text = JSON.stringify(fileObj);
    const blob = new Blob([text], { type: "application/json" });
    const { error } = await sb.storage.from("backups").upload(cloudBackupPath(), blob, { upsert: true, contentType: "application/json" });
    if (error) throw error;
    localStorage.setItem("hadrah-cloud-backup-at", (/* @__PURE__ */ new Date()).toISOString());
    localStorage.setItem("hadrah-cloud-backup-size", String(blob.size));
    localStorage.setItem("hadrah-cloud-backup-count", String(fileObj.message_count || 0));
    return blob.size;
  }
  async function cloudBackupMeta() {
    var _a4;
    try {
      const { data } = await sb.storage.from("backups").list(me.id, { limit: 10 });
      const f = (data || []).find((x) => x.name === "backup.json");
      if (!f) return null;
      return { at: f.updated_at || f.created_at, size: ((_a4 = f.metadata) == null ? void 0 : _a4.size) || null };
    } catch (e) {
      return null;
    }
  }
  async function backupWrapKey() {
    let key = await idbGet("keys", "backup-wrap-key").catch(() => null);
    if (!key) {
      key = await crypto.subtle.generateKey(
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
      );
      await idbPut("keys", "backup-wrap-key", key);
    }
    return key;
  }
  async function storeBackupPassword(password) {
    const key = await backupWrapKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      new TextEncoder().encode(password)
    );
    await idbPut(
      "keys",
      "backup-password-wrapped",
      { iv: b64enc(iv), ct: b64enc(ct) }
    );
  }
  async function readStoredBackupPassword() {
    try {
      const wrapped = await idbGet("keys", "backup-password-wrapped");
      if (!wrapped) return null;
      const key = await backupWrapKey();
      const pt = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: b64dec(wrapped.iv) },
        key,
        b64dec(wrapped.ct)
      );
      return new TextDecoder().decode(pt);
    } catch (e) {
      return null;
    }
  }
  async function forgetBackupPassword() {
    try {
      await idbDelete("keys", "backup-password-wrapped");
    } catch (e) {
    }
  }
  async function maybeAutoCloudBackup() {
    try {
      const mode = localStorage.getItem("hadrah-cloud-auto") || "off";
      if (mode === "off" || localStorage.getItem("hadrah-cloud-backup") !== "1") return;
      const last = localStorage.getItem("hadrah-cloud-backup-at");
      const dueMs = mode === "daily" ? 864e5 : mode === "weekly" ? 7 * 864e5 : 30 * 864e5;
      if (last && Date.now() - new Date(last) < dueMs) return;
      const password = await readStoredBackupPassword();
      if (!password) return;
      const data = await collectBackupData();
      const fileObj = await encryptBackupFile(data, password);
      fileObj.message_count = data.message_count;
      await uploadCloudBackup(fileObj);
      toast("\u2601\uFE0F \u0631\u064F\u0641\u0639\u062A \u0646\u0633\u062E\u062A\u0643 \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629 \u0627\u0644\u0633\u062D\u0627\u0628\u064A\u0629 \u0627\u0644\u0645\u0634\u0641\u0651\u0631\u0629 \u062A\u0644\u0642\u0627\u0626\u064A\u0627\u064B");
    } catch (e) {
    }
  }
  async function maybePromptCloudRestore() {
    try {
      if (!me) return;
      const meta = await cloudBackupMeta();
      if (!(meta == null ? void 0 : meta.at)) return;
      const localAt = localStorage.getItem("hadrah-cloud-backup-at");
      if (localAt && new Date(localAt) >= new Date(meta.at)) return;
      const dismissed = localStorage.getItem("hadrah-restore-dismissed-" + me.id);
      if (dismissed === meta.at) return;
      openModal(`<h3>\u2601\uFE0F \u0648\u064F\u062C\u062F\u062A \u0646\u0633\u062E\u0629 \u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629 \u0644\u062D\u0633\u0627\u0628\u0643</h3>
      <p style="line-height:1.9">\u0644\u062F\u064A\u0643 \u0646\u0633\u062E\u0629 \u0633\u062D\u0627\u0628\u064A\u0629 \u0645\u0634\u0641\u0651\u0631\u0629 \u0645\u0646
      <b>${esc(fmtDay(meta.at))}</b>${meta.size ? " \xB7 \u062D\u062C\u0645\u0647\u0627 " + fmtSize(meta.size) : ""}.
      \u0627\u0633\u062A\u0639\u0627\u062F\u062A\u0647\u0627 \u062A\u0639\u064A\u062F \u0631\u0633\u0627\u0626\u0644\u0643 \u0648\u0645\u0641\u062A\u0627\u062D \u062A\u0634\u0641\u064A\u0631\u0643 \u0648\u0625\u0639\u062F\u0627\u062F\u0627\u062A\u0643 \u0625\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632\u060C
      \u0648\u0633\u062A\u062D\u062A\u0627\u062C \u0643\u0648\u062F \u0628\u0631\u064A\u062F\u0643 \u0627\u0644\u0645\u0631\u062A\u0628\u0637 \u062B\u0645 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0627\u0644\u0646\u0633\u062E\u0629.</p>
      <p style="color:var(--muted);line-height:1.9">\u0623\u0648 \u062A\u062E\u0637\u064E\u0651 \u0648\u0627\u062F\u062E\u0644 \u0639\u0627\u062F\u064A\u0627\u064B \u2014
      \u062A\u0633\u062A\u0637\u064A\u0639 \u0627\u0644\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0644\u0627\u062D\u0642\u0627\u064B \u0645\u0646 \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u2190 \u0627\u0644\u0646\u0633\u062E \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A \u0645\u062A\u0649 \u0634\u0626\u062A.</p>
      <div class="modal-actions">
        <button class="btn primary" id="bk-prompt-restore">\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0627\u0644\u0646\u0633\u062E\u0629</button>
        <button class="btn" id="bk-prompt-skip">\u062A\u062E\u0637\u064A \u0648\u0627\u0644\u062F\u062E\u0648\u0644 \u0639\u0627\u062F\u064A\u0627\u064B</button>
      </div>`);
      $("#bk-prompt-skip").onclick = () => {
        localStorage.setItem("hadrah-restore-dismissed-" + me.id, meta.at);
        closeModal();
      };
      $("#bk-prompt-restore").onclick = () => {
        closeModal();
        settingsView = "backup";
        switchPane("settings");
        toast("\u0623\u062F\u062E\u0644 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0627\u0644\u0646\u0633\u062E\u0629 \u062B\u0645 \u0627\u0636\u063A\u0637 \xAB\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0645\u0646 \u0627\u0644\u0633\u062D\u0627\u0628\u0629\xBB");
      };
    } catch (e) {
    }
  }
  var backupStrength = (p) => {
    let score = 0;
    if (p.length >= 8) score++;
    if (p.length >= 12) score++;
    if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score++;
    if (/\d/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score <= 2 ? ["\u0636\u0639\u064A\u0641\u0629", "\u0627\u062C\u0639\u0644\u0647\u0627 \u0623\u0637\u0648\u0644 \u0648\u0623\u0636\u0641 \u0623\u0631\u0642\u0627\u0645\u0627\u064B \u0648\u0631\u0645\u0632\u0627\u064B"] : score === 3 ? ["\u0645\u062A\u0648\u0633\u0637\u0629", "\u0623\u0637\u0648\u0644 \u0642\u0644\u064A\u0644\u0627\u064B \u062A\u0635\u0628\u062D \u0642\u0648\u064A\u0629"] : ["\u0642\u0648\u064A\u0629 \u2713", "\u0645\u0645\u062A\u0627\u0632\u0629 \u2014 \u0627\u062D\u0641\u0638\u0647\u0627 \u0641\u064A \u0645\u0643\u0627\u0646 \u0622\u0645\u0646"];
  };
  async function downloadCloudBackup() {
    const { data, error } = await sb.storage.from("backups").download(cloudBackupPath());
    if (error || !data) throw error || new Error("no-backup");
    return JSON.parse(await data.text());
  }
  var scheduledCache = [];
  var schedTimer = null;
  var fmtWhen = (ts) => new Date(ts).toLocaleString(
    "ar",
    { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }
  );
  var localInputValue = (d) => {
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  };
  function quickTimes() {
    const now = /* @__PURE__ */ new Date();
    const tonight = new Date(now);
    tonight.setHours(20, 0, 0, 0);
    if (tonight <= now) tonight.setDate(tonight.getDate() + 1);
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);
    return [
      ["\u0628\u0639\u062F \u0633\u0627\u0639\u0629", new Date(now.getTime() + 36e5)],
      ["\u0627\u0644\u0644\u064A\u0644\u0629 \u0668\u0645", tonight],
      ["\u063A\u062F\u0627\u064B \u0669\u0635", tomorrow]
    ];
  }
  async function loadScheduled() {
    if (!me) return [];
    const { data, error } = await sb.from("scheduled_messages").select("*").eq("owner_id", me.id).in("status", ["pending", "due", "failed"]).order("send_at", { ascending: true }).limit(100);
    if (!error) scheduledCache = data || [];
    renderSchedBar();
    return scheduledCache;
  }
  function renderSchedBar() {
    const bar = $("#sched-bar");
    if (!bar || !currentChat) return;
    const mine = scheduledCache.filter((s) => s.kind === "message" && s.chat_id === currentChat.chat.id && s.status === "pending");
    if (!mine.length) {
      bar.classList.add("hidden");
      bar.innerHTML = "";
      return;
    }
    bar.classList.remove("hidden");
    bar.innerHTML = `<button id="sched-bar-btn">\u23F0 ${mine.length} \u0631\u0633\u0627\u0644\u0629 \u0645\u062C\u062F\u0648\u0644\u0629 \u0647\u0646\u0627 \u2014 \u0623\u0642\u0631\u0628\u0647\u0627 ${esc(fmtWhen(mine[0].send_at))} \xB7 \u0639\u0631\u0636 \u0648\u0625\u0644\u063A\u0627\u0621</button>`;
    $("#sched-bar-btn").onclick = () => scheduledListModal(currentChat.chat.id);
  }
  async function scheduledPreview(s) {
    var _a4, _b;
    if ((_b = (_a4 = s.meta) == null ? void 0 : _a4.e2ee) == null ? void 0 : _b.ct) {
      const fake = { sender_id: me.id, meta: s.meta, body: "" };
      await decryptMessage(fake);
      return fake._plain != null ? "\u{1F512} " + fake._plain : "\u{1F512} \u0631\u0633\u0627\u0644\u0629 \u0645\u0634\u0641\u0651\u0631\u0629 \u0645\u062C\u062F\u0648\u0644\u0629";
    }
    return s.body || "";
  }
  async function scheduledListModal(chatId = null) {
    await loadScheduled();
    const rows = scheduledCache.filter((s) => !chatId || s.chat_id === chatId);
    const previews = await Promise.all(rows.map(scheduledPreview));
    const chatName = (s) => {
      if (s.kind === "reminder") return "\u{1F514} \u062A\u0630\u0643\u064A\u0631 \u0634\u062E\u0635\u064A";
      const e = chats.find((c) => c.chat.id === s.chat_id);
      return "\u{1F4AC} " + (e ? chatTitle(e) : "\u0645\u062D\u0627\u062F\u062B\u0629");
    };
    openModal(`<h3>\u23F0 \u0627\u0644\u0645\u062C\u062F\u0648\u0644\u0629 \u0648\u0627\u0644\u062A\u0630\u0643\u064A\u0631\u0627\u062A</h3>
    ${rows.length ? rows.map((s, i) => `
      <div class="sched-row">
        <span class="row-main"><b>${esc(chatName(s))}</b>
        <small>${esc(previews[i].slice(0, 120))}</small>
        <small>${s.status === "failed" ? "\u26A0\uFE0F \u062A\u0639\u0630\u0631 \u0625\u0631\u0633\u0627\u0644\u0647\u0627" : s.status === "due" ? "\u{1F514} \u062D\u0627\u0646 \u0648\u0642\u062A\u0647\u0627" : "\u{1F550} " + esc(fmtWhen(s.send_at))}</small></span>
        <button class="btn danger" data-sched-cancel="${s.id}">\u0625\u0644\u063A\u0627\u0621</button>
      </div>`).join("") : `<div class="empty">\u0644\u0627 \u0631\u0633\u0627\u0626\u0644 \u0645\u062C\u062F\u0648\u0644\u0629 \u0648\u0644\u0627 \u062A\u0630\u0643\u064A\u0631\u0627\u062A \u0642\u0627\u062F\u0645\u0629.<br>\u0645\u0646 \u0632\u0631 \u{1F4CE} \u062F\u0627\u062E\u0644 \u0623\u064A \u0645\u062D\u0627\u062F\u062B\u0629: \xAB\u0631\u0633\u0627\u0644\u0629 \u0645\u062C\u062F\u0648\u0644\u0629\xBB \u0623\u0648 \xAB\u062A\u0630\u0643\u064A\u0631\xBB.</div>`}
    <p style="color:var(--muted);line-height:1.9">\u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0627\u0644\u0645\u062C\u062F\u0648\u0644\u0629 \u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0641\u0631\u062F\u064A\u0629 \u0645\u0634\u0641\u0651\u0631\u0629
    \u0637\u0631\u0641\u0627\u064B \u0644\u0637\u0631\u0641 \u0645\u0646\u0630 \u0644\u062D\u0638\u0629 \u062C\u062F\u0648\u0644\u062A\u0647\u0627 \u2014 \u0627\u0644\u062E\u0627\u062F\u0645 \u064A\u0633\u0644\u0651\u0645 \u0627\u0644\u0646\u0635 \u0627\u0644\u0645\u0634\u0641\u0651\u0631 \u0641\u064A \u0648\u0642\u062A\u0647 \u0648\u0644\u0627 \u064A\u0642\u0631\u0623\u0647.
    \u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0627\u062A \u0648\u0627\u0644\u0642\u0646\u0648\u0627\u062A \u0648\u0627\u0644\u062A\u0630\u0643\u064A\u0631\u0627\u062A \u0627\u0644\u0634\u062E\u0635\u064A\u0629 \u063A\u064A\u0631 \u0645\u0634\u0641\u0651\u0631\u0629 (\u0627\u0644\u062A\u0630\u0643\u064A\u0631 \u064A\u0631\u0627\u0647 \u062D\u0633\u0627\u0628\u0643 \u0641\u0642\u0637).</p>
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    document.querySelectorAll("[data-sched-cancel]").forEach((b) => b.onclick = async () => {
      const { error } = await sb.from("scheduled_messages").delete().eq("id", b.dataset.schedCancel).eq("owner_id", me.id);
      toast(error ? "\u062A\u0639\u0630\u0631 \u0627\u0644\u0625\u0644\u063A\u0627\u0621: " + friendlyErr(error) : "\u0623\u064F\u0644\u063A\u064A\u062A");
      scheduledListModal(chatId);
    });
  }
  function timePickerHtml(idPrefix) {
    const def = new Date(Date.now() + 36e5);
    return `<div class="quick-chips">${quickTimes().map(([label, d], i) => `<button type="button" class="chip" data-quick="${i}" data-when="${localInputValue(d)}">${label}</button>`).join("")}</div>
    <label style="display:flex;flex-direction:column;gap:6px;font-weight:700;margin:12px 0">\u0627\u0644\u0648\u0642\u062A
      <input type="datetime-local" id="${idPrefix}-when" value="${localInputValue(def)}"
        style="background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:12px;color:var(--text)"></label>`;
  }
  function wireQuickChips(idPrefix) {
    document.querySelectorAll("[data-quick]").forEach((b) => b.onclick = () => {
      $("#" + idPrefix + "-when").value = b.dataset.when;
    });
  }
  function readWhen(idPrefix) {
    const v = $("#" + idPrefix + "-when").value;
    const d = v ? new Date(v) : null;
    if (!d || isNaN(d)) {
      toast("\u0627\u062E\u062A\u0631 \u0648\u0642\u062A\u0627\u064B \u0635\u062D\u064A\u062D\u0627\u064B");
      return null;
    }
    if (d.getTime() < Date.now() + 3e4) {
      toast("\u0627\u062E\u062A\u0631 \u0648\u0642\u062A\u0627\u064B \u0641\u064A \u0627\u0644\u0645\u0633\u062A\u0642\u0628\u0644 (\u0628\u0639\u062F \u062F\u0642\u064A\u0642\u0629 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644)");
      return null;
    }
    if (d.getTime() > Date.now() + 366 * 864e5) {
      toast("\u0627\u0644\u062C\u062F\u0648\u0644\u0629 \u0644\u0633\u0646\u0629 \u0648\u0627\u062D\u062F\u0629 \u0643\u062D\u062F \u0623\u0642\u0635\u0649");
      return null;
    }
    return d;
  }
  function scheduleModal() {
    if (!currentChat || !canPostHere()) return toast("\u0644\u0627 \u064A\u0645\u0643\u0646\u0643 \u0627\u0644\u0646\u0634\u0631 \u0647\u0646\u0627");
    const entry = currentChat;
    const isDm = entry.chat.type === "dm";
    const encrypted = isDm && !!partnerPub(entry.partner);
    openModal(`<h3>\u23F0 \u0631\u0633\u0627\u0644\u0629 \u0645\u062C\u062F\u0648\u0644\u0629 \u0625\u0644\u0649 ${esc(chatTitle(entry))}</h3>
    <textarea id="sched-text" rows="3" maxlength="4000" placeholder="\u0627\u0643\u062A\u0628 \u0627\u0644\u0631\u0633\u0627\u0644\u0629\u2026"
      style="width:100%;background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:12px;color:var(--text)">${esc(composerInput.value.trim())}</textarea>
    ${timePickerHtml("sched")}
    <p style="color:var(--muted);line-height:1.9">${encrypted ? "\u{1F512} \u0633\u062A\u064F\u0634\u0641\u0651\u0631 \u0627\u0644\u0622\u0646 \u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0643 \u0648\u064A\u064F\u062D\u0641\u0638 \u0627\u0644\u0646\u0635 \u0627\u0644\u0645\u0634\u0641\u0651\u0631 \u0641\u0642\u0637\u061B \u062A\u064F\u0633\u0644\u064E\u0651\u0645 \u0641\u064A \u0648\u0642\u062A\u0647\u0627 \u062D\u062A\u0649 \u0644\u0648 \u0643\u0627\u0646 \u0647\u0627\u062A\u0641\u0643 \u0645\u063A\u0644\u0642\u0627\u064B\u060C \u0648\u0644\u0627 \u064A\u0633\u062A\u0637\u064A\u0639 \u0627\u0644\u062E\u0627\u062F\u0645 \u0642\u0631\u0627\u0621\u062A\u0647\u0627." : isDm ? "\u26A0\uFE0F \u0627\u0644\u0637\u0631\u0641 \u0627\u0644\u0622\u062E\u0631 \u0644\u0645 \u064A\u0641\u0639\u0651\u0644 \u0627\u0644\u062A\u0634\u0641\u064A\u0631 \u0628\u0639\u062F\u060C \u0641\u0633\u062A\u064F\u062D\u0641\u0638 \u0647\u0630\u0647 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0646\u0635\u0627\u064B \u0635\u0631\u064A\u062D\u0627\u064B \u0645\u062B\u0644 \u0631\u0633\u0627\u0626\u0644\u0643\u0645\u0627 \u0627\u0644\u062D\u0627\u0644\u064A\u0629 \u062D\u062A\u0649 \u064A\u062D\u062F\u0651\u062B \u0647\u062F\u0631\u0647." : "\u062A\u064F\u062D\u0641\u0638 \u0646\u0635\u0627\u064B \u0635\u0631\u064A\u062D\u0627\u064B \u0645\u062B\u0644 \u0631\u0633\u0627\u0626\u0644 \u0647\u0630\u0647 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 (\u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0627\u062A \u0648\u0627\u0644\u0642\u0646\u0648\u0627\u062A \u063A\u064A\u0631 \u0645\u0634\u0641\u0651\u0631\u0629 \u0628\u0639\u062F)\u060C \u0648\u062A\u064F\u0633\u0644\u064E\u0651\u0645 \u0641\u064A \u0648\u0642\u062A\u0647\u0627 \u062D\u062A\u0649 \u0644\u0648 \u0643\u0627\u0646 \u0647\u0627\u062A\u0641\u0643 \u0645\u063A\u0644\u0642\u0627\u064B."}
    \u0625\u0646 \u063A\u0627\u062F\u0631\u062A \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0623\u0648 \u062D\u064F\u0638\u0631\u062A \u0642\u0628\u0644 \u0627\u0644\u0648\u0642\u062A \u0641\u0644\u0646 \u062A\u064F\u0631\u0633\u0644.</p>
    <div class="modal-actions">
      <button class="btn" id="m-close">\u0625\u0644\u063A\u0627\u0621</button>
      <button class="btn primary" id="sched-save">\u062C\u062F\u0648\u0644\u0629 \u0627\u0644\u0625\u0631\u0633\u0627\u0644</button>
    </div>`);
    $("#m-close").onclick = closeModal;
    wireQuickChips("sched");
    $("#sched-save").onclick = async () => {
      const text = $("#sched-text").value.trim();
      if (!text) return toast("\u0627\u0643\u062A\u0628 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0623\u0648\u0644\u0627\u064B");
      const when = readWhen("sched");
      if (!when) return;
      const btn = $("#sched-save");
      btn.disabled = true;
      let payload;
      try {
        payload = isDm ? await buildDmTextPayload(entry.partner, text) : { body: text, meta: {} };
      } catch (e) {
        btn.disabled = false;
        return toast("\u062A\u0639\u0630\u0651\u0631 \u062A\u0634\u0641\u064A\u0631 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632 \u2014 \u0644\u0645 \u062A\u064F\u062C\u062F\u0648\u0644 \u062D\u062A\u0649 \u0644\u0627 \u062A\u064F\u062D\u0641\u0638 \u0635\u0631\u064A\u062D\u0629");
      }
      const { error } = await sb.from("scheduled_messages").insert({
        owner_id: me.id,
        chat_id: entry.chat.id,
        kind: "message",
        body: payload.body,
        meta: payload.meta,
        reply_to: (replyTo == null ? void 0 : replyTo.id) || null,
        send_at: when.toISOString()
      });
      btn.disabled = false;
      if (error) return toast("\u062A\u0639\u0630\u0631\u062A \u0627\u0644\u062C\u062F\u0648\u0644\u0629: " + friendlyErr(error));
      if (composerInput.value.trim() === text) {
        composerInput.value = "";
        composerInput.dispatchEvent(new Event("input"));
      }
      replyTo = null;
      renderReplyBar();
      closeModal();
      loadScheduled();
      toast("\u23F0 \u062C\u064F\u062F\u0648\u0644\u062A \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u2014 " + fmtWhen(when));
    };
  }
  function reminderModal(prefill = "") {
    openModal(`<h3>\u{1F514} \u062A\u0630\u0643\u064A\u0631 \u0634\u062E\u0635\u064A</h3>
    <textarea id="rem-text" rows="3" maxlength="500" placeholder="\u0628\u0645\u0627\u0630\u0627 \u0623\u0630\u0643\u0651\u0631\u0643\u061F"
      style="width:100%;background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:12px;color:var(--text)">${esc(prefill)}</textarea>
    ${timePickerHtml("rem")}
    <p style="color:var(--muted);line-height:1.9">\u0627\u0644\u062A\u0630\u0643\u064A\u0631 \u0644\u0643 \u0648\u062D\u062F\u0643: \u064A\u0638\u0647\u0631 \u0641\u064A \u0647\u062F\u0631\u0647 \u0639\u0646\u062F \u062D\u0644\u0648\u0644 \u0648\u0642\u062A\u0647
    (\u0648\u0639\u0646\u062F \u0623\u0648\u0644 \u0641\u062A\u062D \u0644\u0644\u062A\u0637\u0628\u064A\u0642 \u0628\u0639\u062F\u0647 \u0625\u0646 \u0643\u0627\u0646 \u0645\u063A\u0644\u0642\u0627\u064B). \u0646\u0635\u0647 \u063A\u064A\u0631 \u0645\u0634\u0641\u0651\u0631 \u0637\u0631\u0641\u064A\u0627\u064B \u2014 \u064A\u0631\u0627\u0647 \u062D\u0633\u0627\u0628\u0643 \u0641\u0642\u0637\u060C
    \u0648\u0627\u0644\u062E\u0627\u062F\u0645 \u064A\u0633\u062A\u0637\u064A\u0639 \u0642\u0631\u0627\u0621\u062A\u0647 \u062A\u0642\u0646\u064A\u0627\u064B\u060C \u0641\u0644\u0627 \u062A\u0636\u0639 \u0641\u064A\u0647 \u0633\u0631\u0627\u064B.</p>
    <div class="modal-actions">
      <button class="btn" id="m-close">\u0625\u0644\u063A\u0627\u0621</button>
      <button class="btn primary" id="rem-save">\u062D\u0641\u0638 \u0627\u0644\u062A\u0630\u0643\u064A\u0631</button>
    </div>`);
    $("#m-close").onclick = closeModal;
    wireQuickChips("rem");
    $("#rem-save").onclick = async () => {
      const text = $("#rem-text").value.trim();
      if (!text) return toast("\u0627\u0643\u062A\u0628 \u0646\u0635 \u0627\u0644\u062A\u0630\u0643\u064A\u0631");
      const when = readWhen("rem");
      if (!when) return;
      const { error } = await sb.from("scheduled_messages").insert({
        owner_id: me.id,
        chat_id: (currentChat == null ? void 0 : currentChat.chat.id) || null,
        kind: "reminder",
        body: text,
        send_at: when.toISOString()
      });
      if (error) return toast("\u062A\u0639\u0630\u0631 \u062D\u0641\u0638 \u0627\u0644\u062A\u0630\u0643\u064A\u0631: " + friendlyErr(error));
      closeModal();
      loadScheduled();
      toast("\u{1F514} \u0633\u064A\u0635\u0644\u0643 \u0627\u0644\u062A\u0630\u0643\u064A\u0631 \u2014 " + fmtWhen(when));
    };
  }
  var _dispatching = false;
  async function dispatchDueScheduled() {
    if (!me || _dispatching) return;
    _dispatching = true;
    try {
      const { data: due } = await sb.from("scheduled_messages").select("*").eq("owner_id", me.id).in("status", ["pending", "due"]).lte("send_at", (/* @__PURE__ */ new Date()).toISOString()).order("send_at", { ascending: true }).limit(20);
      for (const s of due || []) {
        if (s.kind === "reminder") {
          const { data: claimed2 } = await sb.from("scheduled_messages").update({ status: "done", updated_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", s.id).in("status", ["pending", "due"]).select();
          if (claimed2 == null ? void 0 : claimed2.length) {
            toast("\u{1F514} \u062A\u0630\u0643\u064A\u0631: " + s.body.slice(0, 120));
            if (document.hidden && "Notification" in window && Notification.permission === "granted") {
              try {
                new Notification("\u{1F514} \u062A\u0630\u0643\u064A\u0631 \u0647\u062F\u0631\u0647", { body: s.body });
              } catch (e) {
              }
            }
          }
          continue;
        }
        if (Date.now() - new Date(s.send_at).getTime() < 9e4) continue;
        const { data: claimed } = await sb.from("scheduled_messages").update({ status: "sending", updated_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", s.id).eq("status", "pending").select();
        if (!(claimed == null ? void 0 : claimed.length)) continue;
        const entry = chats.find((c) => c.chat.id === s.chat_id);
        const sec = (entry == null ? void 0 : entry.chat.disappearing_seconds) || 0;
        const { data: msg, error } = await sb.from("messages").insert({
          chat_id: s.chat_id,
          sender_id: me.id,
          kind: "text",
          body: s.body,
          reply_to: s.reply_to || null,
          expires_at: sec ? new Date(Date.now() + sec * 1e3).toISOString() : null,
          meta: { ...s.meta || {}, scheduled: true, scheduled_for: s.send_at }
        }).select().single();
        if (error) {
          const network = /fetch|network/i.test(error.message || "");
          await sb.from("scheduled_messages").update({
            status: network ? "pending" : "failed",
            error: error.message,
            updated_at: (/* @__PURE__ */ new Date()).toISOString()
          }).eq("id", s.id);
          if (!network) toast("\u26A0\uFE0F \u062A\u0639\u0630\u0631 \u0625\u0631\u0633\u0627\u0644 \u0631\u0633\u0627\u0644\u0629 \u0645\u062C\u062F\u0648\u0644\u0629 \u2014 \u062A\u062C\u062F\u0647\u0627 \u0641\u064A \xAB\u0627\u0644\u0645\u062C\u062F\u0648\u0644\u0629 \u0648\u0627\u0644\u062A\u0630\u0643\u064A\u0631\u0627\u062A\xBB");
        } else {
          await sb.from("scheduled_messages").update({
            status: "sent",
            sent_message_id: msg.id,
            updated_at: (/* @__PURE__ */ new Date()).toISOString()
          }).eq("id", s.id);
          if ((currentChat == null ? void 0 : currentChat.chat.id) === s.chat_id) loadMessages();
          debounced("chats", loadChats);
        }
      }
      if ((due || []).length) loadScheduled();
    } catch (e) {
    } finally {
      _dispatching = false;
    }
  }
  function startScheduledLoop() {
    loadScheduled().then(dispatchDueScheduled);
    clearInterval(schedTimer);
    schedTimer = setInterval(dispatchDueScheduled, 3e4);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) dispatchDueScheduled();
    });
  }
  var TR_LANGS = {
    ar: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
    en: "English",
    fr: "Fran\xE7ais",
    es: "Espa\xF1ol",
    tr: "T\xFCrk\xE7e",
    ur: "\u0627\u0631\u062F\u0648",
    fa: "\u0641\u0627\u0631\u0633\u06CC",
    id: "Bahasa"
  };
  var detectLang = (t) => /[؀-ۿ]/.test(t) ? "ar" : "en";
  var translations = {};
  try {
    translations = JSON.parse(localStorage.getItem("hadrah-translations") || "{}");
  } catch (e) {
  }
  var shownTranslations = /* @__PURE__ */ new Set();
  function saveTranslation(msgId, text, lang) {
    translations[msgId] = { text, lang, at: Date.now() };
    const keys = Object.keys(translations);
    if (keys.length > 200)
      keys.sort((a, b) => translations[a].at - translations[b].at).slice(0, keys.length - 200).forEach((k) => delete translations[k]);
    try {
      localStorage.setItem("hadrah-translations", JSON.stringify(translations));
    } catch (e) {
    }
  }
  async function translateOnDevice(text, from, to) {
    var _a4, _b;
    if (!((_a4 = window.Translator) == null ? void 0 : _a4.availability)) return null;
    try {
      const avail = await window.Translator.availability(
        { sourceLanguage: from, targetLanguage: to }
      );
      if (avail !== "available") return null;
      const tr = await window.Translator.create(
        { sourceLanguage: from, targetLanguage: to }
      );
      const out = await tr.translate(text);
      try {
        (_b = tr.destroy) == null ? void 0 : _b.call(tr);
      } catch (e) {
      }
      return out || null;
    } catch (e) {
      return null;
    }
  }
  async function translateViaMyMemory(text, from, to) {
    var _a4;
    const chunks = [];
    let rest = text.slice(0, 4e3);
    while (rest.length > 450) {
      let cut = Math.max(
        rest.lastIndexOf(". ", 450),
        rest.lastIndexOf("\u061F", 450),
        rest.lastIndexOf(" ", 450)
      );
      if (cut < 100) cut = 450;
      chunks.push(rest.slice(0, cut + 1));
      rest = rest.slice(cut + 1);
    }
    if (rest.trim()) chunks.push(rest);
    const out = [];
    for (const chunk of chunks) {
      const url = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(chunk) + "&langpair=" + from + "|" + to;
      const r = await fetch(url);
      if (!r.ok) throw new Error("http-" + r.status);
      const d = await r.json();
      const t = ((_a4 = d == null ? void 0 : d.responseData) == null ? void 0 : _a4.translatedText) || "";
      if ((d == null ? void 0 : d.quotaFinished) || /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID/i.test(t) || String(d == null ? void 0 : d.responseStatus) !== "200")
        throw new Error("quota");
      out.push(t);
    }
    return out.join(" ");
  }
  function translateModal(m) {
    var _a4;
    const text = (m.kind === "text" ? msgText(m) : m.body || "").trim();
    if (!text || isE2eeMsg(m) && m._plain == null)
      return toast("\u0644\u0627 \u0646\u0635 \u0642\u0627\u0628\u0644\u0627\u064B \u0644\u0644\u062A\u0631\u062C\u0645\u0629 \u0641\u064A \u0647\u0630\u0647 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632");
    const from0 = detectLang(text);
    const uiLang = ((_a4 = me == null ? void 0 : me.settings) == null ? void 0 : _a4.language) === "en" ? "en" : "ar";
    const to0 = from0 === uiLang ? uiLang === "ar" ? "en" : "ar" : uiLang;
    const sel = (id, val) => `<select id="${id}" style="background:var(--surface2);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:9px">
    ${Object.entries(TR_LANGS).map(([k, v]) => `<option value="${k}" ${k === val ? "selected" : ""}>${v}</option>`).join("")}</select>`;
    openModal(`<h3>\u{1F310} \u062A\u0631\u062C\u0645\u0629 \u0627\u0644\u0631\u0633\u0627\u0644\u0629</h3>
    <p style="line-height:1.9;background:var(--surface2);border-radius:12px;padding:12px">${esc(text.slice(0, 600))}${text.length > 600 ? "\u2026" : ""}</p>
    <div style="display:flex;gap:10px;align-items:center;margin:12px 0">
      ${sel("tr-from", from0)}<span>\u2190</span>${sel("tr-to", to0)}</div>
    <p style="color:var(--muted);line-height:1.9" id="tr-privacy">
      ${isE2eeMsg(m) ? "\u{1F512}\u26A0\uFE0F \u0647\u0630\u0647 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 <b>\u0645\u0634\u0641\u0651\u0631\u0629 \u0637\u0631\u0641\u0627\u064B \u0644\u0637\u0631\u0641</b>. \u0625\u0646 \u0644\u0645 \u062A\u062A\u0648\u0641\u0631 \u062A\u0631\u062C\u0645\u0629 \u0639\u0644\u0649 \u0627\u0644\u062C\u0647\u0627\u0632\u060C \u0641\u0627\u0644\u062A\u0631\u062C\u0645\u0629 \u0627\u0644\u062E\u0627\u0631\u062C\u064A\u0629 \u062A\u0639\u0646\u064A \u0625\u0631\u0633\u0627\u0644 \u0646\u0635\u0647\u0627 \u0627\u0644\u0645\u0641\u0643\u0648\u0643 \u0625\u0644\u0649 \u062E\u062F\u0645\u0629 <b>MyMemory</b> \u0627\u0644\u0645\u062C\u0627\u0646\u064A\u0629 \u2014 \u0641\u062A\u062E\u0631\u062C \u0647\u0630\u0647 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0648\u062D\u062F\u0647\u0627 \u0645\u0646 \u062D\u0645\u0627\u064A\u0629 \u0627\u0644\u062A\u0634\u0641\u064A\u0631. \u0644\u0646 \u064A\u064F\u0631\u0633\u0644 \u0634\u064A\u0621 \u062F\u0648\u0646 \u0636\u063A\u0637\u0643 \u0632\u0631 \u0627\u0644\u0645\u0648\u0627\u0641\u0642\u0629." : "\u0625\u0646 \u0644\u0645 \u062A\u062A\u0648\u0641\u0631 \u062A\u0631\u062C\u0645\u0629 \u0639\u0644\u0649 \u0627\u0644\u062C\u0647\u0627\u0632\u060C \u0633\u064A\u064F\u0631\u0633\u0644 \u0646\u0635 \u0647\u0630\u0647 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0625\u0644\u0649 \u062E\u062F\u0645\u0629 <b>MyMemory</b> \u0627\u0644\u0645\u062C\u0627\u0646\u064A\u0629 \u0644\u0644\u062A\u0631\u062C\u0645\u0629 (\u062D\u0635\u062A\u0647\u0627 \u0627\u0644\u064A\u0648\u0645\u064A\u0629 \u0645\u062D\u062F\u0648\u062F\u0629 \u0648\u0642\u062F \u062A\u0631\u0641\u0636 \u0623\u062D\u064A\u0627\u0646\u0627\u064B). \u0644\u0646 \u064A\u064F\u0631\u0633\u0644 \u0634\u064A\u0621 \u062F\u0648\u0646 \u0636\u063A\u0637\u0643 \u0632\u0631 \u0627\u0644\u0645\u0648\u0627\u0641\u0642\u0629."}
      \u0627\u0644\u062A\u0631\u062C\u0645\u0629 \u062A\u064F\u062D\u0641\u0638 \u0639\u0644\u0649 \u0647\u0627\u062A\u0641\u0643 \u0641\u0642\u0637.</p>
    <p id="tr-error" class="error"></p>
    <div class="modal-actions">
      <button class="btn" id="m-close">\u0625\u0644\u063A\u0627\u0621</button>
      <button class="btn primary" id="tr-go">\u0623\u0648\u0627\u0641\u0642 \u2014 \u062A\u0631\u062C\u0645</button>
    </div>`);
    $("#m-close").onclick = closeModal;
    $("#tr-go").onclick = async () => {
      const from = $("#tr-from").value, to = $("#tr-to").value;
      if (from === to) return toast("\u0627\u062E\u062A\u0631 \u0644\u063A\u062A\u064A\u0646 \u0645\u062E\u062A\u0644\u0641\u062A\u064A\u0646");
      const btn = $("#tr-go");
      btn.disabled = true;
      btn.textContent = "\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u0631\u062C\u0645\u0629\u2026";
      try {
        let out = await translateOnDevice(text, from, to);
        const onDevice = !!out;
        if (!out) out = await translateViaMyMemory(text, from, to);
        saveTranslation(m.id, out, to);
        shownTranslations.add(m.id);
        closeModal();
        renderMessages();
        toast(onDevice ? "\u{1F310} \u062A\u064F\u0631\u062C\u0645\u062A \u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0643 \u2014 \u0644\u0645 \u064A\u063A\u0627\u062F\u0631 \u0627\u0644\u0646\u0635 \u0647\u0627\u062A\u0641\u0643" : "\u{1F310} \u062A\u064F\u0631\u062C\u0645\u062A \u0639\u0628\u0631 MyMemory");
      } catch (e) {
        btn.disabled = false;
        btn.textContent = "\u0623\u0648\u0627\u0641\u0642 \u2014 \u062A\u0631\u062C\u0645";
        $("#tr-error").textContent = e.message === "quota" ? "\u0648\u0635\u0644\u062A \u062E\u062F\u0645\u0629 \u0627\u0644\u062A\u0631\u062C\u0645\u0629 \u0627\u0644\u0645\u062C\u0627\u0646\u064A\u0629 \u062D\u062F\u0651\u0647\u0627 \u0627\u0644\u064A\u0648\u0645\u064A \u0623\u0648 \u0631\u0641\u0636\u062A \u0627\u0644\u0646\u0635 \u2014 \u062C\u0631\u0651\u0628 \u0644\u0627\u062D\u0642\u0627\u064B. \u0644\u0645 \u062A\u064F\u062D\u0641\u0638 \u0623\u064A \u062A\u0631\u062C\u0645\u0629." : "\u062A\u0639\u0630\u0631\u062A \u0627\u0644\u062A\u0631\u062C\u0645\u0629 \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0648\u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B.";
      }
    };
  }
  async function compressImageFile(file, maxDim = 1280, quality = 0.72) {
    var _a4;
    if (!lowData || !((_a4 = file == null ? void 0 : file.type) == null ? void 0 : _a4.startsWith("image/")) || /gif|svg/.test(file.type) || file.size <= 18e4) return file;
    try {
      let bmp = null;
      if (window.createImageBitmap) bmp = await createImageBitmap(file).catch(() => null);
      let w, h, draw;
      if (bmp) {
        w = bmp.width;
        h = bmp.height;
        draw = (ctx, cw, ch) => ctx.drawImage(bmp, 0, 0, cw, ch);
      } else {
        const url = URL.createObjectURL(file);
        const img = new Image();
        await new Promise((res, rej) => {
          img.onload = res;
          img.onerror = rej;
          img.src = url;
        });
        w = img.naturalWidth;
        h = img.naturalHeight;
        draw = (ctx, cw, ch) => ctx.drawImage(img, 0, 0, cw, ch);
        setTimeout(() => URL.revokeObjectURL(url), 1e3);
      }
      if (!w || !h) return file;
      const scale = Math.min(1, maxDim / Math.max(w, h));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(2, Math.round(w * scale));
      canvas.height = Math.max(2, Math.round(h * scale));
      draw(canvas.getContext("2d"), canvas.width, canvas.height);
      const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", quality));
      if (!blob || blob.size >= file.size * 0.9) return file;
      return new File(
        [blob],
        (file.name || "photo").replace(/\.[^.]+$/, "") + ".jpg",
        { type: "image/jpeg" }
      );
    } catch (e) {
      return file;
    }
  }
  async function setLowData(on) {
    lowData = on;
    localStorage.setItem("hadrah-lowdata", on ? "1" : "0");
    try {
      await saveProfileJson("settings", { data_saver: on });
    } catch (e) {
    }
    toast(on ? "\u{1F4F6} \u062A\u0648\u0641\u064A\u0631 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0645\u0641\u0639\u0651\u0644: \u0636\u063A\u0637 \u0642\u0628\u0644 \u0627\u0644\u0631\u0641\u0639\u060C \u062A\u0646\u0632\u064A\u0644 \u064A\u062F\u0648\u064A\u060C \u0644\u0627 \u062A\u0634\u063A\u064A\u0644 \u062A\u0644\u0642\u0627\u0626\u064A\u060C \u0645\u0643\u0627\u0644\u0645\u0627\u062A \u0623\u062E\u0641" : "\u0623\u064F\u0644\u063A\u064A \u062A\u0648\u0641\u064A\u0631 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A");
    renderSettings();
    loadChats();
    loadStatuses();
    if (currentChat) renderMessages();
  }
  async function loadChats() {
    const { data: members, error: membersErr } = await sb.from("chat_members").select("*, chats(*)").eq("user_id", me.id);
    if (membersErr || !members) {
      offlineSyncFailed = true;
      renderOfflineBanner();
      if (!chats.length) await restoreCachedChats();
      return;
    }
    renderOfflineBanner();
    const rows = (members || []).filter((m) => m.chats);
    const chatIds = rows.map((m) => m.chat_id);
    let others = [];
    if (chatIds.length) {
      const { data } = await sb.from("chat_members").select("*").in("chat_id", chatIds);
      others = data || [];
    }
    await getProfiles(others.map((o) => o.user_id));
    chats = await Promise.all(rows.map(async (m) => {
      var _a4;
      const { data: lastArr } = await sb.from("messages").select("*").eq("chat_id", m.chat_id).order("created_at", { ascending: false }).limit(1);
      const { count } = await sb.from("messages").select("id", { count: "exact", head: true }).eq("chat_id", m.chat_id).neq("sender_id", me.id).gt("created_at", m.last_read_at || "1970-01-01");
      const chatOthers = others.filter((o) => o.chat_id === m.chat_id && o.user_id !== me.id);
      return {
        chat: m.chats,
        member: m,
        others: chatOthers,
        partner: m.chats.type === "dm" ? profilesCache.get((_a4 = chatOthers[0]) == null ? void 0 : _a4.user_id) : null,
        last: (lastArr == null ? void 0 : lastArr[0]) || null,
        unread: count || 0
      };
    }));
    try {
      const ids = chats.filter((c) => c.chat.type !== "dm").map((c) => c.chat.id);
      if (ids.length) {
        const { data: counts } = await sb.rpc("chat_member_counts", { p_chats: ids });
        (counts || []).forEach((r) => {
          const e = chats.find((c) => c.chat.id === r.chat_id);
          if (e) e.memberCount = Number(r.member_count);
        });
      }
    } catch (e) {
    }
    await decryptMessages(chats.map((c) => c.last).filter(Boolean));
    chats.sort((a, b) => {
      var _a4, _b;
      return b.member.pinned - a.member.pinned || String(((_a4 = b.last) == null ? void 0 : _a4.created_at) || b.chat.created_at).localeCompare(String(((_b = a.last) == null ? void 0 : _b.created_at) || a.chat.created_at));
    });
    renderChatList();
    renderChips();
    cacheChatsSnapshot();
    cacheMediaUrls(chats.flatMap((e) => {
      var _a4, _b, _c, _d;
      return [
        (_a4 = e.partner) == null ? void 0 : _a4.avatar_url,
        e.chat.avatar_url,
        (_b = e.last) == null ? void 0 : _b.media_url,
        (_d = (_c = e.last) == null ? void 0 : _c.meta) == null ? void 0 : _d.poster_url
      ];
    }), 40);
    chats.forEach((e) => {
      if (e.unread > 0) markDelivered(e.chat.id);
    });
  }
  function chatTitle(entry) {
    var _a4, _b;
    return entry.chat.type === "dm" ? ((_a4 = entry.partner) == null ? void 0 : _a4.display_name) || ((_b = entry.partner) == null ? void 0 : _b.username) || "\u0645\u0633\u062A\u062E\u062F\u0645 \u0647\u062F\u0631\u0647" : entry.chat.name || "\u0628\u062F\u0648\u0646 \u0627\u0633\u0645";
  }
  function chatAvatar(entry) {
    if (entry.chat.type === "dm") return avatarHtml(entry.partner);
    return avatarHtml({ id: entry.chat.id, name: entry.chat.name, avatar_url: entry.chat.avatar_url });
  }
  function previewText(m) {
    var _a4, _b;
    if (!m) return "\u0627\u0628\u062F\u0623 \u0627\u0644\u0647\u062F\u0631\u0647\u2026";
    if (m.kind === "image") return "\u{1F4F7} \u0635\u0648\u0631\u0629";
    if (m.kind === "video") return "\u{1F3A5} \u0641\u064A\u062F\u064A\u0648";
    if (m.kind === "voice") return "\u{1F399}\uFE0F \u0631\u0633\u0627\u0644\u0629 \u0635\u0648\u062A\u064A\u0629";
    if (m.kind === "file") return "\u{1F4CE} " + (m.file_name || "\u0645\u0644\u0641");
    if (m.kind === "sticker") return "\u{1F3F7}\uFE0F \u0645\u0644\u0635\u0642 " + (m.body || "");
    if (m.kind === "gif") return "\u{1F39E}\uFE0F GIF " + (m.body || "");
    if (m.kind === "poll") return "\u{1F4CA} \u0627\u0633\u062A\u0637\u0644\u0627\u0639: " + (((_a4 = m.meta) == null ? void 0 : _a4.question) || m.body || "");
    if (m.kind === "event") return "\u{1F4C5} \u0645\u0646\u0627\u0633\u0628\u0629: " + (((_b = m.meta) == null ? void 0 : _b.title) || m.body || "");
    if (m.kind === "call") return "\u{1F4DE} \u0645\u0643\u0627\u0644\u0645\u0629";
    if (m.kind === "location") return "\u{1F4CD} \u0645\u0648\u0642\u0639 \u0645\u0628\u0627\u0634\u0631";
    return msgText(m);
  }
  async function restoreCachedChatLists() {
    const snap = await restoreOfflineSnapshot("chat-lists");
    if (!(snap == null ? void 0 : snap.chatLists)) return false;
    chatLists = snap.chatLists;
    listItems = new Map((snap.listItems || []).map(([k, v]) => [k, new Set(v)]));
    renderChips();
    return true;
  }
  async function loadChatLists() {
    if (!me) return false;
    const { data, error } = await sb.from("chat_lists").select("*").eq("user_id", me.id).order("created_at");
    if (error || !data) {
      offlineSyncFailed = true;
      renderOfflineBanner();
      await restoreCachedChatLists();
      return false;
    }
    chatLists = data || [];
    listItems = /* @__PURE__ */ new Map();
    if (chatLists.length) {
      const { data: items } = await sb.from("chat_list_items").select("*").in("list_id", chatLists.map((l) => l.id));
      (items || []).forEach((it) => {
        if (!listItems.has(it.list_id)) listItems.set(it.list_id, /* @__PURE__ */ new Set());
        listItems.get(it.list_id).add(it.chat_id);
      });
    }
    renderChips();
    cacheOfflineSnapshot("chat-lists", {
      chatLists,
      listItems: [...listItems.entries()].map(([k, v]) => [k, [...v]])
    });
    return true;
  }
  function renderChips() {
    const base = chats.filter((e) => !e.member.archived);
    const counts = {
      unread: base.filter((e) => e.unread > 0).length,
      fav: base.filter((e) => e.member.favorite).length,
      groups: base.filter((e) => e.chat.type === "group").length,
      channels: base.filter((e) => e.chat.type === "channel").length
    };
    const defs = [["all", "\u0627\u0644\u0643\u0644"], ["unread", "\u063A\u064A\u0631 \u0645\u0642\u0631\u0648\u0621\u0629"], ["fav", "\u0627\u0644\u0645\u0641\u0636\u0644\u0629"], ["groups", "\u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0627\u062A"], ["channels", "\u0627\u0644\u0642\u0646\u0648\u0627\u062A"]];
    $("#filter-chips").innerHTML = defs.map(([f, label]) => `<button data-filter="${f}" class="chip ${filter === f ? "active" : ""}">${label}${counts[f] ? ` (${counts[f]})` : ""}</button>`).join("") + chatLists.map((l) => {
      var _a4;
      return `<button data-filter="list:${l.id}" data-list-chip="${l.id}" class="chip ${filter === "list:" + l.id ? "active" : ""}">${esc(l.name)} (${((_a4 = listItems.get(l.id)) == null ? void 0 : _a4.size) || 0})</button>`;
    }).join("") + `<button data-filter="__newlist" class="chip" title="\u0642\u0627\u0626\u0645\u0629 \u062C\u062F\u064A\u062F\u0629">+</button>`;
    document.querySelectorAll("[data-list-chip]").forEach((el) => {
      let t;
      const del = async () => {
        const l = chatLists.find((x) => x.id === el.dataset.listChip);
        if (!l || !confirm(`\u062D\u0630\u0641 \u0642\u0627\u0626\u0645\u0629 \xAB${l.name}\xBB\u061F`)) return;
        await sb.from("chat_lists").delete().eq("id", l.id);
        if (filter === "list:" + l.id) filter = "all";
        await loadChatLists();
        renderChatList();
      };
      el.addEventListener("touchstart", () => {
        t = setTimeout(del, 600);
      }, { passive: true });
      el.addEventListener("touchend", () => clearTimeout(t));
      el.addEventListener("contextmenu", (ev) => {
        ev.preventDefault();
        del();
      });
    });
  }
  function createListModal(preselected = []) {
    openModal(`<h3>\u0642\u0627\u0626\u0645\u0629 \u062C\u062F\u064A\u062F\u0629</h3>
    <label>\u0627\u0633\u0645 \u0627\u0644\u0642\u0627\u0626\u0645\u0629 <input type="text" id="list-name" placeholder="\u0627\u0644\u0639\u0627\u0626\u0644\u0629 / \u0627\u0644\u0634\u063A\u0644\u2026"></label>
    <div class="strip-title" style="padding-inline:0">\u0627\u062E\u062A\u0631 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0627\u062A</div>
    <div style="max-height:40dvh;overflow:auto">${chats.map((e) => `
      <label class="check-row"><input type="checkbox" data-list-chat="${e.chat.id}" ${preselected.includes(e.chat.id) ? "checked" : ""}>
      ${chatAvatar(e)}<span class="row-main"><b>${esc(chatTitle(e))}</b></span></label>`).join("")}</div>
    <div class="modal-actions"><button class="btn primary" id="list-save">\u0625\u0646\u0634\u0627\u0621</button>
    <button class="btn" id="m-close">\u0625\u0644\u063A\u0627\u0621</button></div>`);
    $("#m-close").onclick = closeModal;
    $("#list-save").onclick = async () => {
      const name = $("#list-name").value.trim();
      if (!name) return toast("\u0627\u0643\u062A\u0628 \u0627\u0633\u0645 \u0627\u0644\u0642\u0627\u0626\u0645\u0629");
      const { data, error } = await sb.from("chat_lists").insert({ user_id: me.id, name }).select().single();
      if (error) return toast("\u062A\u0639\u0630\u0631: " + error.message);
      const picked = [...document.querySelectorAll("[data-list-chat]:checked")].map((x) => x.dataset.listChat);
      if (picked.length) await sb.from("chat_list_items").insert(picked.map((cid) => ({ list_id: data.id, chat_id: cid })));
      closeModal();
      await loadChatLists();
      filter = "list:" + data.id;
      renderChips();
      renderChatList();
      toast("\u0623\u064F\u0646\u0634\u0626\u062A \u0627\u0644\u0642\u0627\u0626\u0645\u0629");
    };
  }
  async function addToListModal(chatIds) {
    await loadChatLists();
    openModal(`<h3>\u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0642\u0627\u0626\u0645\u0629</h3>
    ${chatLists.map((l) => `<button class="pick-row" data-add-list="${l.id}">\u{1F4CB} ${esc(l.name)}</button>`).join("") || `<div class="empty">\u0644\u0627 \u0642\u0648\u0627\u0626\u0645 \u0628\u0639\u062F</div>`}
    <button class="pick-row" id="add-list-new">\u2795 \u0642\u0627\u0626\u0645\u0629 \u062C\u062F\u064A\u062F\u0629</button>
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    $("#add-list-new").onclick = () => createListModal(chatIds);
    document.querySelectorAll("[data-add-list]").forEach((b) => b.onclick = async () => {
      await sb.from("chat_list_items").upsert(chatIds.map((cid) => ({ list_id: b.dataset.addList, chat_id: cid })));
      closeModal();
      await loadChatLists();
      toast("\u0623\u064F\u0636\u064A\u0641\u062A \u0625\u0644\u0649 \u0627\u0644\u0642\u0627\u0626\u0645\u0629");
    });
  }
  function visibleChats() {
    let rows = chats.filter((e) => showArchived ? e.member.archived : !e.member.archived);
    if (filter === "unread") rows = rows.filter((e) => e.unread > 0);
    if (filter === "fav") rows = rows.filter((e) => e.member.favorite);
    if (filter === "groups") rows = rows.filter((e) => e.chat.type === "group");
    if (filter === "channels") rows = rows.filter((e) => e.chat.type === "channel");
    if (filter.startsWith("list:")) {
      const set = listItems.get(filter.slice(5)) || /* @__PURE__ */ new Set();
      rows = rows.filter((e) => set.has(e.chat.id));
    }
    if (searchQuery) rows = rows.filter((e) => chatTitle(e).toLowerCase().includes(searchQuery) || previewText(e.last).toLowerCase().includes(searchQuery));
    return rows;
  }
  function renderChatList() {
    assistantPreview();
    const list = $("#chat-list");
    renderChatSelectBar();
    const rows = visibleChats();
    if (!rows.length) {
      list.innerHTML = `<div class="empty">${showArchived ? "\u0644\u0627 \u0645\u062D\u0627\u062F\u062B\u0627\u062A \u0645\u0624\u0631\u0634\u0641\u0629" : filter !== "all" ? "\u0644\u0627 \u0645\u062D\u0627\u062F\u062B\u0627\u062A \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0641\u0644\u062A\u0631 \u0628\u0639\u062F." : "\u0644\u0627 \u0645\u062D\u0627\u062F\u062B\u0627\u062A \u0628\u0639\u062F.<br>\u0627\u0636\u063A\u0637 \u271A \u0648\u0627\u0628\u062F\u0623 \u0623\u0648\u0644 \u0647\u062F\u0631\u0647 \u0645\u0639 \u0635\u062F\u064A\u0642 \u0628\u0627\u0633\u0645 \u0645\u0633\u062A\u062E\u062F\u0645\u0647."}</div>`;
      return;
    }
    list.innerHTML = rows.map((e) => `
    <button class="chat-row ${selectedChats.has(e.chat.id) ? "selected" : ""}" data-chat="${e.chat.id}">
      ${chatSelectMode && selectedChats.has(e.chat.id) ? `<span class="checkmark">\u2713</span>` : `<span class="av-wrap">${chatAvatar(e)}<span class="presence-dot${e.chat.type === "dm" && isOnline(e.partner) ? "" : " hidden"}"></span></span>`}
      <span class="row-main">
        <b>${e.member.pinned ? "\u{1F4CC} " : ""}${e.member.locked ? "\u{1F512} " : ""}${esc(chatTitle(e))}</b>
        <small>${esc(previewText(e.last))}</small>
      </span>
      <span class="row-side">
        <span>${e.last ? fmtDay(e.last.created_at) : ""}</span>
        ${e.member.muted ? "<span>\u{1F507}</span>" : ""}
        ${e.unread ? `<span class="unread">${e.unread}</span>` : ""}
      </span>
    </button>`).join("");
    list.querySelectorAll("[data-chat]").forEach((el) => {
      el.addEventListener("click", () => {
        if (chatSelectMode) {
          selectedChats.has(el.dataset.chat) ? selectedChats.delete(el.dataset.chat) : selectedChats.add(el.dataset.chat);
          if (!selectedChats.size) chatSelectMode = false;
          renderChatList();
        } else openChat(el.dataset.chat);
      });
      let t;
      const long = () => {
        chatSelectMode = true;
        selectedChats.add(el.dataset.chat);
        renderChatList();
      };
      el.addEventListener("touchstart", () => {
        t = setTimeout(long, 550);
      }, { passive: true });
      el.addEventListener("touchend", () => clearTimeout(t));
      el.addEventListener("touchmove", () => clearTimeout(t), { passive: true });
      el.addEventListener("contextmenu", (ev) => {
        ev.preventDefault();
        long();
      });
    });
  }
  function exitChatSelect() {
    chatSelectMode = false;
    selectedChats.clear();
    renderChatList();
  }
  function renderChatSelectBar() {
    const bar = $("#chat-select-bar");
    if (!bar) return;
    if (!chatSelectMode) {
      bar.classList.add("hidden");
      bar.innerHTML = "";
      return;
    }
    bar.classList.remove("hidden");
    bar.innerHTML = `<button data-sel="back">\u2192</button><span class="cnt">${selectedChats.size} \u0645\u062D\u062F\u062F\u0629</span>
    <button data-sel="pin" title="\u062A\u062B\u0628\u064A\u062A">\u{1F4CC}</button>
    <button data-sel="delete" title="\u062D\u0630\u0641 / \u0645\u063A\u0627\u062F\u0631\u0629">\u{1F5D1}\uFE0F</button>
    <button data-sel="mute" title="\u0643\u062A\u0645">\u{1F507}</button>
    <button data-sel="archive" title="\u0623\u0631\u0634\u0641\u0629">\u{1F5C4}\uFE0F</button>
    <button data-sel="menu" title="\u0627\u0644\u0645\u0632\u064A\u062F">\u22EE</button>`;
    bar.querySelectorAll("[data-sel]").forEach((b) => b.onclick = async () => {
      const ids = [...selectedChats];
      const a = b.dataset.sel;
      if (a === "back") return exitChatSelect();
      if (a === "menu") return chatSelectionMenu(ids);
      if (a === "delete") {
        if (!confirm("\u062D\u0630\u0641/\u0645\u063A\u0627\u062F\u0631\u0629 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0627\u062A \u0627\u0644\u0645\u062D\u062F\u062F\u0629\u061F")) return;
        for (const id of ids) await sb.from("chat_members").delete().eq("chat_id", id).eq("user_id", me.id);
        exitChatSelect();
        await loadChats();
        return;
      }
      for (const id of ids) {
        const e = chats.find((c) => c.chat.id === id);
        if (!e) continue;
        if (a === "pin") await setMemberFlag(id, { pinned: !e.member.pinned });
        if (a === "mute") await setMemberFlag(id, { muted: !e.member.muted });
        if (a === "archive") await setMemberFlag(id, { archived: !e.member.archived });
      }
      exitChatSelect();
    });
  }
  async function hashPin(pin) {
    try {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("hadrah:" + pin));
      return [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("");
    } catch (e) {
      return "plain:" + pin;
    }
  }
  async function ensurePin() {
    if (localStorage.getItem("hadrah-pin-hash")) return true;
    const pin = prompt("\u0639\u064A\u0651\u0646 \u0631\u0645\u0632 PIN \u0644\u0642\u0641\u0644 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0627\u062A (\u0664 \u0623\u0631\u0642\u0627\u0645 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644):");
    if (!pin || pin.length < 4) {
      toast("\u0644\u0645 \u064A\u064F\u0639\u064A\u064E\u0651\u0646 \u0631\u0645\u0632");
      return false;
    }
    localStorage.setItem("hadrah-pin-hash", await hashPin(pin));
    return true;
  }
  async function verifyPin() {
    const stored = localStorage.getItem("hadrah-pin-hash");
    if (!stored) return true;
    const pin = prompt("\u{1F512} \u0645\u062D\u0627\u062F\u062B\u0629 \u0645\u0642\u0641\u0644\u0629 \u2014 \u0623\u062F\u062E\u0644 \u0631\u0645\u0632 PIN:");
    if (!pin) return false;
    if (await hashPin(pin) !== stored) {
      toast("\u0631\u0645\u0632 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D");
      return false;
    }
    return true;
  }
  function copyText(t, msg = "\u0646\u064F\u0633\u062E") {
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast(msg)).catch(() => prompt("\u0627\u0646\u0633\u062E:", t));
    else prompt("\u0627\u0646\u0633\u062E:", t);
  }
  function chatSelectionMenu(ids) {
    const entries = ids.map((id) => chats.find((c) => c.chat.id === id)).filter(Boolean);
    const single = entries.length === 1 ? entries[0] : null;
    const type = single == null ? void 0 : single.chat.type;
    let items = "";
    if (single && type === "dm") items = `
    <button class="pick-row" data-a="shortcut">\u{1F517} \u0627\u062E\u062A\u0635\u0627\u0631 (\u0646\u0633\u062E \u0631\u0627\u0628\u0637 \u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645)</button>
    <button class="pick-row" data-a="info">\u2139\uFE0F \u0645\u0639\u0644\u0648\u0645\u0627\u062A \u062C\u0647\u0629 \u0627\u0644\u0627\u062A\u0635\u0627\u0644</button>
    <button class="pick-row" data-a="unread">\u2709\uFE0F \u062A\u0639\u0644\u064A\u0645 \u0643\u063A\u064A\u0631 \u0645\u0642\u0631\u0648\u0621\u0629</button>
    <button class="pick-row" data-a="select-all">\u2611\uFE0F \u062A\u062D\u062F\u064A\u062F \u0627\u0644\u0643\u0644</button>
    <button class="pick-row" data-a="lock">${single.member.locked ? "\u{1F513} \u0625\u0644\u063A\u0627\u0621 \u0642\u0641\u0644 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629" : "\u{1F512} \u0642\u0641\u0644 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629"}</button>
    <button class="pick-row" data-a="fav">${single.member.favorite ? "\u0625\u0632\u0627\u0644\u0629 \u0645\u0646 \u0627\u0644\u0645\u0641\u0636\u0644\u0629" : "\u2B50 \u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0627\u0644\u0645\u0641\u0636\u0644\u0629"}</button>
    <button class="pick-row" data-a="tolist">\u{1F4CB} \u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0642\u0627\u0626\u0645\u0629</button>
    <button class="pick-row" data-a="clear">\u{1F9F9} \u0645\u0633\u062D \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629</button>
    <button class="pick-row" data-a="block">\u{1F6AB} \u062D\u0638\u0631</button>`;
    else if (single && type === "group") items = `
    <button class="pick-row" data-a="leave">\u{1F6AA} \u0645\u063A\u0627\u062F\u0631\u0629 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629</button>
    <button class="pick-row" data-a="shortcut">\u{1F517} \u0627\u062E\u062A\u0635\u0627\u0631 (\u0646\u0633\u062E \u0627\u0644\u0631\u0627\u0628\u0637)</button>
    <button class="pick-row" data-a="info">\u2139\uFE0F \u0645\u0639\u0644\u0648\u0645\u0627\u062A \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629</button>
    <button class="pick-row" data-a="read">\u2713 \u062A\u0639\u0644\u064A\u0645 \u0643\u0645\u0642\u0631\u0648\u0621\u0629</button>
    <button class="pick-row" data-a="select-all">\u2611\uFE0F \u062A\u062D\u062F\u064A\u062F \u0627\u0644\u0643\u0644</button>
    <button class="pick-row" data-a="lock">${single.member.locked ? "\u{1F513} \u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u0642\u0641\u0644" : "\u{1F512} \u0642\u0641\u0644 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629"}</button>
    <button class="pick-row" data-a="fav">${single.member.favorite ? "\u0625\u0632\u0627\u0644\u0629 \u0645\u0646 \u0627\u0644\u0645\u0641\u0636\u0644\u0629" : "\u2B50 \u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0627\u0644\u0645\u0641\u0636\u0644\u0629"}</button>
    <button class="pick-row" data-a="tolist">\u{1F4CB} \u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0642\u0627\u0626\u0645\u0629</button>
    <button class="pick-row" data-a="clear">\u{1F9F9} \u0645\u0633\u062D \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629</button>`;
    else if (single) items = `
    <button class="pick-row" data-a="leave">\u{1F6AA} \u0645\u063A\u0627\u062F\u0631\u0629</button>
    <button class="pick-row" data-a="info">\u2139\uFE0F \u0627\u0644\u0645\u0639\u0644\u0648\u0645\u0627\u062A</button>
    <button class="pick-row" data-a="tolist">\u{1F4CB} \u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0642\u0627\u0626\u0645\u0629</button>`;
    else items = `
    <button class="pick-row" data-a="read">\u2713 \u062A\u0639\u0644\u064A\u0645 \u0643\u0645\u0642\u0631\u0648\u0621\u0629</button>
    <button class="pick-row" data-a="select-all">\u2611\uFE0F \u062A\u062D\u062F\u064A\u062F \u0627\u0644\u0643\u0644</button>
    <button class="pick-row" data-a="tolist">\u{1F4CB} \u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0642\u0627\u0626\u0645\u0629</button>`;
    openModal(`<h3>${single ? esc(chatTitle(single)) : ids.length + " \u0645\u062D\u0627\u062F\u062B\u0629"}</h3>${items}
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    $("#modal-card").querySelectorAll("[data-a]").forEach((b) => b.onclick = async () => {
      var _a4;
      const a = b.dataset.a;
      closeModal();
      if (a === "select-all") {
        visibleChats().forEach((e) => selectedChats.add(e.chat.id));
        chatSelectMode = true;
        renderChatList();
      }
      if (a === "tolist") addToListModal(ids);
      if (!single) {
        if (a === "read") {
          for (const e of entries) await markRead(e);
          exitChatSelect();
        }
        return;
      }
      const id = single.chat.id;
      if (a === "shortcut") copyText(single.chat.type === "dm" ? `${location.origin}${location.pathname}#@${((_a4 = single.partner) == null ? void 0 : _a4.username) || ""}` : `${location.origin}${location.pathname}#chat/${id}`, "\u0646\u064F\u0633\u062E \u0627\u0644\u0627\u062E\u062A\u0635\u0627\u0631");
      if (a === "info") chatInfoModal(single);
      if (a === "unread") {
        await setMemberFlag(id, { last_read_at: (/* @__PURE__ */ new Date(0)).toISOString() });
        single.unread = Math.max(1, single.unread);
        renderChatList();
      }
      if (a === "read") {
        await markRead(single);
        renderChatList();
      }
      if (a === "fav") await setMemberFlag(id, { favorite: !single.member.favorite });
      if (a === "clear") {
        await setMemberFlag(id, { cleared_at: (/* @__PURE__ */ new Date()).toISOString() });
        toast("\u0645\u064F\u0633\u062D\u062A \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0639\u0646\u062F\u0643");
      }
      if (a === "lock") {
        if (!single.member.locked && !await ensurePin()) return;
        await setMemberFlag(id, { locked: !single.member.locked });
        toast(single.member.locked ? "\u{1F512} \u0642\u064F\u0641\u0644\u062A \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629" : "\u{1F513} \u0623\u064F\u0644\u063A\u064A \u0627\u0644\u0642\u0641\u0644");
      }
      if (a === "block" && single.partner) {
        await sb.from("blocks").upsert({ blocker_id: me.id, blocked_id: single.partner.id });
        toast("\u062A\u0645 \u062D\u0638\u0631 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645");
      }
      if (a === "leave") {
        if (!confirm("\u0645\u063A\u0627\u062F\u0631\u0629 \u0647\u0630\u0647 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629\u061F")) return;
        await sb.from("chat_members").delete().eq("chat_id", id).eq("user_id", me.id);
        exitChatSelect();
        await loadChats();
      }
      if (a !== "select-all" && a !== "tolist") exitChatSelect();
    });
  }
  async function setMemberFlag(chatId, patch) {
    await sb.from("chat_members").update(patch).eq("chat_id", chatId).eq("user_id", me.id);
    const e = chats.find((c) => c.chat.id === chatId);
    if (e) Object.assign(e.member, patch);
    renderChatList();
  }
  async function markRead(entry) {
    var _a4, _b;
    try {
      (_b = (_a4 = window.HadrahPush) == null ? void 0 : _a4.clearChatNotification) == null ? void 0 : _b.call(_a4, entry.chat.id);
    } catch (e) {
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    entry.member.last_read_at = now;
    entry.member.last_delivered_at = now;
    entry.unread = 0;
    await sb.from("chat_members").update({ last_read_at: now, last_delivered_at: now }).eq("chat_id", entry.chat.id).eq("user_id", me.id);
  }
  var _deliveredAt = {};
  async function markDelivered(chatId) {
    const now = Date.now();
    if (_deliveredAt[chatId] && now - _deliveredAt[chatId] < 5e3) return;
    _deliveredAt[chatId] = now;
    const iso = new Date(now).toISOString();
    const e = chats.find((c) => c.chat.id === chatId);
    if (e) e.member.last_delivered_at = iso;
    try {
      await sb.from("chat_members").update({ last_delivered_at: iso }).eq("chat_id", chatId).eq("user_id", me.id);
    } catch (e2) {
    }
  }
  function onMemberUpdate(row) {
    if (!row || row.user_id === me.id) return;
    let touched = false;
    chats.forEach((e) => {
      if (e.chat.id !== row.chat_id) return;
      const o = e.others.find((x) => x.user_id === row.user_id);
      if (o) {
        Object.assign(o, row);
        touched = true;
      }
    });
    if ((currentChat == null ? void 0 : currentChat.chat.id) === row.chat_id) {
      const o = currentChat.others.find((x) => x.user_id === row.user_id);
      if (o) Object.assign(o, row);
      else currentChat.others.push(row);
      renderMessages();
      touched = true;
    }
    if (touched) renderChatList();
  }
  $("#filter-chips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]");
    if (!b) return;
    if (b.dataset.filter === "__newlist") return createListModal();
    filter = b.dataset.filter;
    showArchived = false;
    renderChips();
    renderChatList();
  });
  $("#chat-search").addEventListener("input", (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderChatList();
  });
  $("#chat-search").addEventListener("focus", () => openSearchOverlay());
  $("#btn-search-open").addEventListener("click", () => openSearchOverlay());
  $("#btn-menu").addEventListener("click", () => $("#main-menu").classList.toggle("hidden"));
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#btn-menu") && !e.target.closest("#main-menu"))
      $("#main-menu").classList.add("hidden");
    if (!e.target.closest("#chat-menu-btn") && !e.target.closest("#chat-menu"))
      $("#chat-menu").classList.add("hidden");
  });
  $("#main-menu").addEventListener("click", async (e) => {
    const act = e.target.dataset.act;
    $("#main-menu").classList.add("hidden");
    if (act === "new-group") createGroupModal("group");
    if (act === "new-community") createGroupModal("community");
    if (act === "new-channel") createGroupModal("channel");
    if (act === "broadcast") broadcastModal();
    if (act === "linked") linkedDevicesModal();
    if (act === "archived") {
      showArchived = !showArchived;
      renderChatList();
      toast(showArchived ? "\u0627\u0644\u0645\u0624\u0631\u0634\u0641\u0629" : "\u0627\u0644\u062F\u0631\u062F\u0634\u0627\u062A");
    }
    if (act === "settings") {
      settingsView = "main";
      switchPane("settings");
    }
    if (act === "read-all") {
      for (const c of chats) await markRead(c);
      renderChatList();
      renderChips();
      toast("\u0642\u064F\u0631\u0626 \u0627\u0644\u0643\u0644");
    }
    if (act === "starred") starredModal();
  });
  function linkedDevicesModal() {
    openModal(`<h3>\u0627\u0644\u0623\u062C\u0647\u0632\u0629 \u0627\u0644\u0645\u0631\u062A\u0628\u0637\u0629</h3>
    <p style="line-height:1.9;color:var(--muted)">\u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629 \u0628\u0639\u062F \u0641\u064A \u0647\u062F\u0631\u0647. \u062D\u0633\u0627\u0628\u0643 \u064A\u0639\u0645\u0644 \u062D\u0627\u0644\u064A\u0627\u064B \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632/\u0627\u0644\u0645\u062A\u0635\u0641\u062D \u0641\u0642\u0637\u060C
    \u0648\u0631\u0628\u0637 \u062C\u0647\u0627\u0632 \u0622\u062E\u0631 \u064A\u062D\u062A\u0627\u062C \u062C\u0644\u0633\u0627\u062A \u0645\u062A\u0639\u062F\u062F\u0629 \u0648\u0645\u0632\u0627\u0645\u0646\u0629 \u0645\u0641\u0627\u062A\u064A\u062D \u2014 \u0644\u0645 \u062A\u064F\u0628\u0646\u064E \u0628\u0639\u062F\u060C \u0641\u0644\u0646 \u0646\u062F\u0651\u0639\u064A \u0623\u0646\u0647\u0627 \u062A\u0639\u0645\u0644.
    \u064A\u0645\u0643\u0646\u0643 \u0641\u062A\u062D \u0647\u062F\u0631\u0647 \u0645\u0646 \u0645\u062A\u0635\u0641\u062D \u0622\u062E\u0631 \u0648\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u0627\u0633\u0645 \u0645\u0633\u062A\u062E\u062F\u0645\u0643 \u0648\u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631\u0643\u060C \u0648\u0633\u062A\u0638\u0647\u0631 \u0645\u062D\u0627\u062F\u062B\u0627\u062A\u0643 \u0645\u0646 \u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A.</p>
    <div class="modal-actions"><button class="btn primary" id="m-close">\u0641\u0647\u0645\u062A</button></div>`);
    $("#m-close").onclick = closeModal;
  }
  var assistantMsgs = null;
  var assistantBusy = false;
  var assistantPreviewDone = false;
  var ASSISTANT_SUGGESTIONS = [
    "\u0644\u0645\u0627\u0630\u0627 \u0627\u0644\u0633\u0645\u0627\u0621 \u0632\u0631\u0642\u0627\u0621\u061F",
    "\u0645\u0627 \u0645\u0639\u0646\u0649 \u0627\u0644\u0633\u0639\u0627\u062F\u0629 \u0628\u0631\u0623\u064A \u0627\u0644\u0641\u0644\u0627\u0633\u0641\u0629\u061F",
    "\u0627\u0634\u0631\u062D \u0644\u064A \u0627\u0644\u062B\u0642\u0648\u0628 \u0627\u0644\u0633\u0648\u062F\u0627\u0621 \u0628\u0628\u0633\u0627\u0637\u0629",
    "\u0623\u0639\u0637\u0646\u064A \u0646\u0635\u064A\u062D\u0629 \u0644\u062A\u0646\u0638\u064A\u0645 \u064A\u0648\u0645\u064A"
  ];
  function assistantRowPreview(text) {
    const sub = $("#assistant-row-sub");
    if (sub && text) sub.textContent = text.slice(0, 60);
  }
  async function assistantPreview() {
    if (assistantPreviewDone || !sb || !me) return;
    assistantPreviewDone = true;
    try {
      const { data } = await sb.from("assistant_messages").select("body").eq("user_id", me.id).order("created_at", { ascending: false }).limit(1);
      if (data && data[0]) assistantRowPreview(data[0].body);
    } catch (e) {
    }
  }
  function assistantTextHtml(text) {
    return esc(text).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
  }
  function renderAssistant() {
    const box = $("#assistant-messages");
    if (!box) return;
    if (!assistantMsgs || !assistantMsgs.length) {
      box.innerHTML = `<div class="assistant-welcome">
      <span class="avatar meta-avatar">\u0647</span>
      <b style="color:var(--text)">\u0623\u0647\u0644\u0627\u064B \u0628\u0643\u060C \u0623\u0646\u0627 \u0645\u0633\u0627\u0639\u062F \u0647\u062F\u0631\u0647 \u2728</b><br>
      \u0627\u0633\u0623\u0644\u0646\u064A \u0639\u0646 \u0623\u064A \u0634\u064A\u0621 \u0639\u0627\u0645 \u0623\u0648 \u0639\u0644\u0645\u064A \u0623\u0648 \u0641\u0644\u0633\u0641\u064A\u060C \u0623\u0648 \u062F\u0631\u062F\u0634 \u0645\u0639\u064A.
      \u0623\u0646\u0627 \u0645\u0633\u0627\u0639\u062F \u0646\u0635\u064A \u0641\u0642\u0637 \u2014 \u0644\u0627 \u0623\u0646\u0634\u0626 \u0635\u0648\u0631\u0627\u064B \u0648\u0644\u0627 \u0623\u0643\u062A\u0628 \u0623\u0643\u0648\u0627\u062F\u0627\u064B.
      <div class="assistant-chips">${ASSISTANT_SUGGESTIONS.map((q) => `<button data-asug="${esc(q)}">${esc(q)}</button>`).join("")}</div>
    </div>`;
      box.querySelectorAll("[data-asug]").forEach((b) => b.onclick = () => sendAssistant(b.dataset.asug));
      return;
    }
    box.innerHTML = assistantMsgs.filter((m) => m.role !== "assistant" || m.body).map((m) => {
      const sources = Array.isArray(m.sources) && m.sources.length ? `<span class="assistant-sources">\u0627\u0644\u0645\u0635\u0627\u062F\u0631:<br>${m.sources.map((src, i) => `[${i + 1}] <a href="${esc(src.url)}" target="_blank" rel="noopener noreferrer">${esc(src.title || src.url)}</a>`).join("<br>")}</span>` : "";
      return `<div class="msg ${m.role === "user" ? "out" : "in"}">${assistantTextHtml(m.body)}${sources}
      <span class="meta">${m.created_at ? fmtTime(m.created_at) : ""}</span></div>`;
    }).join("") + (assistantBusy ? `<div class="assistant-typing">\u0645\u0633\u0627\u0639\u062F \u0647\u062F\u0631\u0647 \u064A\u0643\u062A\u0628\u2026</div>` : "");
    box.scrollTop = box.scrollHeight;
  }
  async function loadAssistantHistory() {
    if (!sb || !me) {
      assistantMsgs = [];
      return;
    }
    const { data, error } = await sb.from("assistant_messages").select("role,body,sources,created_at").eq("user_id", me.id).order("created_at", { ascending: false }).limit(100);
    assistantMsgs = error ? [] : (data || []).reverse();
    if (assistantMsgs.length)
      assistantRowPreview(assistantMsgs[assistantMsgs.length - 1].body);
  }
  var assistantCloseTimer = null;
  async function openAssistant(prefill = "", autoSend = false) {
    if (!me) return toast("\u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0623\u0648\u0644\u0627\u064B");
    const view = $("#view-assistant");
    clearTimeout(assistantCloseTimer);
    view.classList.remove("hidden");
    requestAnimationFrame(() => view.classList.add("open"));
    if (assistantMsgs === null) {
      $("#assistant-messages").innerHTML = `<div class="empty">\u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u0645\u062D\u0627\u062F\u062B\u062A\u0643 \u0645\u0639 \u0627\u0644\u0645\u0633\u0627\u0639\u062F\u2026</div>`;
      await loadAssistantHistory();
    }
    renderAssistant();
    const input = $("#assistant-input");
    if (prefill && autoSend) {
      sendAssistant(prefill);
      return;
    }
    if (prefill) input.value = prefill.slice(0, 2e3);
    input.focus();
  }
  function closeAssistant() {
    var _a4;
    const view = $("#view-assistant");
    view.classList.remove("open");
    (_a4 = $("#assistant-input")) == null ? void 0 : _a4.blur();
    $("#view-main").classList.remove("hidden");
    clearTimeout(assistantCloseTimer);
    assistantCloseTimer = setTimeout(
      () => view.classList.add("hidden"),
      reducedMotion() ? 0 : 300
    );
  }
  async function sendAssistant(raw) {
    const text = String(raw || "").trim();
    if (!text || assistantBusy || !sb || !me) return;
    if (text.length > 2e3) return toast("\u0631\u0633\u0627\u0644\u062A\u0643 \u0637\u0648\u064A\u0644\u0629 \u2014 \u0627\u0644\u062D\u062F 2000 \u062D\u0631\u0641");
    assistantBusy = true;
    $("#assistant-send").disabled = true;
    if (!assistantMsgs) assistantMsgs = [];
    assistantMsgs.push({ role: "user", body: text, created_at: (/* @__PURE__ */ new Date()).toISOString() });
    renderAssistant();
    let reply = null, sources = [], remaining = null;
    const draft = {
      role: "assistant",
      body: "",
      sources: [],
      created_at: (/* @__PURE__ */ new Date()).toISOString()
    };
    let streamed = false;
    try {
      const { data: { session } } = await sb.auth.getSession();
      const res = await fetch(SUPABASE_URL + "/functions/v1/hadrah-assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
          Authorization: "Bearer " + (session ? session.access_token : SUPABASE_ANON_KEY)
        },
        body: JSON.stringify({ message: text, stream: true })
      });
      const ctype = res.headers.get("Content-Type") || "";
      if (res.ok && ctype.includes("text/event-stream") && res.body) {
        assistantMsgs.push(draft);
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = "", lastRender = 0;
        for (; ; ) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          let idx;
          while ((idx = buf.indexOf("\n\n")) >= 0) {
            const event = buf.slice(0, idx);
            buf = buf.slice(idx + 2);
            for (const line of event.split("\n")) {
              if (!line.startsWith("data:")) continue;
              let obj = null;
              try {
                obj = JSON.parse(line.slice(5).trim());
              } catch (e) {
              }
              if (!obj) continue;
              if (obj.delta) {
                draft.body += obj.delta;
                streamed = true;
              }
              if (obj.done) {
                sources = obj.sources || [];
                remaining = typeof obj.remaining === "number" ? obj.remaining : null;
              }
              if (obj.error && obj.message && !draft.body) reply = obj.message;
            }
          }
          const now = Date.now();
          if (draft.body && now - lastRender > 80) {
            lastRender = now;
            renderAssistant();
          }
        }
        if (draft.body) reply = draft.body;
      } else {
        let data = null;
        try {
          data = await res.json();
        } catch (e) {
        }
        if (data && data.reply) {
          reply = data.reply;
          sources = data.sources || [];
          remaining = typeof data.remaining === "number" ? data.remaining : null;
        } else if (data && data.message) {
          reply = data.message;
        }
      }
    } catch (e) {
      if (!streamed)
        reply = "\u0644\u0627 \u0627\u062A\u0635\u0627\u0644 \u0628\u0627\u0644\u0625\u0646\u062A\u0631\u0646\u062A \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646 \u0634\u0628\u0643\u062A\u0643 \u0648\u062C\u0631\u0651\u0628 \u0645\u0646 \u062C\u062F\u064A\u062F \u{1F33F}";
      else if (draft.body) reply = draft.body;
    }
    if (!reply) reply = "\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0645\u0633\u0627\u0639\u062F \u0647\u062F\u0631\u0647 \u0627\u0644\u0622\u0646 \u2014 \u062C\u0631\u0651\u0628 \u0628\u0639\u062F \u0642\u0644\u064A\u0644 \u{1F33F}";
    assistantBusy = false;
    $("#assistant-send").disabled = false;
    if (assistantMsgs[assistantMsgs.length - 1] === draft) {
      draft.body = reply;
      draft.sources = sources;
    } else {
      assistantMsgs.push({
        role: "assistant",
        body: reply,
        sources,
        created_at: (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    assistantRowPreview(reply);
    if (remaining !== null)
      $("#assistant-subtitle").textContent = `\u0645\u0633\u0627\u0639\u062F \u0646\u0635\u064A \u2014 \u062A\u0628\u0642\u0651\u0649 \u0644\u0643 ${remaining} \u0631\u0633\u0627\u0644\u0629 \u0627\u0644\u064A\u0648\u0645`;
    renderAssistant();
  }
  $("#assistant-row").addEventListener("click", () => openAssistant());
  $("#assistant-back").addEventListener("click", closeAssistant);
  $("#assistant-composer").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#assistant-input");
    const text = input.value;
    input.value = "";
    sendAssistant(text);
  });
  $("#assistant-menu-btn").addEventListener("click", () => {
    openModal(`<h3>\u0645\u0633\u0627\u0639\u062F \u0647\u062F\u0631\u0647 \u2728</h3>
    <p style="line-height:1.9;color:var(--muted)">\u0645\u0633\u0627\u0639\u062F \u0646\u0635\u064A \u0644\u0644\u0623\u0633\u0626\u0644\u0629 \u0627\u0644\u0639\u0627\u0645\u0629
    \u0648\u0627\u0644\u0639\u0644\u0645\u064A\u0629 \u0648\u0627\u0644\u0641\u0644\u0633\u0641\u064A\u0629 \u0648\u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u2014 \u0644\u0627 \u064A\u0646\u0634\u0626 \u0635\u0648\u0631\u0627\u064B \u0648\u0644\u0627 \u064A\u0643\u062A\u0628 \u0623\u0643\u0648\u0627\u062F\u0627\u064B.
    \u062A\u0627\u0631\u064A\u062E\u0643 \u0645\u0639\u0647 \u062E\u0627\u0635 \u0628\u062D\u0633\u0627\u0628\u0643\u060C \u0648\u062D\u062F\u0651\u0643 25 \u0631\u0633\u0627\u0644\u0629 \u0641\u064A \u0627\u0644\u064A\u0648\u0645.</p>
    <button class="pick-row" id="assistant-clear">\u{1F5D1}\uFE0F \u062D\u0630\u0641 \u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0645\u0639 \u0627\u0644\u0645\u0633\u0627\u0639\u062F</button>
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    $("#assistant-clear").onclick = async () => {
      if (!confirm("\u062D\u0630\u0641 \u0643\u0644 \u062A\u0627\u0631\u064A\u062E\u0643 \u0645\u0639 \u0645\u0633\u0627\u0639\u062F \u0647\u062F\u0631\u0647\u061F \u0644\u0627 \u064A\u0645\u0643\u0646 \u0627\u0644\u062A\u0631\u0627\u062C\u0639.")) return;
      const { error } = await sb.from("assistant_messages").delete().eq("user_id", me.id);
      closeModal();
      if (error) return toast("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062D\u0630\u0641: " + friendlyErr(error));
      assistantMsgs = [];
      assistantRowPreview("\u0627\u0633\u0623\u0644\u0646\u064A \u0623\u064A \u0633\u0624\u0627\u0644 \u2014 \u0645\u062D\u0627\u062F\u062B\u0629 \u0646\u0635\u064A\u0629");
      renderAssistant();
      toast("\u062D\u064F\u0630\u0641 \u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0645\u0633\u0627\u0639\u062F");
    };
  });
  var PANE_ORDER = ["chats", "status", "reels", "communities", "calls", "settings"];
  var reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isRtl = () => document.documentElement.dir !== "ltr";
  var fwdSign = () => isRtl() ? 1 : -1;
  var paneIndex = 0;
  function setTrack(fracIndex, animate) {
    fracIndex = Math.max(0, Math.min(PANE_ORDER.length - 1, fracIndex));
    const track = $("#panes");
    track.classList.toggle("animating", !!animate && !reducedMotion());
    track.style.transform = `translateX(calc(${fwdSign() * fracIndex * 100}%))`;
    const pill = $("#nav-pill");
    if (pill) {
      pill.classList.toggle("animating", !!animate && !reducedMotion());
      pill.style.transform = `translateX(${fwdSign() * -fracIndex * 100}%)`;
    }
  }
  var paneVisTimer = null;
  function switchPane(name) {
    const idx = PANE_ORDER.indexOf(name);
    if (idx < 0) return;
    paneIndex = idx;
    currentPane = name;
    PANE_ORDER.forEach((p, i) => {
      const el = $("#pane-" + p);
      if (!el) return;
      el.classList.remove("hidden");
      el.classList.toggle("pane-off", Math.abs(i - idx) > 1);
      el.setAttribute("aria-hidden", i === idx ? "false" : "true");
      if ("inert" in el) el.inert = i !== idx;
    });
    clearTimeout(paneVisTimer);
    paneVisTimer = setTimeout(() => {
      PANE_ORDER.forEach((p, i) => {
        const el = $("#pane-" + p);
        if (el) el.classList.toggle("pane-off", i !== paneIndex);
      });
    }, 320);
    document.querySelectorAll("#bottom-nav button[data-pane]").forEach((b) => b.classList.toggle("active", b.dataset.pane === name));
    setTrack(idx, true);
    if (name === "communities") loadChannels();
    if (name === "settings") renderSettings();
  }
  $("#bottom-nav").addEventListener("click", (e) => {
    const b = e.target.closest("[data-pane]");
    if (b) return switchPane(b.dataset.pane);
    if (e.target.closest("#nav-friends")) openFriendSearch();
  });
  PANE_ORDER.forEach((p, i) => {
    const el = $("#pane-" + p);
    if (el) {
      el.classList.remove("hidden");
      el.classList.toggle("pane-off", i !== 0);
      if ("inert" in el) el.inert = i !== 0;
    }
  });
  setTrack(0, false);
  window.addEventListener("resize", () => setTrack(paneIndex, false));
  (function initPaneSwipe() {
    const track = $("#panes");
    let drag = null, suppressClick = false;
    track.addEventListener("click", (e) => {
      if (suppressClick) {
        e.stopPropagation();
        e.preventDefault();
        suppressClick = false;
      }
    }, true);
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (!$("#modal").classList.contains("hidden")) return;
      if (!$("#search-overlay").classList.contains("hidden")) return;
      if (e.target.closest("input,textarea,select,[contenteditable],#notes-strip,#filter-chips,.menu,#fab-new,input[type=range],.rl-rail,.rl-info,.rl-header")) return;
      PANE_ORDER.forEach((p, i) => {
        var _a4;
        if (Math.abs(i - paneIndex) <= 1) (_a4 = $("#pane-" + p)) == null ? void 0 : _a4.classList.remove("pane-off");
      });
      drag = {
        id: e.pointerId,
        x0: e.clientX,
        y0: e.clientY,
        dx: 0,
        t0: performance.now(),
        locked: false,
        dead: false,
        samples: []
      };
    });
    track.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id || drag.dead) return;
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.locked) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (Math.abs(dy) > Math.abs(dx) * 1.2) {
          drag.dead = true;
          return;
        }
        drag.locked = true;
        try {
          track.setPointerCapture(e.pointerId);
        } catch (e2) {
        }
      }
      drag.dx = dx;
      drag.samples.push([performance.now(), dx]);
      if (drag.samples.length > 6) drag.samples.shift();
      const w = track.clientWidth || 1;
      let frac = paneIndex + fwdSign() * dx / w;
      frac = Math.max(0, Math.min(PANE_ORDER.length - 1, frac));
      setTrack(frac, false);
      e.preventDefault();
    }, { passive: false });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      if (!d.locked) return;
      suppressClick = true;
      setTimeout(() => {
        suppressClick = false;
      }, 350);
      const w = track.clientWidth || 1;
      let vel = 0;
      if (d.samples.length > 1) {
        const [t1, x1] = d.samples[0], [t2, x2] = d.samples[d.samples.length - 1];
        if (t2 > t1) vel = (x2 - x1) / (t2 - t1);
      }
      const fwd = fwdSign() * d.dx;
      const fwdVel = fwdSign() * vel;
      let target = paneIndex;
      if (fwd > w * 0.22 || fwdVel > 0.45) target = paneIndex + 1;
      else if (fwd < -w * 0.22 || fwdVel < -0.45) target = paneIndex - 1;
      target = Math.max(0, Math.min(PANE_ORDER.length - 1, target));
      switchPane(PANE_ORDER[target]);
    };
    track.addEventListener("pointerup", end);
    track.addEventListener("pointercancel", end);
  })();
  var _btnComm = $("#btn-new-community");
  if (_btnComm) _btnComm.addEventListener("click", () => createGroupModal("community"));
  var _a3;
  (_a3 = $("#nearby-room-row")) == null ? void 0 : _a3.addEventListener("click", () => offlineChatModal());
  $("#fab-new").addEventListener("click", () => {
    openModal(`<h3>\u0645\u062D\u0627\u062F\u062B\u0629 \u062C\u062F\u064A\u062F\u0629</h3>
    <label>\u0627\u0628\u062D\u062B \u0628\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645
      <input type="text" id="user-search" dir="ltr" placeholder="username">
    </label>
    <div id="user-results"></div>
    <div class="modal-actions">
      <button class="btn" id="m-group">\u{1F465} \u0645\u062C\u0645\u0648\u0639\u0629</button>
      <button class="btn" id="m-offline">\u{1F4E1} \u0628\u0644\u0627 \u0625\u0646\u062A\u0631\u0646\u062A</button>
      <button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button>
    </div>`);
    $("#m-close").onclick = closeModal;
    $("#m-group").onclick = () => createGroupModal("group");
    $("#m-offline").onclick = () => offlineChatModal();
    const input = $("#user-search");
    input.focus();
    let searchSeq2 = 0;
    input.addEventListener("input", async () => {
      const q = input.value.trim();
      const seq = ++searchSeq2;
      if (q.replace(/^@/, "").length < 2) {
        $("#user-results").innerHTML = "";
        return;
      }
      const people = await searchUsers(q);
      if (seq !== searchSeq2) return;
      const states = /* @__PURE__ */ new Map();
      if (people.length) {
        const { data: mine } = await sb.from("follows").select("followee_id,status").eq("follower_id", me.id).in("followee_id", people.map((p) => p.id));
        (mine || []).forEach((r) => states.set(r.followee_id, r.status));
      }
      const box = $("#user-results");
      box.innerHTML = people.map((p) => userRowHtml(p, states.get(p.id) || "none")).join("") || `<div class="empty">\u0644\u0627 \u0645\u0633\u062A\u062E\u062F\u0645 \u0628\u0647\u0630\u0627 \u0627\u0644\u0627\u0633\u0645 \u0628\u0639\u062F \u2014 \u062C\u0631\u0651\u0628 \u062C\u0632\u0621\u0627\u064B \u0645\u0646 \u0627\u0644\u0627\u0633\u0645</div>`;
      wireUserRows(box);
    });
  });
  async function ensureDmChat(otherId) {
    const { data: { user } } = await sb.auth.getUser();
    if (!user) {
      toast("\u0627\u0646\u062A\u0647\u062A \u062C\u0644\u0633\u062A\u0643 \u2014 \u0633\u062C\u0651\u0644 \u062F\u062E\u0648\u0644\u0643 \u0645\u0646 \u062C\u062F\u064A\u062F \u062B\u0645 \u062D\u0627\u0648\u0644");
      return null;
    }
    if (me && user.id !== me.id) {
      await loadMyProfile();
      if (!me || me.id !== user.id) {
        toast("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062A\u0623\u0643\u062F \u0645\u0646 \u062D\u0633\u0627\u0628\u0643 \u2014 \u0633\u062C\u0651\u0644 \u062E\u0631\u0648\u062C\u0643 \u0648\u062F\u062E\u0648\u0644\u0643 \u062B\u0645 \u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B");
        return null;
      }
    }
    const dmKey = [me.id, otherId].sort().join(":");
    let { data: chat } = await sb.from("chats").select("*").eq("dm_key", dmKey).maybeSingle();
    if (!chat) {
      const ins = await sb.from("chats").insert({ type: "dm", owner_id: me.id, dm_key: dmKey }).select().single();
      if (ins.error) {
        const again = await sb.from("chats").select("*").eq("dm_key", dmKey).maybeSingle();
        chat = again.data || null;
        if (!chat) {
          toast(/duplicate|unique/i.test(ins.error.message || "") ? "\u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0645\u0648\u062C\u0648\u062F\u0629 \u0644\u0643\u0646 \u062A\u0639\u0630\u0651\u0631 \u0641\u062A\u062D\u0647\u0627 \u2014 \u062D\u062F\u0651\u062B \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0648\u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B" : "\u062A\u0639\u0630\u0651\u0631 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629: " + friendlyErr(ins.error));
          return null;
        }
      } else chat = ins.data;
    }
    const mem = await sb.from("chat_members").upsert([
      { chat_id: chat.id, user_id: me.id, role: chat.owner_id === me.id ? "owner" : "member" },
      { chat_id: chat.id, user_id: otherId, role: chat.owner_id === otherId ? "owner" : "member" }
    ], { onConflict: "chat_id,user_id", ignoreDuplicates: true });
    if (mem.error) {
      const mineOnly = await sb.from("chat_members").upsert(
        { chat_id: chat.id, user_id: me.id, role: chat.owner_id === me.id ? "owner" : "member" },
        { onConflict: "chat_id,user_id", ignoreDuplicates: true }
      );
      if (mineOnly.error) {
        toast("\u062A\u0639\u0630\u0651\u0631 \u0641\u062A\u062D \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629: " + friendlyErr(mineOnly.error));
        return null;
      }
    }
    return chat.id;
  }
  async function startDm(otherId) {
    const chatId = await ensureDmChat(otherId);
    if (!chatId) return;
    closeModal();
    await loadChats();
    await openChat(chatId);
  }
  function createGroupModal(type, parentCommunity = null) {
    const titles = {
      group: parentCommunity ? "\u0645\u062C\u0645\u0648\u0639\u0629 \u0645\u0631\u062A\u0628\u0637\u0629 \u0628\u0627\u0644\u0645\u062C\u062A\u0645\u0639" : "\u0645\u062C\u0645\u0648\u0639\u0629 \u062C\u062F\u064A\u062F\u0629",
      channel: "\u0642\u0646\u0627\u0629 \u062C\u062F\u064A\u062F\u0629",
      community: "\u0645\u062C\u062A\u0645\u0639 \u062C\u062F\u064A\u062F"
    };
    const isChanComm = type === "channel" || type === "community";
    openModal(`<h3>${titles[type] || titles.group}</h3>
    <label>\u0627\u0644\u0627\u0633\u0645 <input type="text" id="g-name" placeholder="\u0627\u0644\u0627\u0633\u0645"></label>
    <label>\u0627\u0644\u0648\u0635\u0641 <input type="text" id="g-desc" placeholder="\u0648\u0635\u0641 \u0642\u0635\u064A\u0631 (\u0627\u062E\u062A\u064A\u0627\u0631\u064A)"></label>
    <label>\u0627\u0644\u0635\u0648\u0631\u0629 (\u0627\u062E\u062A\u064A\u0627\u0631\u064A) <input type="file" id="g-photo" accept="image/*"></label>
    ${isChanComm ? `
    <label style="display:flex;gap:10px;align-items:center;font-weight:700">
      <input type="checkbox" id="g-public" checked style="width:auto">
      ${type === "channel" ? "\u0642\u0646\u0627\u0629 \u0639\u0627\u0645\u0629 \u2014 \u062A\u0638\u0647\u0631 \u0644\u0644\u0627\u0643\u062A\u0634\u0627\u0641 \u0648\u064A\u0646\u0636\u0645 \u0625\u0644\u064A\u0647\u0627 \u0623\u064A \u0645\u0633\u062A\u062E\u062F\u0645" : "\u0645\u062C\u062A\u0645\u0639 \u0639\u0627\u0645 \u2014 \u064A\u0638\u0647\u0631 \u0644\u0644\u0627\u0643\u062A\u0634\u0627\u0641 \u0648\u064A\u0646\u0636\u0645 \u0625\u0644\u064A\u0647 \u0623\u064A \u0645\u0633\u062A\u062E\u062F\u0645"}</label>
    <small style="color:var(--muted);line-height:1.8">\u0623\u0637\u0641\u0626\u0647\u0627 \u0644\u062A\u0643\u0648\u0646 \u062E\u0627\u0635\u0629: \u0644\u0627 \u062A\u0638\u0647\u0631 \u0641\u064A \u0627\u0644\u0627\u0643\u062A\u0634\u0627\u0641\u060C \u0648\u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0628\u062F\u0639\u0648\u0629 \u0627\u0644\u0645\u0634\u0631\u0641 \u0641\u0642\u0637.</small>` : ""}
    <label style="display:flex;gap:10px;align-items:center;font-weight:700">
      <input type="checkbox" id="g-hide" ${type === "channel" ? "checked" : ""} style="width:auto">
      \u0625\u062E\u0641\u0627\u0621 \u0627\u0644\u0623\u0639\u0636\u0627\u0621 \u0639\u0646 \u0628\u0639\u0636\u0647\u0645 \u2014 \u0627\u0644\u0645\u0634\u0631\u0641\u0648\u0646 \u0641\u0642\u0637 \u064A\u0631\u0648\u0646 \u0627\u0644\u0642\u0627\u0626\u0645\u0629</label>
    <label>\u0623\u0636\u0641 \u0623\u0639\u0636\u0627\u0621 (\u0623\u0633\u0645\u0627\u0621 \u0645\u0633\u062A\u062E\u062F\u0645\u064A\u0646\u060C \u0645\u0641\u0635\u0648\u0644\u0629 \u0628\u0645\u0633\u0627\u0641\u0629)
      <input type="text" id="g-members" dir="ltr" placeholder="ahmed sara">
    </label>
    ${type === "community" ? `<small style="color:var(--muted);line-height:1.8">
      \u0633\u064A\u064F\u0646\u0634\u0623 \u0645\u0639 \u0627\u0644\u0645\u062C\u062A\u0645\u0639 \u0642\u0646\u0627\u0629 \u0625\u0639\u0644\u0627\u0646\u0627\u062A \u0644\u0644\u0645\u0634\u0631\u0641\u064A\u0646 \u0641\u0642\u0637\u060C \u0648\u062A\u0633\u062A\u0637\u064A\u0639 \u0625\u0636\u0627\u0641\u0629 \u0645\u062C\u0645\u0648\u0639\u0627\u062A \u0645\u0631\u062A\u0628\u0637\u0629
      \u0628\u0647 \u0645\u0646 \u0635\u0641\u062D\u0629 \u0645\u0639\u0644\u0648\u0645\u0627\u062A\u0647 \u2014 \u0645\u062B\u0644 \u0645\u062C\u062A\u0645\u0639\u0627\u062A \u0648\u0627\u062A\u0633\u0627\u0628.</small>` : ""}
    ${type === "channel" ? `<small style="color:var(--muted);line-height:1.8">
      \u0627\u0644\u0646\u0634\u0631 \u0641\u064A \u0627\u0644\u0642\u0646\u0627\u0629 \u0644\u0644\u0645\u0634\u0631\u0641\u064A\u0646 \u0641\u0642\u0637\u060C \u0648\u0627\u0644\u0645\u0634\u062A\u0631\u0643\u0648\u0646 \u064A\u0642\u0631\u0624\u0648\u0646 \u0648\u064A\u062A\u0641\u0627\u0639\u0644\u0648\u0646.</small>` : ""}
    <div class="modal-actions">
      <button class="btn primary" id="g-create">\u0625\u0646\u0634\u0627\u0621</button>
      <button class="btn" id="m-close">\u0625\u0644\u063A\u0627\u0621</button>
    </div>`);
    $("#m-close").onclick = closeModal;
    $("#g-create").onclick = async () => {
      const name = $("#g-name").value.trim();
      if (!name) return toast("\u0627\u0643\u062A\u0628 \u0627\u0644\u0627\u0633\u0645 \u0623\u0648\u0644\u0627\u064B");
      $("#g-create").disabled = true;
      const row = {
        type,
        name,
        description: $("#g-desc").value.trim(),
        owner_id: me.id,
        hide_members: $("#g-hide").checked,
        is_public: isChanComm ? $("#g-public").checked : false
      };
      if (parentCommunity) row.parent_id = parentCommunity.id;
      const { data: chat, error } = await sb.from("chats").insert(row).select().single();
      if (error) {
        $("#g-create").disabled = false;
        return toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u0625\u0646\u0634\u0627\u0621: " + friendlyErr(error));
      }
      await sb.from("chat_members").insert({ chat_id: chat.id, user_id: me.id, role: "owner" });
      const photo = $("#g-photo").files[0];
      if (photo) {
        const ext = (photo.name.split(".").pop() || "jpg").toLowerCase();
        const path = `${me.id}/chat-${chat.id}.${ext}`;
        const up = await sb.storage.from("avatars").upload(path, photo, { upsert: true });
        if (!up.error) {
          const url = sb.storage.from("avatars").getPublicUrl(path).data.publicUrl;
          await sb.from("chats").update({ avatar_url: url }).eq("id", chat.id);
        }
      }
      const names = $("#g-members").value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      let addedIds = [];
      if (names.length) {
        const { data: found } = await sb.from("profiles").select("id,username").in("username", names);
        if (found == null ? void 0 : found.length) {
          addedIds = found.map((x) => x.id);
          await sb.from("chat_members").insert(found.map((x) => ({ chat_id: chat.id, user_id: x.id })));
        }
        const missing = names.filter((n) => !(found == null ? void 0 : found.some((x) => x.username === n)));
        if (missing.length) toast("\u0644\u0645 \u064A\u0648\u062C\u062F: " + missing.join(", "));
      }
      if (type === "community") {
        const { data: ann } = await sb.from("chats").insert({
          type: "channel",
          name: "\u0625\u0639\u0644\u0627\u0646\u0627\u062A " + name,
          owner_id: me.id,
          description: "\u0625\u0639\u0644\u0627\u0646\u0627\u062A \u0645\u062C\u062A\u0645\u0639 " + name,
          parent_id: chat.id,
          is_public: row.is_public,
          hide_members: true
        }).select().single();
        if (ann) {
          await sb.from("chat_members").insert(
            [
              { chat_id: ann.id, user_id: me.id, role: "owner" },
              ...addedIds.map((id) => ({ chat_id: ann.id, user_id: id }))
            ]
          );
        }
      }
      closeModal();
      await loadChats();
      loadChannels();
      openChat(chat.id);
    };
  }
  function presenceText(entry) {
    var _a4;
    if (entry.chat.type !== "dm")
      return (entry.memberCount || entry.others.length + 1) + " \u0639\u0636\u0648" + (entry.chat.hide_members ? " \xB7 \u0627\u0644\u0623\u0639\u0636\u0627\u0621 \u0645\u062E\u0641\u064A\u0648\u0646" : "");
    const partner = entry.partner;
    const priv = ((_a4 = partner == null ? void 0 : partner.privacy) == null ? void 0 : _a4.last_seen) || "everyone";
    if (priv === "nobody") return "@" + ((partner == null ? void 0 : partner.username) || "");
    if (isOnline(partner)) return "\u0645\u062A\u0635\u0644 \u0627\u0644\u0622\u0646";
    if (partner == null ? void 0 : partner.last_seen_at) return "\u0622\u062E\u0631 \u0638\u0647\u0648\u0631 " + fmtLastSeen(partner.last_seen_at);
    return "@" + ((partner == null ? void 0 : partner.username) || "");
  }
  async function openChat(chatId, highlightId = null) {
    var _a4, _b, _c;
    currentChat = chats.find((c) => c.chat.id === chatId);
    if (!currentChat) {
      await loadChats();
      currentChat = chats.find((c) => c.chat.id === chatId);
    }
    if (!currentChat) return;
    if (currentChat.member.locked && !await verifyPin()) {
      currentChat = null;
      return;
    }
    try {
      (_a4 = window.HadrahPush) == null ? void 0 : _a4.setForegroundChat(chatId);
      (_c = (_b = window.HadrahPush) == null ? void 0 : _b.clearChatNotification) == null ? void 0 : _c.call(_b, chatId);
    } catch (e) {
    }
    const vc = $("#view-chat");
    clearTimeout(chatCloseTimer);
    vc.classList.remove("hidden");
    requestAnimationFrame(() => requestAnimationFrame(() => vc.classList.add("open")));
    $("#chat-title").textContent = chatTitle(currentChat);
    $("#chat-avatar").outerHTML = chatAvatar(currentChat).replace('class="avatar', 'id="chat-avatar" class="avatar');
    refreshChatSubtitle();
    replyTo = null;
    renderReplyBar();
    msgSelectMode = false;
    selectedMsgs.clear();
    renderMsgSelectBar();
    applyChatWallpaper(currentChat);
    updateComposerState();
    const memoryMsgs = messagesMemoryCache.get(chatId);
    if (memoryMsgs == null ? void 0 : memoryMsgs.length) {
      currentMessages = memoryMsgs;
      renderMessages();
    }
    const loadingMessages = loadMessages();
    (async () => {
      if (navigator.onLine) {
        try {
          await sb.rpc("cleanup_expired");
        } catch (e) {
        }
      }
      await refreshBlocked().catch(() => {
      });
      if ((currentChat == null ? void 0 : currentChat.chat.id) === chatId) updateComposerState();
      try {
        const { data: mems } = await sb.from("chat_members").select("*").eq("chat_id", chatId);
        if ((mems == null ? void 0 : mems.length) && (currentChat == null ? void 0 : currentChat.chat.id) === chatId) {
          currentChat.others = mems.filter((x) => x.user_id !== me.id);
          const mine = mems.find((x) => x.user_id === me.id);
          if (mine) Object.assign(currentChat.member, mine);
          renderMessages();
        }
      } catch (e) {
      }
    })();
    await loadingMessages;
    renderPinnedBar();
    if (navigator.onLine) {
      loadScheduled();
      await checkPartnerKeyChange(currentChat).catch(() => {
      });
      await markRead(currentChat).catch(() => {
      });
      subscribeChat(chatId);
    }
    if (highlightId) highlightMessage(highlightId);
  }
  function highlightMessage(id) {
    const el = document.querySelector(`[data-msg="${id}"]`);
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    el.classList.add("highlight");
    setTimeout(() => el.classList.remove("highlight"), 3e3);
  }
  async function refreshBlocked() {
    blockedEither = false;
    if ((currentChat == null ? void 0 : currentChat.chat.type) === "dm" && currentChat.partner) {
      const { data } = await sb.from("blocks").select("*").or(`and(blocker_id.eq.${me.id},blocked_id.eq.${currentChat.partner.id}),and(blocker_id.eq.${currentChat.partner.id},blocked_id.eq.${me.id})`);
      blockedEither = (data || []).length > 0;
    }
  }
  function applyChatWallpaper(entry) {
    const el = $("#messages");
    if (!el || !entry) return;
    const img = entry.chat.wallpaper_url;
    const local = entry.chat.type === "dm" ? localStorage.getItem("hadrah-wall-dm-" + entry.chat.id) : null;
    el.style.backgroundImage = img ? `url("${img}")` : "";
    el.style.backgroundSize = img ? "cover" : "";
    el.style.backgroundPosition = img ? "center" : "";
    el.style.backgroundColor = img ? "" : local || entry.chat.theme || localStorage.getItem("hadrah-wallpaper") || "";
  }
  function isChatAdmin(entry) {
    return entry && (entry.member.role === "owner" || entry.member.role === "admin" || entry.chat.owner_id === me.id);
  }
  function canPostHere() {
    if (!currentChat) return false;
    if (blockedEither) return false;
    if (["channel", "community"].includes(currentChat.chat.type))
      return ["owner", "admin"].includes(currentChat.member.role);
    return true;
  }
  function updateComposerState() {
    const banner = $("#chat-banner");
    const composer = $("#composer");
    if (blockedEither) {
      banner.textContent = "\u{1F6AB} \u064A\u0648\u062C\u062F \u062D\u0638\u0631 \u0628\u064A\u0646\u0643\u0645\u0627 \u2014 \u0644\u0627 \u064A\u0645\u0643\u0646 \u0625\u0631\u0633\u0627\u0644 \u0631\u0633\u0627\u0626\u0644 \u0641\u064A \u0647\u0630\u0647 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629.";
      banner.classList.remove("hidden");
      composer.classList.add("hidden");
    } else if (["channel", "community"].includes(currentChat == null ? void 0 : currentChat.chat.type) && !canPostHere()) {
      banner.textContent = currentChat.chat.type === "community" ? "\u{1F465} \u0625\u0639\u0644\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u062C\u062A\u0645\u0639 \u0644\u0644\u0645\u0634\u0631\u0641\u064A\u0646 \u0641\u0642\u0637 \u2014 \u062A\u062D\u062F\u062B \u0641\u064A \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0627\u062A \u0627\u0644\u0645\u0631\u062A\u0628\u0637\u0629" : "\u{1F4E2} \u0627\u0644\u0645\u0634\u0631\u0641\u0648\u0646 \u0641\u0642\u0637 \u064A\u0646\u0634\u0631\u0648\u0646 \u0647\u0646\u0627";
      banner.classList.remove("hidden");
      composer.classList.add("hidden");
    } else {
      banner.classList.add("hidden");
      composer.classList.remove("hidden");
    }
  }
  function renderPinnedBar() {
    const bar = $("#pinned-bar");
    const pid = currentChat == null ? void 0 : currentChat.chat.pinned_message_id;
    const m = pid ? currentMessages.find((x) => x.id === pid) : null;
    if (!pid) {
      bar.classList.add("hidden");
      bar.innerHTML = "";
      return;
    }
    bar.classList.remove("hidden");
    bar.innerHTML = `<b>\u{1F4CC} \u0631\u0633\u0627\u0644\u0629 \u0645\u062B\u0628\u062A\u0629</b><span class="row-main"><small>${esc(m ? previewText(m) : "\u0631\u0633\u0627\u0644\u0629 \u0645\u062B\u0628\u062A\u0629")}</small></span>
    <button id="unpin-btn" title="\u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u062A\u062B\u0628\u064A\u062A">\u2715</button>`;
    bar.onclick = (e) => {
      if (e.target.id !== "unpin-btn") highlightMessage(pid);
    };
    $("#unpin-btn").onclick = async () => {
      await sb.from("chats").update({ pinned_message_id: null }).eq("id", currentChat.chat.id);
      currentChat.chat.pinned_message_id = null;
      renderPinnedBar();
      toast("\u0623\u064F\u0644\u063A\u064A \u062A\u062B\u0628\u064A\u062A \u0627\u0644\u0631\u0633\u0627\u0644\u0629");
    };
  }
  $("#chat-back").addEventListener("click", closeChatView);
  async function loadMessages() {
    const chatIdAtStart = currentChat.chat.id;
    const cached = await restoreCachedMessages(chatIdAtStart);
    if (cached && (currentChat == null ? void 0 : currentChat.chat.id) === chatIdAtStart) {
      currentMessages = cached;
      renderMessages();
      scheduleHydrateCachedMedia();
    }
    const { data, error: msgsErr } = await sb.from("messages").select("*").eq("chat_id", currentChat.chat.id).order("created_at", { ascending: true }).limit(300);
    if (msgsErr || !data) {
      offlineSyncFailed = true;
      renderOfflineBanner();
      scheduleHydrateCachedMedia();
      return;
    }
    offlineSyncFailed = false;
    renderOfflineBanner();
    const cleared = currentChat.member.cleared_at ? new Date(currentChat.member.cleared_at) : null;
    const now = Date.now();
    currentMessages = (data || []).filter((m) => (!cleared || new Date(m.created_at) > cleared) && (!m.expires_at || new Date(m.expires_at) > now));
    const landedClientIds = new Set(currentMessages.map((m) => {
      var _a4;
      return (_a4 = m.meta) == null ? void 0 : _a4.client_id;
    }).filter(Boolean));
    pendingMessages = pendingMessages.filter((p) => !landedClientIds.has(p.id));
    await getProfiles(currentMessages.map((m) => m.sender_id));
    const ids = currentMessages.map((m) => m.id);
    reactionsMap = /* @__PURE__ */ new Map();
    pollVotes = /* @__PURE__ */ new Map();
    if (ids.length) {
      const { data: rx } = await sb.from("reactions").select("*").in("message_id", ids);
      (rx || []).forEach((r) => {
        if (!reactionsMap.has(r.message_id)) reactionsMap.set(r.message_id, []);
        reactionsMap.get(r.message_id).push(r);
      });
      const pollIds = currentMessages.filter((m) => m.kind === "poll").map((m) => m.id);
      if (pollIds.length) {
        const { data: pv } = await sb.from("poll_votes").select("*").in("message_id", pollIds);
        (pv || []).forEach((v) => {
          if (!pollVotes.has(v.message_id)) pollVotes.set(v.message_id, []);
          pollVotes.get(v.message_id).push(v);
        });
      }
      const { data: st } = await sb.from("starred_messages").select("message_id").eq("user_id", me.id).in("message_id", ids);
      starredSet = new Set((st || []).map((x) => x.message_id));
    }
    await decryptMessages(currentMessages);
    renderMessages();
    renderPinnedBar();
    cacheMessages(currentChat.chat.id, currentMessages);
    cacheMediaUrls(currentMessages.flatMap((m) => {
      var _a4, _b;
      return [
        m.media_url,
        (_a4 = m.meta) == null ? void 0 : _a4.poster_url,
        (_b = profilesCache.get(m.sender_id)) == null ? void 0 : _b.avatar_url
      ];
    }), 48);
    currentMessages.forEach((m) => maybeAutoSaveMedia(m));
  }
  function ticksFor(m) {
    if (m.sender_id !== me.id) return "";
    const t = new Date(m.created_at);
    const read = currentChat.others.some((o) => o.last_read_at && new Date(o.last_read_at) >= t);
    if (read) return ' <span class="ticks ticks-read" title="\u0642\u064F\u0631\u0626\u062A">\u2713\u2713</span>';
    const delivered = currentChat.others.some((o) => o.last_delivered_at && new Date(o.last_delivered_at) >= t || o.last_read_at && new Date(o.last_read_at) >= t);
    return delivered ? ' <span class="ticks" title="\u0648\u0635\u0644\u062A">\u2713\u2713</span>' : ' <span class="ticks" title="\u0623\u064F\u0631\u0633\u0644\u062A">\u2713</span>';
  }
  function pollHtml(m) {
    var _a4, _b;
    const opts = ((_a4 = m.meta) == null ? void 0 : _a4.options) || [];
    const votes = pollVotes.get(m.id) || [];
    const total = votes.length;
    const mine = votes.find((v) => v.user_id === me.id);
    return `<div><b>\u{1F4CA} ${esc(((_b = m.meta) == null ? void 0 : _b.question) || m.body || "\u0627\u0633\u062A\u0637\u0644\u0627\u0639")}</b>` + opts.map((o, i) => {
      const c = votes.filter((v) => v.option_idx === i).length;
      const pct = total ? Math.round(c / total * 100) : 0;
      return `<button class="poll-opt" data-poll="${m.id}" data-opt="${i}">
        <span class="fill" style="width:${pct}%"></span>
        <span>${(mine == null ? void 0 : mine.option_idx) === i ? "\u2713 " : ""}${esc(o)} \u2014 ${pct}% (${c})</span></button>`;
    }).join("") + `<small>${total} \u0635\u0648\u062A</small></div>`;
  }
  var fmtDur = (s) => {
    const n = Number(s);
    const v = Number.isFinite(n) && n > 0 ? n : 0;
    return `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, "0")}`;
  };
  var voiceMetaDuration = (m) => {
    var _a4, _b;
    const ms = Number((_a4 = m == null ? void 0 : m.meta) == null ? void 0 : _a4.duration_ms);
    if (Number.isFinite(ms) && ms > 0) return ms / 1e3;
    const sec = Number((_b = m == null ? void 0 : m.meta) == null ? void 0 : _b.duration);
    return Number.isFinite(sec) && sec > 0 ? sec : 0;
  };
  function defaultWave(seed) {
    let h = 0;
    const str = String(seed || "hadrah");
    return Array.from({ length: 28 }, (_, i) => {
      h = (h * 31 + str.charCodeAt(i % str.length) + i * 7) % 97;
      return 25 + h % 70;
    });
  }
  var activeVoice = null;
  function stopActiveVoice() {
    if (!activeVoice) return;
    activeVoice.audio.pause();
    const b = activeVoice.el.querySelector(".v-play");
    if (b) b.textContent = "\u25B6";
    activeVoice = null;
  }
  function wireVoice(el) {
    const audio = new Audio();
    cachedMediaUrl(el.dataset.voice).then((url) => {
      audio.src = url || el.dataset.voice;
      try {
        audio.load();
      } catch (e) {
      }
    });
    audio.preload = lowData ? "none" : "metadata";
    const playBtn = el.querySelector(".v-play");
    const wave = el.querySelector(".v-wave");
    const bars = [...wave.querySelectorAll("i")];
    const timeEl = el.querySelector(".v-time");
    const speedBtn = el.querySelector(".v-speed");
    const speeds = [1, 1.5, 2];
    let si = 0;
    const known = Number(el.dataset.duration) || 0;
    let resolved = known;
    const paint = () => {
      const d = finiteDuration(audio) || resolved || 0;
      const t = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
      const frac = d ? Math.min(1, Math.max(0, t / d)) : 0;
      bars.forEach((b, i) => b.classList.toggle("on", i / bars.length <= frac));
      timeEl.textContent = fmtDur(audio.paused && !t ? d : t);
    };
    audio.addEventListener("loadedmetadata", async () => {
      paint();
      if (!finiteDuration(audio) && audio.duration === Infinity) {
        const found = await resolveVideoDuration(audio, known);
        if (found) {
          resolved = found;
          el.dataset.duration = String(found);
        }
        paint();
      }
    });
    audio.addEventListener("durationchange", paint);
    audio.addEventListener("timeupdate", paint);
    audio.addEventListener("ended", () => {
      playBtn.textContent = "\u25B6";
      audio.currentTime = 0;
      paint();
      el.classList.add("played");
      localStorage.setItem("hadrah-played-" + el.dataset.msgid, "1");
      if ((activeVoice == null ? void 0 : activeVoice.audio) === audio) activeVoice = null;
    });
    playBtn.onclick = (e) => {
      e.stopPropagation();
      if (msgSelectMode) return;
      if (!audio.paused) {
        audio.pause();
        playBtn.textContent = "\u25B6";
        return;
      }
      if (activeVoice && activeVoice.audio !== audio) stopActiveVoice();
      document.querySelectorAll(".video-player video").forEach((v) => v.pause());
      audio.playbackRate = speeds[si];
      audio.play().then(() => {
        playBtn.textContent = "\u23F8";
        speedBtn.classList.remove("hidden");
        activeVoice = { audio, el };
      }).catch(() => toast("\u062A\u0639\u0630\u0631 \u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0627\u0644\u0635\u0648\u062A\u064A\u0629"));
    };
    wave.onclick = (e) => {
      e.stopPropagation();
      const d = finiteDuration(audio) || resolved || 0;
      if (!d) return;
      const r = wave.getBoundingClientRect();
      audio.currentTime = Math.min(0.99, Math.max(0, (e.clientX - r.left) / r.width)) * d;
      paint();
    };
    speedBtn.onclick = (e) => {
      e.stopPropagation();
      si = (si + 1) % speeds.length;
      audio.playbackRate = speeds[si];
      speedBtn.textContent = speeds[si] + "x";
    };
  }
  var finiteDuration = (v) => Number.isFinite(v == null ? void 0 : v.duration) && v.duration > 0 ? v.duration : 0;
  function waitMediaEvent(el, names, ms = 1800) {
    return new Promise((resolve) => {
      let done = false;
      const finish = (ok) => {
        if (done) return;
        done = true;
        clearTimeout(t);
        names.forEach((n) => el.removeEventListener(n, on));
        resolve(ok);
      };
      const on = () => finish(true);
      const t = setTimeout(() => finish(false), ms);
      names.forEach((n) => el.addEventListener(n, on, { once: true }));
    });
  }
  async function resolveVideoDuration(v, known = 0) {
    const direct = finiteDuration(v);
    if (direct) return direct;
    if (v.duration === Infinity) {
      try {
        v.currentTime = 1e7;
        await waitMediaEvent(v, ["durationchange", "timeupdate", "seeked"], 1800);
        const found = finiteDuration(v);
        try {
          v.currentTime = 0;
        } catch (e) {
        }
        if (found) return found;
      } catch (e) {
      }
    }
    return known > 0 ? known : 0;
  }
  async function capturePosterFromVideo(v) {
    if (!(v == null ? void 0 : v.videoWidth) || !(v == null ? void 0 : v.videoHeight)) return null;
    try {
      const scale = Math.min(1, 640 / v.videoWidth);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(2, Math.round(v.videoWidth * scale));
      canvas.height = Math.max(2, Math.round(v.videoHeight * scale));
      canvas.getContext("2d").drawImage(v, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.72);
      const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.72));
      return blob ? { blob, dataUrl } : null;
    } catch (e) {
      return null;
    }
  }
  async function probeVideoFile(file, url) {
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.preload = "auto";
    v.src = url;
    try {
      await waitMediaEvent(v, ["loadedmetadata", "error"], 6e3);
      const duration = await resolveVideoDuration(v);
      const width = v.videoWidth || 0, height = v.videoHeight || 0;
      let poster = null;
      if (width && height) {
        const at = duration ? Math.min(0.5, Math.max(0.05, duration / 2)) : 0.1;
        try {
          v.currentTime = at;
        } catch (e) {
        }
        await waitMediaEvent(v, ["seeked", "loadeddata", "canplay"], 2500);
        poster = await capturePosterFromVideo(v);
      }
      return {
        duration,
        width,
        height,
        canDecode: !!(width && height),
        posterBlob: (poster == null ? void 0 : poster.blob) || null,
        posterUrl: (poster == null ? void 0 : poster.dataUrl) || ""
      };
    } finally {
      v.removeAttribute("src");
      try {
        v.load();
      } catch (e) {
      }
    }
  }
  function openVideoPlayer(src, msgId) {
    var _a4, _b;
    closeVideoPlayer();
    stopActiveVoice();
    const m = currentMessages.find((x) => x.id === msgId) || pendingMessages.find((x) => x.id === msgId);
    const knownDuration = Number((_a4 = m == null ? void 0 : m.meta) == null ? void 0 : _a4.duration) || 0;
    const poster = ((_b = m == null ? void 0 : m.meta) == null ? void 0 : _b.poster_url) || "";
    const el = document.createElement("div");
    el.className = "video-player";
    el.id = "video-player";
    el.innerHTML = `<button class="vp-close" aria-label="\u0625\u063A\u0644\u0627\u0642">\u2715</button>
    <div class="vp-media">${poster ? `<img class="vp-bg" src="${esc(poster)}" alt="" aria-hidden="true">` : ""}
      <video src="${esc(src)}" ${poster ? `poster="${esc(poster)}"` : ""}
        playsinline autoplay preload="auto"></video>
      <button class="vp-bigplay hidden" aria-label="\u062A\u0634\u063A\u064A\u0644">\u25B6</button></div>
    <div class="vp-controls">
      <input class="vp-seek" type="range" min="0" max="1000" value="0">
      <div class="vp-row"><button class="vp-play">\u23F8</button>
      <span class="vp-time">0:00 / ${fmtDur(knownDuration)}</span>
      <button class="vp-speed">1x</button><button class="vp-mute">\u{1F50A}</button>
      <button class="vp-save" aria-label="\u062D\u0641\u0638 \u0641\u064A \u0627\u0644\u0645\u0639\u0631\u0636">\u2B07</button></div>
    </div>
    <div class="vp-react">${["\u2764\uFE0F", "\u{1F44D}", "\u{1F602}", "\u{1F62E}", "\u{1F622}", "\u{1F64F}"].map((e) => `<button data-vreact="${e}">${e}</button>`).join("")}
      <input class="vp-reply" placeholder="\u0631\u062F\u2026"></div>`;
    document.body.appendChild(el);
    const v = el.querySelector("video"), seek = el.querySelector(".vp-seek");
    const playBtn = el.querySelector(".vp-play"), timeEl = el.querySelector(".vp-time");
    const bigPlay = el.querySelector(".vp-bigplay");
    const speeds = [1, 1.5, 2];
    let si = 0;
    let total = knownDuration;
    const paint = () => {
      const metaDur = finiteDuration(v);
      if (metaDur) total = metaDur;
      if (total) seek.value = Math.round(Math.min(1, v.currentTime / total) * 1e3);
      timeEl.textContent = `${fmtDur(v.currentTime)} / ${fmtDur(total)}`;
      playBtn.textContent = v.paused ? "\u25B6" : "\u23F8";
      bigPlay.classList.toggle("hidden", !v.paused || v.ended);
    };
    v.addEventListener("timeupdate", paint);
    v.addEventListener("durationchange", paint);
    v.addEventListener("loadedmetadata", async () => {
      total = await resolveVideoDuration(v, total);
      paint();
    });
    v.addEventListener("play", paint);
    v.addEventListener("pause", paint);
    v.addEventListener("ended", paint);
    const toggle = () => v.paused ? v.play().catch(() => {
    }) : v.pause();
    playBtn.onclick = toggle;
    bigPlay.onclick = toggle;
    el.querySelector(".vp-media").onclick = (e) => {
      if (e.target === v) toggle();
    };
    seek.oninput = () => {
      if (total) v.currentTime = seek.value / 1e3 * total;
    };
    el.querySelector(".vp-speed").onclick = (e) => {
      si = (si + 1) % speeds.length;
      v.playbackRate = speeds[si];
      e.target.textContent = speeds[si] + "x";
    };
    el.querySelector(".vp-mute").onclick = (e) => {
      v.muted = !v.muted;
      e.target.textContent = v.muted ? "\u{1F507}" : "\u{1F50A}";
    };
    el.querySelector(".vp-close").onclick = closeVideoPlayer;
    el.querySelector(".vp-save").onclick = () => saveMediaToGallery(m || { kind: "video", media_url: src }, true);
    el.querySelectorAll("[data-vreact]").forEach((b) => b.onclick = async () => {
      if (!m || m._pending) return;
      await sb.from("reactions").upsert(
        { message_id: m.id, user_id: me.id, emoji: b.dataset.vreact }
      );
      toast("\u0623\u064F\u0631\u0633\u0644 \u0627\u0644\u062A\u0641\u0627\u0639\u0644 " + b.dataset.vreact);
    });
    const reply = el.querySelector(".vp-reply");
    reply.addEventListener("keydown", async (e) => {
      if (e.key !== "Enter" || !reply.value.trim() || !m || m._pending) return;
      replyTo = m;
      const txt = reply.value.trim();
      reply.value = "";
      closeVideoPlayer();
      await sendMessage({ body: txt, kind: "text" });
      loadMessages();
    });
  }
  function closeVideoPlayer() {
    var _a4;
    const el = document.querySelector("#video-player");
    if (el) {
      (_a4 = el.querySelector("video")) == null ? void 0 : _a4.pause();
      el.remove();
    }
  }
  function wireMedia(box) {
    box.querySelectorAll("img.photo:not([data-wired])").forEach((img) => {
      img.dataset.wired = "1";
      const wrap = img.closest(".media-wrap");
      const done = () => wrap && wrap.classList.add("loaded");
      if (img.complete && img.naturalWidth) done();
      img.addEventListener("load", done);
      img.addEventListener("error", () => {
        if (wrap) {
          wrap.classList.add("broken");
          wrap.textContent = "\u26A0\uFE0F \u062A\u0639\u0630\u0631 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0635\u0648\u0631\u0629";
        }
      });
      img.addEventListener("click", () => {
        if (!msgSelectMode) openPhotoViewer(img.src);
      });
    });
    box.querySelectorAll(".media-wrap video:not([data-wired])").forEach((v) => {
      v.dataset.wired = "1";
      const finishFrame = async () => {
        const wrap = v.closest(".media-wrap");
        wrap == null ? void 0 : wrap.classList.add("loaded");
        const dur = wrap == null ? void 0 : wrap.querySelector(".v-dur");
        const known = Number(wrap == null ? void 0 : wrap.dataset.duration) || 0;
        const total = await resolveVideoDuration(v, known);
        if (dur && total) dur.textContent = fmtDur(total);
        if (wrap && !wrap.dataset.poster) {
          try {
            if (v.currentTime < 0.05) v.currentTime = Math.min(0.5, total ? total / 2 : 0.1);
          } catch (e) {
          }
          await waitMediaEvent(v, ["seeked", "loadeddata", "canplay"], 1800);
          const poster = await capturePosterFromVideo(v);
          if (poster && v.isConnected) {
            const img = document.createElement("img");
            img.className = "video-poster";
            img.src = poster.dataUrl;
            img.alt = "\u0641\u064A\u062F\u064A\u0648";
            v.replaceWith(img);
          }
        }
      };
      if (v.readyState >= 1) finishFrame();
      else v.addEventListener("loadedmetadata", finishFrame, { once: true });
    });
    box.querySelectorAll(".video-bubble:not([data-wired])").forEach((el) => {
      el.dataset.wired = "1";
      el.addEventListener("click", (e) => {
        if (msgSelectMode || e.target.closest("[data-pending-act]")) return;
        openVideoPlayer(el.dataset.video, el.dataset.msgid);
      });
    });
    box.querySelectorAll("[data-pending-act]:not([data-wired])").forEach((b) => {
      b.dataset.wired = "1";
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        const p = pendingMessages.find((x) => x.id === b.dataset.pendingId);
        if (!p) return;
        if (b.dataset.pendingAct === "retry") sendPendingVideo(p);
        if (b.dataset.pendingAct === "cancel") cancelPendingVideo(p);
      });
    });
    box.querySelectorAll(".voice-bubble:not([data-wired])").forEach((el) => {
      el.dataset.wired = "1";
      wireVoice(el);
    });
  }
  function openPhotoViewer(src) {
    closePhotoViewer();
    const el = document.createElement("div");
    el.className = "photo-viewer";
    el.id = "photo-viewer";
    el.innerHTML = `<button class="pv-close" aria-label="\u0625\u063A\u0644\u0627\u0642">\u2715</button>
    <button class="pv-close" id="pv-save" aria-label="\u062D\u0641\u0638 \u0641\u064A \u0627\u0644\u0645\u0639\u0631\u0636"
      style="inset-inline-start:auto;inset-inline-end:56px">\u2B07</button>
    <img src="${esc(src)}" alt="\u0635\u0648\u0631\u0629">`;
    el.onclick = closePhotoViewer;
    el.querySelector("#pv-save").onclick = (e) => {
      e.stopPropagation();
      const m = currentMessages.find((x) => x.media_url === src) || { kind: "image", media_url: src };
      saveMediaToGallery(m, true);
    };
    document.body.appendChild(el);
  }
  function closePhotoViewer() {
    var _a4;
    (_a4 = document.querySelector("#photo-viewer")) == null ? void 0 : _a4.remove();
  }
  function renderMessages() {
    const box = $("#messages");
    let lastDay = "";
    const allMessages = [
      ...currentMessages,
      ...pendingMessages.filter((p) => p.chat_id === currentChat.chat.id)
    ];
    const e2eeNotice = currentChat.chat.type !== "dm" ? "" : partnerPub(currentChat.partner) ? `<div class="e2ee-notice">\u{1F512} \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0646\u0635\u064A\u0629 \u0647\u0646\u0627 \u0645\u0634\u0641\u0651\u0631\u0629 \u0637\u0631\u0641\u0627\u064B \u0644\u0637\u0631\u0641 \u2014 \u0627\u0644\u062E\u0627\u062F\u0645 \u0644\u0627 \u064A\u0631\u0649 \u0625\u0644\u0627 \u0646\u0635\u0627\u064B \u0645\u0634\u0641\u0651\u0631\u0627\u064B. \u0627\u0644\u0648\u0633\u0627\u0626\u0637 \u063A\u064A\u0631 \u0645\u0634\u0641\u0651\u0631\u0629 \u0628\u0639\u062F.</div>` : `<div class="e2ee-notice warn">\u26A0\uFE0F \u0627\u0644\u0637\u0631\u0641 \u0627\u0644\u0622\u062E\u0631 \u0644\u0645 \u064A\u0641\u0639\u0651\u0644 \u0627\u0644\u062A\u0634\u0641\u064A\u0631 \u0628\u0639\u062F (\u0646\u0633\u062E\u0629 \u0642\u062F\u064A\u0645\u0629 \u063A\u0627\u0644\u0628\u0627\u064B) \u2014 \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0646\u0635\u064A\u0629 \u0647\u0646\u0627 \u063A\u064A\u0631 \u0645\u0634\u0641\u0651\u0631\u0629 \u062D\u062A\u0649 \u064A\u062D\u062F\u0651\u062B \u0647\u062F\u0631\u0647 \u0648\u064A\u0641\u062A\u062D\u0647.</div>`;
    box.innerHTML = e2eeNotice + allMessages.map((m) => {
      var _a4, _b, _c, _d, _e, _f, _g, _h, _i;
      const day = new Date(m.created_at).toDateString();
      const sep = day !== lastDay ? `<div class="date-sep">${fmtDay(m.created_at)}</div>` : "";
      lastDay = day;
      const mine = m.sender_id === me.id;
      const sender = profilesCache.get(m.sender_id);
      const quoted = m.reply_to ? allMessages.find((x) => x.id === m.reply_to) : null;
      const rx = reactionsMap.get(m.id) || [];
      let body = "";
      const isMedia = ["image", "video"].includes(m.kind) && (m.media_url || m._pending);
      if (m.kind === "image" && m.media_url)
        body = lowData ? `<button class="btn" data-loadimg="${esc(m.media_url)}">\u{1F4F7} \u0639\u0631\u0636 \u0627\u0644\u0635\u0648\u0631\u0629${m.file_size ? " (" + fmtSize(m.file_size) + ")" : ""} \u2014 \u062A\u0646\u0632\u064A\u0644 \u064A\u062F\u0648\u064A</button>` : `<div class="media-wrap"><img class="photo" loading="lazy" src="${esc(m.media_url)}" alt="\u0635\u0648\u0631\u0629"></div>`;
      else if (m.kind === "video" && (m.media_url || m._pending)) {
        const poster = ((_a4 = m.meta) == null ? void 0 : _a4.poster_url) || "";
        const ar = ((_b = m.meta) == null ? void 0 : _b.width) && ((_c = m.meta) == null ? void 0 : _c.height) ? Math.max(0.45, Math.min(1.9, m.meta.width / m.meta.height)) : 0.8;
        const visual = lowData && !m._pending ? `<span class="video-fallback">\u{1F3A5}<small>${m.file_size ? fmtSize(m.file_size) + " \xB7 " : ""}\u0627\u0636\u063A\u0637 \u0644\u0644\u062A\u0634\u063A\u064A\u0644</small></span>` : poster ? `<img class="video-poster" src="${esc(poster)}" alt="\u0641\u064A\u062F\u064A\u0648">` : `<video preload="metadata" playsinline muted src="${esc(m.media_url)}#t=0.1"></video>`;
        const pend = m._pending;
        const pendHtml = pend ? `<span class="pending-veil">
          <span class="pending-status">${esc(pend.label || "\u062C\u0627\u0631\u064D \u0627\u0644\u0625\u0631\u0633\u0627\u0644\u2026")}</span>
          <span class="pending-bar"><i style="width:${pend.progress || 0}%"></i></span>
          ${pend.status === "error" ? `<button data-pending-act="retry" data-pending-id="${m.id}">\u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629</button>
               <button data-pending-act="cancel" data-pending-id="${m.id}">\u062D\u0630\u0641</button>` : `<button data-pending-act="cancel" data-pending-id="${m.id}" aria-label="\u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u0625\u0631\u0633\u0627\u0644">\u2715</button>`}
        </span>` : "";
        body = `<div class="media-wrap video-bubble${pend ? " pending" : ""}"
          style="--video-ar:${ar}" data-video="${esc(m.media_url || "")}" data-msgid="${m.id}"
          data-duration="${((_d = m.meta) == null ? void 0 : _d.duration) || 0}" data-poster="${poster ? 1 : ""}">
        ${visual}
        <span class="v-overlay"><span class="v-bigplay">\u25B6</span></span>
        <span class="v-dur">${((_e = m.meta) == null ? void 0 : _e.duration) ? fmtDur(m.meta.duration) : ""}</span>
        ${pendHtml}</div>`;
      } else if (m.kind === "voice" && m.media_url) {
        const bars = (((_g = (_f = m.meta) == null ? void 0 : _f.wave) == null ? void 0 : _g.length) ? m.meta.wave : defaultWave(m.id)).map((h) => `<i style="height:${Math.max(12, Math.min(100, h))}%"></i>`).join("");
        const played = localStorage.getItem("hadrah-played-" + m.id) === "1";
        body = `<div class="voice-bubble${played ? " played" : ""}" data-voice="${esc(m.media_url)}" data-msgid="${m.id}" data-duration="${voiceMetaDuration(m)}">
        <button class="v-play" aria-label="\u062A\u0634\u063A\u064A\u0644">\u25B6</button>
        <div class="v-main"><div class="v-wave">${bars}</div>
        <div class="v-row"><span class="v-time">${fmtDur(voiceMetaDuration(m))}</span>
        <button class="v-speed hidden">1x</button></div></div>
        <span class="v-avatar">${avatarHtml(sender || me)}<span class="v-badge">\u{1F399}\uFE0F</span></span></div>
        <div class="v-transcript" data-transcript-for="${m.id}">${transcriptHtml(m)}</div>`;
      } else if (m.kind === "file" && m.media_url) {
        const ext = (m.file_name || "file").split(".").pop();
        body = `<a class="file-card" href="${esc(m.media_url)}" target="_blank" rel="noopener">
        <span class="file-ext">${esc(ext)}</span>
        <span><b>${esc(m.file_name || "\u0645\u0644\u0641")}</b><br><small>${fmtSize(m.file_size)}</small></span></a>`;
      } else if (m.kind === "sticker" && m.media_url)
        body = `<img class="sticker-img" src="${esc(m.media_url)}" alt="\u0645\u0644\u0635\u0642" loading="lazy">`;
      else if (m.kind === "sticker") body = `<div class="sticker">${esc(m.body || "\u{1F3F7}\uFE0F")}</div>`;
      else if (m.kind === "gif") body = `<div class="gif-card">${esc(m.body || "\u{1F39E}\uFE0F")}</div>`;
      else if (m.kind === "poll") body = pollHtml(m);
      else if (m.kind === "event") body = `<div class="event-card"><b>\u{1F4C5} ${esc(((_h = m.meta) == null ? void 0 : _h.title) || m.body || "\u0645\u0646\u0627\u0633\u0628\u0629")}</b>
      ${((_i = m.meta) == null ? void 0 : _i.starts_at) ? `<br><small>${new Date(m.meta.starts_at).toLocaleString("ar")}</small>` : ""}</div>`;
      else if (m.kind === "location") body = locationBubbleHtml(m);
      else if (m.kind === "call") body = `<div>\u{1F4DE} ${esc(m.body || "\u0645\u0643\u0627\u0644\u0645\u0629")}</div>`;
      else if (m.kind === "system") body = `<div><i>${esc(m.body || "")}</i></div>`;
      const textBody = m.kind === "text" ? msgText(m) : m.body || "";
      const hasCaption = !!(textBody && !["sticker", "gif", "poll", "event", "call", "system", "location"].includes(m.kind));
      if (hasCaption)
        body += `<div class="${isMedia ? "caption" : ""}">${esc(textBody)}</div>`;
      const tr = translations[m.id];
      if (tr && shownTranslations.has(m.id))
        body += `<div class="tr-block">\u{1F310} ${esc(tr.text)}
        <button data-tr-hide="${m.id}">\u0625\u062E\u0641\u0627\u0621 \u0627\u0644\u062A\u0631\u062C\u0645\u0629</button></div>`;
      const lockLabel = isE2eeMsg(m) ? m._plain != null ? " \u{1F512}" : " \u{1F512}\u26A0\uFE0F" : currentChat.chat.type === "dm" && m.kind === "text" ? " \xB7 \u063A\u064A\u0631 \u0645\u0634\u0641\u0651\u0631\u0629" : "";
      const metaHtml = `<span class="meta${isMedia && !hasCaption && !lowData ? " overlay" : ""}">${starredSet.has(m.id) ? "\u2B50 " : ""}${fmtTime(m.created_at)}${m.edited_at ? " \xB7 \u0645\u0639\u062F\u0651\u0644\u0629" : ""}${lockLabel}${m._pending ? m._pending.status === "error" ? " \u26A0\uFE0F" : " \u{1F550}" : ticksFor(m)}</span>`;
      return sep + `<div class="msg ${mine ? "out" : "in"}${isMedia ? " media" : ""}${m.kind === "sticker" ? " sticker-msg" : ""} ${selectedMsgs.has(m.id) ? "selected" : ""}" data-msg="${m.id}">
      ${msgSelectMode && selectedMsgs.has(m.id) ? `<span class="checkmark">\u2713</span>` : ""}
      ${!mine && currentChat.chat.type !== "dm" ? `<span class="sender">${esc((sender == null ? void 0 : sender.display_name) || (sender == null ? void 0 : sender.username) || "")}</span>` : ""}
      ${quoted ? `<div class="quote">${esc(previewText(quoted))}</div>` : ""}
      ${isMedia && !hasCaption && !lowData ? body.replace("</div>", metaHtml + "</div>") : body + metaHtml}
      ${rx.length ? `<span class="reactions">${rx.map((r) => r.emoji).join("")} ${rx.length > 1 ? rx.length : ""}</span>` : ""}
    </div>`;
    }).join("");
    box.scrollTop = box.scrollHeight;
    box.querySelectorAll("[data-loadimg]").forEach((b) => b.onclick = () => {
      b.outerHTML = `<div class="media-wrap"><img class="photo" src="${b.dataset.loadimg}" alt="\u0635\u0648\u0631\u0629"></div>`;
      wireMedia(box);
    });
    wireMedia(box);
    scheduleHydrateCachedMedia();
    wireTranscripts(box);
    wireLocationBubbles(box);
    box.querySelectorAll("[data-tr-hide]").forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      shownTranslations.delete(b.dataset.trHide);
      renderMessages();
    });
    box.querySelectorAll("[data-poll]").forEach((b) => b.onclick = async (ev) => {
      ev.stopPropagation();
      const { error } = await sb.from("poll_votes").upsert(
        { message_id: b.dataset.poll, user_id: me.id, option_idx: +b.dataset.opt }
      );
      if (error) toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u062A\u0635\u0648\u064A\u062A: " + error.message);
      else loadMessages();
    });
    box.querySelectorAll("[data-msg]").forEach((el) => {
      let t;
      const long = () => messageMenu(el.dataset.msg);
      el.addEventListener("click", () => {
        if (!msgSelectMode) return;
        selectedMsgs.has(el.dataset.msg) ? selectedMsgs.delete(el.dataset.msg) : selectedMsgs.add(el.dataset.msg);
        if (!selectedMsgs.size) msgSelectMode = false;
        renderMessages();
        renderMsgSelectBar();
      });
      el.addEventListener("touchstart", () => {
        t = setTimeout(long, 550);
      }, { passive: true });
      el.addEventListener("touchend", () => clearTimeout(t));
      el.addEventListener("touchmove", () => clearTimeout(t), { passive: true });
      el.addEventListener("contextmenu", (ev) => {
        ev.preventDefault();
        long();
      });
      let sx = 0, sy = 0, swiping = false, icon = null;
      el.addEventListener("touchstart", (ev) => {
        if (msgSelectMode || ev.touches.length !== 1) return;
        sx = ev.touches[0].clientX;
        sy = ev.touches[0].clientY;
        swiping = false;
      }, { passive: true });
      el.addEventListener("touchmove", (ev) => {
        if (!sx || ev.touches.length !== 1) return;
        const dx = ev.touches[0].clientX - sx;
        const dy = ev.touches[0].clientY - sy;
        if (!swiping && (Math.abs(dx) < 14 || Math.abs(dx) < Math.abs(dy) * 1.4)) return;
        if (dx > 0) return;
        swiping = true;
        const shift = Math.max(dx, -72);
        el.style.transform = `translateX(${shift}px)`;
        el.style.transition = "none";
        if (!icon) {
          icon = document.createElement("span");
          icon.className = "swipe-reply-icon";
          icon.textContent = "\u21A9\uFE0F";
          el.appendChild(icon);
        }
        icon.style.opacity = String(Math.min(1, Math.abs(shift) / 56));
      }, { passive: true });
      const endSwipe = () => {
        var _a4;
        if (!swiping) {
          sx = 0;
          return;
        }
        const dx = parseFloat((el.style.transform.match(/-?[\d.]+/) || [0])[0]);
        el.style.transition = "transform .18s ease";
        el.style.transform = "";
        setTimeout(() => {
          el.style.transition = "";
          icon == null ? void 0 : icon.remove();
          icon = null;
        }, 190);
        sx = 0;
        swiping = false;
        if (dx <= -56) {
          const m = currentMessages.find((x) => x.id === el.dataset.msg);
          if (m && !m._pending) {
            replyTo = m;
            renderReplyBar();
            $("#composer-input").focus();
            try {
              (_a4 = navigator.vibrate) == null ? void 0 : _a4.call(navigator, 15);
            } catch (e) {
            }
          }
        }
      };
      el.addEventListener("touchend", endSwipe);
      el.addEventListener("touchcancel", endSwipe);
    });
  }
  var EMOJIS = ["\u{1F44D}", "\u2764\uFE0F", "\u{1F602}", "\u{1F62E}", "\u{1F622}", "\u{1F64F}", "\u{1F337}", "\u{1F525}", "\u{1F389}", "\u{1F44F}", "\u{1F60D}", "\u{1F914}", "\u{1F60E}", "\u{1F970}", "\u{1F634}", "\u{1F932}", "\u{1F4AF}", "\u2728", "\u{1F339}", "\u2615", "\u{1F375}", "\u26BD", "\u{1F3B5}", "\u2705"];
  function exitMsgSelect() {
    msgSelectMode = false;
    selectedMsgs.clear();
    renderMessages();
    renderMsgSelectBar();
  }
  function renderMsgSelectBar() {
    const bar = $("#msg-select-bar");
    if (!bar) return;
    if (!msgSelectMode) {
      bar.classList.add("hidden");
      bar.innerHTML = "";
      return;
    }
    bar.classList.remove("hidden");
    bar.innerHTML = `<button data-ms="back">\u2192</button><span class="cnt">${selectedMsgs.size} \u0645\u062D\u062F\u062F\u0629</span>
    <button data-ms="reply" title="\u0631\u062F">\u21A9\uFE0F</button>
    <button data-ms="star" title="\u0646\u062C\u0645\u0629">\u2B50</button>
    <button data-ms="delete" title="\u062D\u0630\u0641 \u0631\u0633\u0627\u0626\u0644\u064A">\u{1F5D1}\uFE0F</button>
    <button data-ms="forward" title="\u062A\u062D\u0648\u064A\u0644">\u27A1\uFE0F</button>
    <button data-ms="copy" title="\u0646\u0633\u062E">\u{1F4CB}</button>
    <button data-ms="pin" title="\u062A\u062B\u0628\u064A\u062A">\u{1F4CC}</button>
    <button data-ms="meta" title="\u0627\u0633\u0623\u0644 \u0645\u0633\u0627\u0639\u062F \u0647\u062F\u0631\u0647">\u2728</button>
    <button data-ms="info" title="\u0645\u0639\u0644\u0648\u0645\u0627\u062A">\u2139\uFE0F</button>`;
    bar.querySelectorAll("[data-ms]").forEach((b) => b.onclick = async () => {
      const ids = [...selectedMsgs];
      const msgs = currentMessages.filter((m) => ids.includes(m.id));
      const a = b.dataset.ms;
      if (a === "back") return exitMsgSelect();
      if (a === "reply" && msgs[0]) {
        replyTo = msgs[0];
        renderReplyBar();
        $("#composer-input").focus();
      }
      if (a === "star") {
        for (const id of ids) {
          if (starredSet.has(id)) await sb.from("starred_messages").delete().eq("user_id", me.id).eq("message_id", id);
          else await sb.from("starred_messages").upsert({ user_id: me.id, message_id: id });
        }
        toast("\u062D\u064F\u062F\u0651\u062B\u062A \u0627\u0644\u0646\u062C\u0648\u0645");
      }
      if (a === "delete") {
        const own = msgs.filter((m) => m.sender_id === me.id);
        if (!own.length) toast("\u0644\u0627 \u0631\u0633\u0627\u0626\u0644 \u0644\u0643 \u0628\u064A\u0646 \u0627\u0644\u0645\u062D\u062F\u062F\u0629");
        else if (confirm(`\u062D\u0630\u0641 ${own.length} \u0645\u0646 \u0631\u0633\u0627\u0626\u0644\u0643\u061F`))
          for (const m of own) await sb.from("messages").delete().eq("id", m.id);
      }
      if (a === "forward") return forwardModal(msgs);
      if (a === "copy") copyText(msgs.map((m) => msgText(m) || previewText(m)).join("\n"), "\u0646\u064F\u0633\u062E\u062A");
      if (a === "pin" && ids[0]) {
        await sb.from("chats").update({ pinned_message_id: ids[0] }).eq("id", currentChat.chat.id);
        currentChat.chat.pinned_message_id = ids[0];
        renderPinnedBar();
        toast("\u{1F4CC} \u062B\u064F\u0628\u0651\u062A\u062A \u0627\u0644\u0631\u0633\u0627\u0644\u0629");
      }
      if (a === "meta") openAssistant("\u0627\u0634\u0631\u062D \u0644\u064A \u0647\u0630\u0647 \u0627\u0644\u0631\u0633\u0627\u0644\u0629:\n" + msgs.map((m) => msgText(m)).join("\n"));
      if (a === "info" && msgs[0]) {
        const m = msgs[0];
        const sender = profilesCache.get(m.sender_id);
        openModal(`<h3>\u0645\u0639\u0644\u0648\u0645\u0627\u062A \u0627\u0644\u0631\u0633\u0627\u0644\u0629</h3>
        <p>\u0645\u0646: ${esc((sender == null ? void 0 : sender.display_name) || (sender == null ? void 0 : sender.username) || "")}<br>
        \u0627\u0644\u0648\u0642\u062A: ${new Date(m.created_at).toLocaleString("ar")}<br>
        \u0627\u0644\u0646\u0648\u0639: ${esc(m.kind)}${m.expires_at ? `<br>\u062A\u062E\u062A\u0641\u064A: ${new Date(m.expires_at).toLocaleString("ar")}` : ""}</p>
        <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
        $("#m-close").onclick = closeModal;
        return;
      }
      exitMsgSelect();
      loadMessages();
    });
  }
  function forwardModal(msgs) {
    openModal(`<h3>\u062A\u062D\u0648\u064A\u0644 \u0625\u0644\u0649\u2026</h3>${chats.map((e) => `
    <button class="pick-row" data-fwd="${e.chat.id}">${chatAvatar(e)}
    <span class="row-main"><b>${esc(chatTitle(e))}</b></span></button>`).join("")}
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u0644\u063A\u0627\u0621</button></div>`);
    $("#m-close").onclick = closeModal;
    document.querySelectorAll("[data-fwd]").forEach((b) => b.onclick = async () => {
      for (const m of msgs) {
        let payload = {
          kind: m.kind,
          body: m.body || "",
          media_url: m.media_url,
          file_name: m.file_name,
          file_size: m.file_size,
          meta: m.meta || {}
        };
        if (m.kind === "text") {
          await decryptMessage(m);
          if (isE2eeMsg(m) && m._plain == null) {
            toast("\u0631\u0633\u0627\u0644\u0629 \u0645\u0634\u0641\u0651\u0631\u0629 \u0644\u0627 \u062A\u064F\u0641\u0643 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632 \u2014 \u0644\u0645 \u062A\u064F\u062D\u0648\u0651\u0644");
            continue;
          }
          try {
            payload = {
              kind: "text",
              ...await buildDmTextPayloadForChat(b.dataset.fwd, msgText(m))
            };
          } catch (e) {
            toast("\u062A\u0639\u0630\u0651\u0631 \u062A\u0634\u0641\u064A\u0631 \u0627\u0644\u062A\u062D\u0648\u064A\u0644 \u2014 \u0644\u0645 \u064A\u064F\u0631\u0633\u0644");
            continue;
          }
        }
        await sb.from("messages").insert({
          chat_id: b.dataset.fwd,
          sender_id: me.id,
          ...payload
        });
      }
      closeModal();
      exitMsgSelect();
      toast("\u062D\u064F\u0648\u0651\u0644\u062A \u0627\u0644\u0631\u0633\u0627\u0626\u0644");
    });
  }
  function messageMenu(msgId) {
    const m = currentMessages.find((x) => x.id === msgId);
    if (!m) return;
    openModal(`<div class="emoji-bar">
      ${["\u{1F44D}", "\u2764\uFE0F", "\u{1F602}", "\u{1F62E}", "\u{1F622}", "\u{1F64F}", "\u{1F337}"].map((e) => `<button data-emoji="${e}">${e}</button>`).join("")}
      <button data-a="more-emoji" title="\u0627\u0644\u0645\u0632\u064A\u062F">+</button>
    </div>
    <button class="pick-row" data-a="reply">\u21A9\uFE0F \u0631\u062F</button>
    <button class="pick-row" data-a="select">\u2611\uFE0F \u062A\u062D\u062F\u064A\u062F</button>
    <button class="pick-row" data-a="star">${starredSet.has(msgId) ? "\u0625\u0632\u0627\u0644\u0629 \u0627\u0644\u0646\u062C\u0645\u0629" : "\u2B50 \u062A\u0645\u064A\u064A\u0632 \u0628\u0646\u062C\u0645\u0629"}</button>
    <button class="pick-row" data-a="copy">\u0646\u0633\u062E</button>
    <button class="pick-row" data-a="forward">\u27A1\uFE0F \u062A\u062D\u0648\u064A\u0644</button>
    <button class="pick-row" data-a="pin">\u{1F4CC} \u062A\u062B\u0628\u064A\u062A</button>
    ${m.kind === "text" || m.body ? `<button class="pick-row" data-a="translate">\u{1F310} ${translations[m.id] && shownTranslations.has(m.id) ? "\u0625\u062E\u0641\u0627\u0621 \u0627\u0644\u062A\u0631\u062C\u0645\u0629" : "\u062A\u0631\u062C\u0645\u0629"}</button>
    <button class="pick-row" data-a="remind">\u{1F514} \u0630\u0643\u0651\u0631\u0646\u064A \u0628\u0647\u0630\u0647 \u0627\u0644\u0631\u0633\u0627\u0644\u0629</button>` : ""}
    <button class="pick-row" data-a="meta">\u2728 \u0627\u0633\u0623\u0644 \u0645\u0633\u0627\u0639\u062F \u0647\u062F\u0631\u0647 \u0639\u0646\u0647\u0627</button>
    ${m.sender_id === me.id ? `<button class="pick-row" data-a="delete">\u{1F5D1}\uFE0F \u062D\u0630\u0641</button>` : ""}
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    const react = async (emoji) => {
      await sb.from("reactions").upsert({ message_id: msgId, user_id: me.id, emoji });
      closeModal();
      loadMessages();
    };
    $("#modal-card").querySelectorAll("[data-emoji]").forEach((b) => b.onclick = () => react(b.dataset.emoji));
    $("#modal-card").querySelectorAll("[data-a]").forEach((b) => b.onclick = async () => {
      const a = b.dataset.a;
      if (a === "more-emoji") {
        openModal(`<h3>\u0627\u062E\u062A\u0631 \u062A\u0641\u0627\u0639\u0644\u0627\u064B</h3><div class="emoji-grid">
        ${EMOJIS.map((e) => `<button data-emoji2="${e}">${e}</button>`).join("")}</div>
        <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
        $("#m-close").onclick = closeModal;
        document.querySelectorAll("[data-emoji2]").forEach((x) => x.onclick = () => react(x.dataset.emoji2));
        return;
      }
      closeModal();
      if (a === "reply") {
        replyTo = m;
        renderReplyBar();
        $("#composer-input").focus();
      }
      if (a === "select") {
        msgSelectMode = true;
        selectedMsgs.add(msgId);
        renderMessages();
        renderMsgSelectBar();
      }
      if (a === "star") {
        if (starredSet.has(msgId)) await sb.from("starred_messages").delete().eq("user_id", me.id).eq("message_id", msgId);
        else await sb.from("starred_messages").upsert({ user_id: me.id, message_id: msgId });
        loadMessages();
      }
      if (a === "copy") copyText(msgText(m) || previewText(m), "\u0646\u064F\u0633\u062E\u062A");
      if (a === "forward") forwardModal([m]);
      if (a === "pin") {
        await sb.from("chats").update({ pinned_message_id: msgId }).eq("id", currentChat.chat.id);
        currentChat.chat.pinned_message_id = msgId;
        renderPinnedBar();
        toast("\u{1F4CC} \u062B\u064F\u0628\u0651\u062A\u062A");
      }
      if (a === "translate") {
        if (translations[m.id] && shownTranslations.has(m.id)) {
          shownTranslations.delete(m.id);
          renderMessages();
        } else if (translations[m.id]) {
          shownTranslations.add(m.id);
          renderMessages();
        } else translateModal(m);
      }
      if (a === "remind") reminderModal(msgText(m) || previewText(m));
      if (a === "meta") openAssistant("\u0627\u0634\u0631\u062D \u0644\u064A \u0647\u0630\u0647 \u0627\u0644\u0631\u0633\u0627\u0644\u0629:\n" + msgText(m));
      if (a === "delete") {
        await sb.from("messages").delete().eq("id", msgId);
        loadMessages();
      }
    });
  }
  function renderReplyBar() {
    const bar = $("#reply-bar");
    if (!replyTo) {
      bar.classList.add("hidden");
      bar.innerHTML = "";
      return;
    }
    bar.classList.remove("hidden");
    bar.innerHTML = `<span>\u21A9\uFE0F ${esc(previewText(replyTo))}</span>
    <button id="reply-cancel" style="margin-inline-start:auto">\u2715</button>`;
    $("#reply-cancel").onclick = () => {
      replyTo = null;
      renderReplyBar();
    };
  }
  var composerInput = $("#composer-input");
  composerInput.addEventListener("input", () => {
    const has = composerInput.value.trim().length > 0;
    $("#btn-send").classList.toggle("hidden", !has);
    $("#btn-voice").classList.toggle("hidden", has);
    if (chatChannel && currentChat) {
      chatChannel.send({
        type: "broadcast",
        event: "typing",
        payload: { user_id: me.id, name: me.display_name || me.username }
      });
    }
  });
  function expiresAt() {
    const sec = (currentChat == null ? void 0 : currentChat.chat.disappearing_seconds) || 0;
    return sec ? new Date(Date.now() + sec * 1e3).toISOString() : null;
  }
  async function sendMessage(payload) {
    if (payload.kind === "text" && (currentChat == null ? void 0 : currentChat.chat.type) === "dm" && payload.body) {
      try {
        const enc = await buildDmTextPayload(currentChat.partner, payload.body);
        payload = { ...payload, body: enc.body, meta: { ...payload.meta || {}, ...enc.meta } };
      } catch (e) {
        toast("\u062A\u0639\u0630\u0651\u0631 \u062A\u0634\u0641\u064A\u0631 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632 \u2014 \u0644\u0645 \u062A\u064F\u0631\u0633\u0644 \u062D\u062A\u0649 \u0644\u0627 \u062A\u062E\u0631\u062C \u063A\u064A\u0631 \u0645\u0634\u0641\u0651\u0631\u0629");
        return null;
      }
    }
    const { data, error } = await sb.from("messages").insert({
      chat_id: currentChat.chat.id,
      sender_id: me.id,
      reply_to: (replyTo == null ? void 0 : replyTo.id) || null,
      expires_at: expiresAt(),
      ...payload
    }).select().single();
    replyTo = null;
    renderReplyBar();
    if (error) {
      toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u0625\u0631\u0633\u0627\u0644: " + error.message);
      return null;
    }
    await decryptMessage(data);
    maybeAutoSaveMedia(data);
    return data;
  }
  composerInput.addEventListener("keydown", (e) => {
    var _a4, _b;
    const enterSend = (_b = (_a4 = me == null ? void 0 : me.settings) == null ? void 0 : _a4.enter_to_send) != null ? _b : localStorage.getItem("hadrah-enter-send") !== "0";
    if (e.key === "Enter" && !enterSend) e.preventDefault();
  });
  $("#composer").addEventListener("submit", async (e) => {
    var _a4, _b, _c;
    e.preventDefault();
    const enterSend = (_b = (_a4 = me == null ? void 0 : me.settings) == null ? void 0 : _a4.enter_to_send) != null ? _b : localStorage.getItem("hadrah-enter-send") !== "0";
    if (!enterSend && ((_c = e.submitter) == null ? void 0 : _c.id) !== "btn-send") return;
    const body = composerInput.value.trim();
    if (!body || !currentChat || !canPostHere()) return;
    composerInput.value = "";
    $("#btn-send").classList.add("hidden");
    $("#btn-voice").classList.remove("hidden");
    await sendMessage({ body, kind: "text" });
  });
  function gallerySaveOn() {
    return localStorage.getItem("hadrah-save-gallery") !== "0";
  }
  var MEDIA_FOLDER = {
    image: "Images",
    video: "Video",
    voice: "Audio",
    file: "Documents",
    sticker: "Stickers",
    gif: "Stickers",
    status: "Statuses"
  };
  function mediaFileName(m) {
    if (m.file_name) return m.file_name;
    const ext = m.kind === "video" ? "mp4" : m.kind === "voice" ? "m4a" : m.kind === "sticker" || m.kind === "gif" ? "webp" : "jpg";
    return `HADRAH-${m.id || Date.now()}.${ext}`;
  }
  function mediaMime(m) {
    return m.kind === "video" ? "video/mp4" : m.kind === "voice" ? "audio/mp4" : m.kind === "sticker" || m.kind === "gif" ? "image/webp" : m.kind === "file" ? "application/octet-stream" : (m.file_name || "").endsWith(".mp4") ? "video/mp4" : "image/jpeg";
  }
  function saveMediaToGallery(m, manual) {
    if (!m || !MEDIA_FOLDER[m.kind] || !m.media_url) return;
    if (window.HadrahMedia && window.HadrahMedia.saveToFolder) {
      window.HadrahMedia.saveToFolder(
        m.media_url,
        mediaFileName(m),
        mediaMime(m),
        MEDIA_FOLDER[m.kind]
      );
      if (manual) toast("\u062C\u0627\u0631\u064D \u0627\u0644\u062D\u0641\u0638 \u0641\u064A \u0645\u062C\u0644\u062F \u0647\u062F\u0631\u0647\u2026");
      return;
    }
    if (window.HadrahMedia && window.HadrahMedia.saveFromUrl) {
      window.HadrahMedia.saveFromUrl(m.media_url, mediaFileName(m), mediaMime(m));
      if (manual) toast("\u062C\u0627\u0631\u064D \u0627\u0644\u062D\u0641\u0638 \u0641\u064A \u0627\u0644\u0645\u0639\u0631\u0636\u2026");
      return;
    }
    if (manual) {
      const a = document.createElement("a");
      a.href = m.media_url;
      a.download = mediaFileName(m);
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  }
  function maybeAutoSaveMedia(m) {
    if (lowData || !gallerySaveOn() || !m || !MEDIA_FOLDER[m.kind] || !m.media_url || !m.id) return;
    if (m.created_at && Date.now() - new Date(m.created_at) > 864e5) return;
    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem("hadrah-gallery-saved") || "[]");
    } catch (e) {
    }
    if (saved.includes(m.id)) return;
    saved.push(m.id);
    localStorage.setItem(
      "hadrah-gallery-saved",
      JSON.stringify(saved.slice(-1e3))
    );
    saveMediaToGallery(m, false);
  }
  function maybeSaveStatusMedia(st) {
    if (!st || !["image", "video"].includes(st.kind) || !st.media_url) return;
    maybeAutoSaveMedia({
      ...st,
      kind: "status",
      file_name: `STATUS-${st.id}.${st.kind === "video" ? "mp4" : "jpg"}`
    });
  }
  window.__hadrahMediaEvent = (json) => {
    let ev;
    try {
      ev = JSON.parse(json);
    } catch (e) {
      return;
    }
    if (ev.type === "folders") {
      if (!localStorage.getItem("hadrah-folders-ready")) {
        localStorage.setItem("hadrah-folders-ready", "1");
        toast("\u0623\u064F\u0646\u0634\u0626\u062A \u0645\u062C\u0644\u062F\u0627\u062A \u0647\u062F\u0631\u0647: Android/media/app.hadrah/Hadrah");
      }
    } else if (ev.type === "saved") toast("\u062D\u064F\u0641\u0638 \u0641\u064A " + (ev.message || "\u0645\u062C\u0644\u062F \u0647\u062F\u0631\u0647"));
    else if (ev.type === "error") toast("\u26A0\uFE0F " + (ev.message || "\u062A\u0639\u0630\u0631 \u0627\u0644\u062D\u0641\u0638"));
  };
  var activeUpload = null;
  function storagePathFor(file, extOverride) {
    const ext = extOverride || (file.name || "bin").split(".").pop() || "bin";
    return `${me.id}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
  }
  async function uploadObject(file, path, opts = {}) {
    const { data: { session } } = await sb.auth.getSession();
    const url = `${SUPABASE_URL}/storage/v1/object/media/${path}`;
    const publicUrl = sb.storage.from("media").getPublicUrl(path).data.publicUrl;
    const ok = await new Promise((resolve) => {
      var _a4;
      const xhr = new XMLHttpRequest();
      if (opts.trackActive !== false) activeUpload = xhr;
      (_a4 = opts.onXhr) == null ? void 0 : _a4.call(opts, xhr);
      xhr.open("POST", url);
      xhr.setRequestHeader("apikey", SUPABASE_ANON_KEY);
      if (session == null ? void 0 : session.access_token)
        xhr.setRequestHeader("Authorization", "Bearer " + session.access_token);
      xhr.setRequestHeader("x-upsert", "false");
      xhr.setRequestHeader("cache-control", "31536000");
      if (file.type) xhr.setRequestHeader("Content-Type", file.type);
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && opts.onProgress)
          opts.onProgress(Math.round(e.loaded / e.total * 100));
      };
      xhr.onload = () => resolve(xhr.status >= 200 && xhr.status < 300);
      xhr.onerror = () => resolve(false);
      xhr.onabort = () => resolve(false);
      xhr.send(file);
    });
    if (activeUpload && opts.trackActive !== false) activeUpload = null;
    return ok ? publicUrl : null;
  }
  async function uploadMedia(file, kind, opts = {}) {
    const publicUrl = await uploadObject(file, storagePathFor(file), opts);
    if (!publicUrl) {
      if (!opts.silent) toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u0631\u0641\u0639 \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0648\u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B");
      return null;
    }
    return sendMessage({
      kind,
      media_url: publicUrl,
      file_name: file.name,
      file_size: file.size,
      body: opts.caption || "",
      meta: opts.meta || {}
    });
  }
  var VIDEO_MAX_MB = 50;
  var VIDEO_MAX_SEC = 180;
  async function compressVideoFile(file, info, onLabel) {
    var _a4, _b, _c;
    const maxDim = Math.max(info.width || 0, info.height || 0);
    if (!info.canDecode || !window.MediaRecorder || !document.createElement("canvas").captureStream)
      return null;
    const capDim = lowData ? 480 : 720;
    if (file.size <= (lowData ? 6e5 : 18e5) && maxDim <= (lowData ? 640 : 1280)) return null;
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    v.playsInline = true;
    v.preload = "auto";
    v.src = url;
    let raf = 0, timer = 0, audioCtx2 = null;
    try {
      await waitMediaEvent(v, ["loadedmetadata", "error"], 6e3);
      if (!v.videoWidth) return null;
      const scale = Math.min(1, capDim / Math.max(v.videoWidth, v.videoHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(2, Math.round(v.videoWidth * scale / 2) * 2);
      canvas.height = Math.max(2, Math.round(v.videoHeight * scale / 2) * 2);
      const ctx = canvas.getContext("2d");
      const stream = canvas.captureStream(30);
      try {
        audioCtx2 = new (window.AudioContext || window.webkitAudioContext)();
        await audioCtx2.resume().catch(() => {
        });
        const srcNode = audioCtx2.createMediaElementSource(v);
        const dest = audioCtx2.createMediaStreamDestination();
        srcNode.connect(dest);
        dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
      } catch (e) {
        try {
          (_c = ((_a4 = v.captureStream) == null ? void 0 : _a4.call(v)) || ((_b = v.mozCaptureStream) == null ? void 0 : _b.call(v))) == null ? void 0 : _c.getAudioTracks().forEach((t) => stream.addTrack(t));
        } catch (e2) {
        }
        v.muted = true;
      }
      const mime = [
        "video/mp4;codecs=avc1.640028,mp4a.40.2",
        "video/mp4",
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm"
      ].find((m) => {
        try {
          return MediaRecorder.isTypeSupported(m);
        } catch (e) {
          return false;
        }
      });
      if (!mime) return null;
      const dur = info.duration || finiteDuration(v) || 2;
      const videoBits = Math.round(lowData ? Math.min(6e5, Math.max(22e4, 9e5 * 8 / Math.max(1, dur))) : Math.min(16e5, Math.max(45e4, 22e5 * 8 / Math.max(1, dur))));
      const rec = new MediaRecorder(
        stream,
        {
          mimeType: mime,
          videoBitsPerSecond: videoBits,
          audioBitsPerSecond: lowData ? 4e4 : 64e3
        }
      );
      const chunks = [];
      rec.ondataavailable = (e) => {
        var _a5;
        if ((_a5 = e.data) == null ? void 0 : _a5.size) chunks.push(e.data);
      };
      const stopped = new Promise((res) => {
        rec.onstop = res;
      });
      const draw = () => {
        try {
          ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
        } catch (e) {
        }
        if (!v.ended && !v.paused) raf = requestAnimationFrame(draw);
      };
      onLabel == null ? void 0 : onLabel("\u062C\u0627\u0631\u064D \u0636\u063A\u0637 \u0627\u0644\u0641\u064A\u062F\u064A\u0648\u2026");
      rec.start(250);
      await v.play();
      draw();
      await Promise.race([
        waitMediaEvent(v, ["ended", "error"], (dur + 10) * 1e3),
        new Promise((res) => {
          timer = setTimeout(res, (dur + 10) * 1e3);
        })
      ]);
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      if (rec.state !== "inactive") rec.stop();
      await stopped;
      const type = rec.mimeType || mime.split(";")[0];
      const blob = new Blob(chunks, { type });
      if (!blob.size || blob.size >= file.size * 0.9) return null;
      const ext = type.includes("mp4") ? "mp4" : "webm";
      return new File([blob], `hadrah-video-${Date.now()}.${ext}`, { type });
    } catch (e) {
      return null;
    } finally {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      try {
        v.pause();
      } catch (e) {
      }
      v.removeAttribute("src");
      try {
        v.load();
      } catch (e) {
      }
      URL.revokeObjectURL(url);
      try {
        await (audioCtx2 == null ? void 0 : audioCtx2.close());
      } catch (e) {
      }
    }
  }
  function updatePendingUi(p) {
    const el = document.querySelector(`[data-msg="${p.id}"] .pending-veil`);
    if (!el) return;
    const label = el.querySelector(".pending-status");
    const bar = el.querySelector(".pending-bar i");
    if (label) label.textContent = p._pending.label || "";
    if (bar) bar.style.width = (p._pending.progress || 0) + "%";
  }
  function setPending(p, patch) {
    Object.assign(p._pending, patch);
    updatePendingUi(p);
  }
  function cancelPendingVideo(p) {
    var _a4;
    p._pending.cancelled = true;
    try {
      (_a4 = p._pending.xhr) == null ? void 0 : _a4.abort();
    } catch (e) {
    }
    pendingMessages = pendingMessages.filter((x) => x.id !== p.id);
    if (p._pending.localUrl) URL.revokeObjectURL(p._pending.localUrl);
    if ((currentChat == null ? void 0 : currentChat.chat.id) === p.chat_id) renderMessages();
  }
  async function sendPendingVideo(p) {
    if (p._pending.busy) return;
    p._pending.busy = true;
    p._pending.cancelled = false;
    setPending(p, { status: "preparing", progress: 0, label: "\u062C\u0627\u0631\u064D \u062A\u062C\u0647\u064A\u0632 \u0627\u0644\u0641\u064A\u062F\u064A\u0648\u2026" });
    if ((currentChat == null ? void 0 : currentChat.chat.id) === p.chat_id) renderMessages();
    try {
      const posterPromise = p._pending.posterRemoteUrl ? Promise.resolve(p._pending.posterRemoteUrl) : p._pending.posterBlob ? uploadObject(
        p._pending.posterBlob,
        storagePathFor({ name: "poster.jpg" }, "jpg"),
        { trackActive: false }
      ).then((u) => {
        p._pending.posterRemoteUrl = u;
        return u;
      }) : Promise.resolve(null);
      let file = p._pending.compressedFile || p._pending.file;
      if (!p._pending.compressedFile && !p._pending.compressTried) {
        p._pending.compressTried = true;
        const compressed = await compressVideoFile(
          p._pending.file,
          p._pending.info,
          (label) => setPending(p, { label })
        );
        if (compressed) {
          p._pending.compressedFile = compressed;
          file = compressed;
        }
      }
      if (p._pending.cancelled) return;
      setPending(p, {
        status: "uploading",
        progress: 0,
        label: `\u062C\u0627\u0631\u064D \u0627\u0644\u0631\u0641\u0639\u2026 ${fmtSize(file.size)}`
      });
      const [videoUrl, posterUrl] = await Promise.all([
        uploadObject(file, storagePathFor(file), {
          trackActive: false,
          onXhr: (xhr) => {
            p._pending.xhr = xhr;
          },
          onProgress: (pct) => setPending(
            p,
            { progress: pct, label: `\u062C\u0627\u0631\u064D \u0627\u0644\u0631\u0641\u0639\u2026 ${pct}%` }
          )
        }),
        posterPromise
      ]);
      if (p._pending.cancelled) return;
      if (!videoUrl) throw new Error("upload-failed");
      setPending(p, { status: "saving", progress: 100, label: "\u062C\u0627\u0631\u064D \u0627\u0644\u0625\u0631\u0633\u0627\u0644\u2026" });
      const info = p._pending.info;
      const { data, error } = await sb.from("messages").insert({
        chat_id: p.chat_id,
        sender_id: me.id,
        kind: "video",
        body: p.body || "",
        media_url: videoUrl,
        file_name: file.name,
        file_size: file.size,
        reply_to: p.reply_to || null,
        expires_at: p.expires_at || null,
        meta: {
          client_id: p.id,
          duration: info.duration ? Math.round(info.duration * 10) / 10 : 0,
          width: info.width || 0,
          height: info.height || 0,
          poster_url: posterUrl || "",
          original_size: p._pending.file.size,
          compressed: file !== p._pending.file
        }
      }).select().single();
      if (error) throw error;
      pendingMessages = pendingMessages.filter((x) => x.id !== p.id);
      if ((currentChat == null ? void 0 : currentChat.chat.id) === p.chat_id && !currentMessages.some((m) => m.id === data.id)) {
        currentMessages.push(data);
        renderMessages();
      }
      if (p._pending.localUrl) URL.revokeObjectURL(p._pending.localUrl);
    } catch (e) {
      if (p._pending.cancelled) return;
      setPending(p, { status: "error", label: "\u0641\u0634\u0644 \u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0627\u062A\u0635\u0627\u0644" });
      if ((currentChat == null ? void 0 : currentChat.chat.id) === p.chat_id) renderMessages();
      toast("\u062A\u0639\u0630\u0631 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u2014 \u0627\u0636\u063A\u0637 \u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u0641\u064A \u0627\u0644\u0641\u0642\u0627\u0639\u0629");
    } finally {
      p._pending.busy = false;
    }
  }
  function closeMediaPreview() {
    var _a4;
    const el = document.querySelector("#media-preview");
    if (el) {
      (_a4 = el.querySelector("video")) == null ? void 0 : _a4.pause();
      if (el._url && !el._keepUrl) URL.revokeObjectURL(el._url);
      el.remove();
    }
    if (activeUpload) {
      activeUpload.abort();
    }
  }
  async function openMediaPreview(file) {
    closeMediaPreview();
    const isVideo = file.type.startsWith("video/");
    if (isVideo && file.size > VIDEO_MAX_MB * 1048576)
      return toast(`\u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0623\u0643\u0628\u0631 \u0645\u0646 ${VIDEO_MAX_MB} \u0645\u064A\u063A\u0627\u0628\u0627\u064A\u062A \u0644\u0644\u0625\u0631\u0633\u0627\u0644 \u0641\u064A \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u2014 \u0642\u0635\u0651\u0647\u060C \u0623\u0648 \u0623\u0631\u0633\u0644\u0647 \u0628\u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0642\u0631\u064A\u0628\u0629 \u0645\u0646 \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0628\u0644\u0627 \u0625\u0646\u062A\u0631\u0646\u062A \u0648\u0628\u062D\u062C\u0645\u0647 \u0627\u0644\u0643\u0627\u0645\u0644`);
    const url = URL.createObjectURL(file);
    const el = document.createElement("div");
    el.className = "media-preview";
    el.id = "media-preview";
    el._url = url;
    el.innerHTML = `<button class="mp-close" aria-label="\u0625\u0644\u063A\u0627\u0621">\u2715</button>
    <div class="mp-media">${isVideo ? `<img class="mp-bg hidden" alt="" aria-hidden="true">
         <video src="${url}" playsinline autoplay muted loop preload="auto"></video>
         <button class="mp-bigplay hidden" aria-label="\u062A\u0634\u063A\u064A\u0644">\u25B6</button>
         <span class="mp-info">\u062C\u0627\u0631\u064D \u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0641\u064A\u062F\u064A\u0648\u2026</span>` : `<img src="${url}" alt="\u0645\u0639\u0627\u064A\u0646\u0629">`}</div>
    <div class="mp-prog hidden"><i></i></div>
    <div class="mp-bar">
      <input class="mp-cap" placeholder="\u0625\u0636\u0627\u0641\u0629 \u0634\u0631\u062D \u062A\u0648\u0636\u064A\u062D\u064A\u2026">
      <button class="mp-send" aria-label="\u0625\u0631\u0633\u0627\u0644">\u27A4</button>
    </div>`;
    document.body.appendChild(el);
    el.querySelector(".mp-close").onclick = closeMediaPreview;
    const cap = el.querySelector(".mp-cap");
    let info = null;
    if (isVideo) {
      const v = el.querySelector("video");
      const bigPlay = el.querySelector(".mp-bigplay");
      const infoEl = el.querySelector(".mp-info");
      const toggle = () => v.paused ? v.play().catch(() => {
      }) : v.pause();
      v.addEventListener("click", toggle);
      bigPlay.onclick = toggle;
      const paintPlay = () => bigPlay.classList.toggle("hidden", !v.paused);
      v.addEventListener("play", paintPlay);
      v.addEventListener("pause", paintPlay);
      info = await probeVideoFile(file, url);
      if (!el.isConnected) return;
      if (info.duration > VIDEO_MAX_SEC) {
        closeMediaPreview();
        return toast(`\u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0623\u0637\u0648\u0644 \u0645\u0646 ${VIDEO_MAX_SEC / 60} \u062F\u0642\u0627\u0626\u0642 \u2014 \u0642\u0635\u0651\u0647 \u0642\u0628\u0644 \u0627\u0644\u0625\u0631\u0633\u0627\u0644`);
      }
      if (info.posterUrl) {
        v.poster = info.posterUrl;
        const bg = el.querySelector(".mp-bg");
        bg.src = info.posterUrl;
        bg.classList.remove("hidden");
      }
      infoEl.textContent = [
        info.duration ? fmtDur(info.duration) : "",
        fmtSize(file.size),
        file.size > 18e5 ? "\u0633\u064A\u064F\u0636\u063A\u0637 \u062A\u0644\u0642\u0627\u0626\u064A\u0627\u064B \u0642\u0628\u0644 \u0627\u0644\u0631\u0641\u0639" : "",
        info.canDecode ? "" : "\u062A\u0639\u0630\u0651\u0631\u062A \u0645\u0639\u0627\u064A\u0646\u0629 \u0647\u0630\u0627 \u0627\u0644\u062A\u0631\u0645\u064A\u0632 \u0639\u0644\u0649 \u0627\u0644\u062C\u0647\u0627\u0632"
      ].filter(Boolean).join(" \xB7 ");
      if (v.paused && info.canDecode) {
        try {
          v.currentTime = Math.min(0.5, info.duration ? info.duration / 2 : 0.1);
        } catch (e) {
        }
      }
      paintPlay();
    }
    el.querySelector(".mp-send").onclick = async () => {
      if (!isVideo) {
        const prog = el.querySelector(".mp-prog"), bar = prog.querySelector("i");
        prog.classList.remove("hidden");
        el.querySelector(".mp-send").disabled = true;
        const toSend = await compressImageFile(file);
        if (toSend !== file)
          toast(`\u{1F4F6} \u0636\u064F\u063A\u0637\u062A \u0627\u0644\u0635\u0648\u0631\u0629 ${fmtSize(file.size)} \u2190 ${fmtSize(toSend.size)}`);
        const sent = await uploadMedia(toSend, "image", {
          caption: cap.value.trim(),
          onProgress: (p2) => {
            bar.style.width = p2 + "%";
          }
        });
        closeMediaPreview();
        if (sent) loadMessages();
        return;
      }
      const chatId = currentChat.chat.id;
      const p = {
        id: "local-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
        chat_id: chatId,
        sender_id: me.id,
        kind: "video",
        body: cap.value.trim(),
        media_url: url,
        created_at: (/* @__PURE__ */ new Date()).toISOString(),
        reply_to: (replyTo == null ? void 0 : replyTo.id) || null,
        expires_at: expiresAt(),
        meta: {
          duration: (info == null ? void 0 : info.duration) || 0,
          width: (info == null ? void 0 : info.width) || 0,
          height: (info == null ? void 0 : info.height) || 0,
          poster_url: (info == null ? void 0 : info.posterUrl) || ""
        },
        _pending: {
          status: "preparing",
          progress: 0,
          label: "\u062C\u0627\u0631\u064D \u062A\u062C\u0647\u064A\u0632 \u0627\u0644\u0641\u064A\u062F\u064A\u0648\u2026",
          file,
          info: info || {},
          posterBlob: (info == null ? void 0 : info.posterBlob) || null,
          localUrl: url,
          busy: false
        }
      };
      replyTo = null;
      renderReplyBar();
      pendingMessages.push(p);
      el._keepUrl = true;
      closeMediaPreview();
      if ((currentChat == null ? void 0 : currentChat.chat.id) === chatId) renderMessages();
      sendPendingVideo(p);
    };
  }
  var attachAccept = "";
  $("#btn-attach").addEventListener("click", () => {
    if (!canPostHere()) return toast("\u0644\u0627 \u064A\u0645\u0643\u0646\u0643 \u0627\u0644\u0646\u0634\u0631 \u0647\u0646\u0627");
    openModal(`<h3>\u0625\u0631\u0641\u0627\u0642</h3><div class="attach-grid">
    <button data-att="photo"><span class="ic">\u{1F5BC}\uFE0F</span>\u0635\u0648\u0631\u0629 \u0645\u0646 \u0627\u0644\u0645\u0639\u0631\u0636</button>
    <button data-att="video"><span class="ic">\u{1F3A5}</span>\u0641\u064A\u062F\u064A\u0648 \u0645\u0646 \u0627\u0644\u0645\u0639\u0631\u0636</button>
    <button data-att="file"><span class="ic">\u{1F4C4}</span>\u0645\u0644\u0641</button>
    <button data-att="poll"><span class="ic">\u{1F4CA}</span>\u0627\u0633\u062A\u0637\u0644\u0627\u0639</button>
    <button data-att="event"><span class="ic">\u{1F4C5}</span>\u0645\u0646\u0627\u0633\u0628\u0629</button>
    <button data-att="gif"><span class="ic">\u{1F39E}\uFE0F</span>GIF</button>
    <button data-att="sticker"><span class="ic">\u{1F3F7}\uFE0F</span>\u0645\u0644\u0635\u0642</button>
    <button data-att="schedule"><span class="ic">\u23F0</span>\u0631\u0633\u0627\u0644\u0629 \u0645\u062C\u062F\u0648\u0644\u0629</button>
    <button data-att="reminder"><span class="ic">\u{1F514}</span>\u062A\u0630\u0643\u064A\u0631</button>
    <button data-att="location"><span class="ic">\u{1F4CD}</span>\u0645\u0648\u0642\u0639 \u0645\u0628\u0627\u0634\u0631</button>
    </div>
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    document.querySelectorAll("[data-att]").forEach((b) => b.onclick = () => {
      const a = b.dataset.att;
      closeModal();
      if (a === "photo" || a === "video" || a === "file") {
        attachAccept = a === "photo" ? "image/*" : a === "video" ? "video/*" : "";
        const fi = $("#file-input");
        fi.accept = attachAccept;
        fi.click();
      }
      if (a === "poll") pollModal();
      if (a === "event") eventModal();
      if (a === "gif") gifModal();
      if (a === "sticker") stickerModal();
      if (a === "schedule") scheduleModal();
      if (a === "reminder") reminderModal(composerInput.value.trim());
      if (a === "location") liveLocationModal();
    });
  });
  $("#file-input").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file || !currentChat) return;
    if (file.type.startsWith("image/") || file.type.startsWith("video/"))
      return openMediaPreview(file);
    toast("\u062C\u0627\u0631\u064D \u0631\u0641\u0639 " + file.name + "\u2026");
    await uploadMedia(file, "file");
  });
  var cameraResultHandler = null;
  window.__hadrahCameraResult = async (url, mode, error) => {
    const handler = cameraResultHandler;
    cameraResultHandler = null;
    if (error) {
      if (error === "denied")
        toast("\u0625\u0630\u0646 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0645\u0631\u0641\u0648\u0636 \u2014 \u0641\u0639\u0651\u0644\u0647 \u0645\u0646 \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0647\u0627\u062A\u0641 \u2190 \u0627\u0644\u062A\u0637\u0628\u064A\u0642\u0627\u062A \u2190 \u0647\u062F\u0631\u0647 \u2190 \u0627\u0644\u0623\u0630\u0648\u0646\u0627\u062A \u2190 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627");
      else if (error === "nocamera")
        toast("\u0644\u0627 \u064A\u0648\u062C\u062F \u062A\u0637\u0628\u064A\u0642 \u0643\u0627\u0645\u064A\u0631\u0627 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632");
      else if (error !== "cancelled")
        toast("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u0627\u0644\u062A\u0642\u0627\u0637 \u2014 \u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B");
      return;
    }
    if (!url || !handler) return;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("fetch " + res.status);
      const blob = await res.blob();
      const name = url.split("/").pop() || (mode === "video" ? "VID.mp4" : "IMG.jpg");
      const type = blob.type || (mode === "video" ? "video/mp4" : "image/jpeg");
      handler(new File([blob], name, { type }));
    } catch (e) {
      toast("\u062A\u0639\u0630\u0651\u0631 \u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0635\u0648\u0631\u0629 \u0627\u0644\u0645\u0644\u062A\u0642\u0637\u0629 \u2014 \u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B");
    }
  };
  function captureWithCamera(mode, onFile) {
    if (window.HadrahCamera && window.HadrahCamera.capture) {
      cameraResultHandler = onFile;
      window.HadrahCamera.capture(mode);
      return;
    }
    const inp = $("#camera-input");
    inp.accept = mode === "video" ? "video/*" : "image/*";
    inp.onchange = () => {
      const file = inp.files[0];
      inp.value = "";
      if (file) onFile(file);
    };
    inp.click();
  }
  var cameraLongPress = false;
  var cameraPressTimer = null;
  var btnCamera = $("#btn-camera");
  btnCamera.addEventListener("pointerdown", () => {
    cameraLongPress = false;
    cameraPressTimer = setTimeout(() => {
      cameraLongPress = true;
      if (!canPostHere()) return toast("\u0644\u0627 \u064A\u0645\u0643\u0646\u0643 \u0627\u0644\u0646\u0634\u0631 \u0647\u0646\u0627");
      captureWithCamera("video", (f) => {
        if (currentChat) openMediaPreview(f);
      });
    }, 550);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => btnCamera.addEventListener(ev, () => clearTimeout(cameraPressTimer)));
  btnCamera.addEventListener("click", () => {
    if (cameraLongPress) {
      cameraLongPress = false;
      return;
    }
    if (!canPostHere()) return toast("\u0644\u0627 \u064A\u0645\u0643\u0646\u0643 \u0627\u0644\u0646\u0634\u0631 \u0647\u0646\u0627");
    if (!localStorage.getItem("hadrah-cam-hint")) {
      localStorage.setItem("hadrah-cam-hint", "1");
      toast("\u0627\u0636\u063A\u0637 \u0645\u0637\u0648\u0644\u0627\u064B \u0639\u0644\u0649 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0644\u062A\u0635\u0648\u064A\u0631 \u0641\u064A\u062F\u064A\u0648");
    }
    captureWithCamera("photo", (f) => {
      if (currentChat) openMediaPreview(f);
    });
  });
  function gifModal() {
    const gifs = ["\u{1F602}", "\u{1F389}", "\u{1F525}", "\u2764\uFE0F", "\u{1F44F}", "\u{1F60E}", "\u{1F337}", "\u2615", "\u26BD", "\u{1F3B5}", "\u2728", "\u{1F932}"];
    openModal(`<h3>GIF (\u0628\u0637\u0627\u0642\u0627\u062A \u0645\u062A\u062D\u0631\u0643\u0629 \u0645\u0648\u0644\u0651\u062F\u0629)</h3><div class="emoji-grid">
    ${gifs.map((e) => `<button data-gif="${e}"><span class="gif-card" style="display:block">${e}</span></button>`).join("")}</div>
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    document.querySelectorAll("[data-gif]").forEach((b) => b.onclick = async () => {
      closeModal();
      await sendMessage({ kind: "gif", body: b.dataset.gif });
    });
  }
  $("#btn-emoji").addEventListener("click", () => {
    openModal(`<h3>\u0625\u064A\u0645\u0648\u062C\u064A \u0648\u0645\u0644\u0635\u0642\u0627\u062A</h3>
    <div class="tabs"><button class="chip active" id="tab-emoji">\u0625\u064A\u0645\u0648\u062C\u064A</button>
    <button class="chip" id="tab-sticker">\u0645\u0644\u0635\u0642\u0627\u062A</button></div>
    <div class="emoji-grid">${EMOJIS.map((e) => `<button data-ins-emoji="${e}">${e}</button>`).join("")}</div>
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    $("#tab-sticker").onclick = stickerModal;
    document.querySelectorAll("[data-ins-emoji]").forEach((b) => b.onclick = () => {
      composerInput.value += b.dataset.insEmoji;
      composerInput.dispatchEvent(new Event("input"));
      closeModal();
      composerInput.focus();
    });
  });
  function pollModal() {
    openModal(`<h3>\u0627\u0633\u062A\u0637\u0644\u0627\u0639 \u062C\u062F\u064A\u062F</h3>
    <label>\u0627\u0644\u0633\u0624\u0627\u0644 <input type="text" id="poll-q" placeholder="\u0633\u0624\u0627\u0644 \u0627\u0644\u0627\u0633\u062A\u0637\u0644\u0627\u0639"></label>
    <label>\u0627\u0644\u062E\u064A\u0627\u0631\u0627\u062A (\u0643\u0644 \u062E\u064A\u0627\u0631 \u0641\u064A \u0633\u0637\u0631)
      <textarea id="poll-opts" rows="4" placeholder="\u0646\u0639\u0645&#10;\u0644\u0627"></textarea></label>
    <div class="modal-actions"><button class="btn primary" id="poll-send">\u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0627\u0633\u062A\u0637\u0644\u0627\u0639</button>
    <button class="btn" id="m-close">\u0625\u0644\u063A\u0627\u0621</button></div>`);
    $("#m-close").onclick = closeModal;
    $("#poll-send").onclick = async () => {
      const question = $("#poll-q").value.trim();
      const options = $("#poll-opts").value.split("\n").map((x) => x.trim()).filter(Boolean);
      if (!question || options.length < 2) return toast("\u0627\u0643\u062A\u0628 \u0627\u0644\u0633\u0624\u0627\u0644 \u0648\u062E\u064A\u0627\u0631\u064A\u0646 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644");
      closeModal();
      await sendMessage({ kind: "poll", body: question, meta: { question, options } });
    };
  }
  function eventModal() {
    openModal(`<h3>\u0645\u0646\u0627\u0633\u0628\u0629 \u062C\u062F\u064A\u062F\u0629</h3>
    <label>\u0627\u0644\u0639\u0646\u0648\u0627\u0646 <input type="text" id="ev-title" placeholder="\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0629"></label>
    <label>\u0627\u0644\u0645\u0648\u0639\u062F <input type="datetime-local" id="ev-when" style="background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:12px;color:var(--text)"></label>
    <div class="modal-actions"><button class="btn primary" id="ev-send">\u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0629</button>
    <button class="btn" id="m-close">\u0625\u0644\u063A\u0627\u0621</button></div>`);
    $("#m-close").onclick = closeModal;
    $("#ev-send").onclick = async () => {
      const title = $("#ev-title").value.trim();
      const when = $("#ev-when").value;
      if (!title) return toast("\u0627\u0643\u062A\u0628 \u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0629");
      const starts_at = when ? new Date(when).toISOString() : null;
      closeModal();
      await sendMessage({ kind: "event", body: title, meta: { title, starts_at } });
      await sb.from("events").insert({ chat_id: currentChat.chat.id, creator_id: me.id, title, starts_at });
    };
  }
  var REC_MAX_SEC = 300;
  var recState = null;
  function recBarEl() {
    return $("#rec-bar");
  }
  function renderRecBar() {
    const bar = recBarEl();
    if (!recState) {
      bar.classList.add("hidden");
      bar.innerHTML = "";
      return;
    }
    bar.classList.remove("hidden");
    const s = recState;
    if (s.phase === "preview") {
      bar.innerHTML = `<button data-rec="del" title="\u062D\u0630\u0641">\u{1F5D1}\uFE0F</button>
      <button data-rec="play" title="\u0645\u0639\u0627\u064A\u0646\u0629">${s.previewAudio && !s.previewAudio.paused ? "\u23F8" : "\u25B6"}</button>
      <span class="rec-time">${fmtDur(s.seconds)}</span>
      <span class="rec-wave">${s.wave.map((h) => `<i style="height:${h}%"></i>`).join("")}</span>
      <button class="rec-send" data-rec="send" title="\u0625\u0631\u0633\u0627\u0644">\u27A4</button>`;
    } else {
      bar.innerHTML = `<span class="rec-dot"></span>
      <span class="rec-time">${fmtDur(s.seconds)}</span>
      <span class="rec-wave">${s.wave.slice(-42).map((h) => `<i style="height:${h}%"></i>`).join("")}</span>
      ${s.locked ? `<button data-rec="pause" title="\u0625\u064A\u0642\u0627\u0641 \u0645\u0624\u0642\u062A">${s.paused ? "\u25B6" : "\u23F8"}</button>
           <button data-rec="del" title="\u062D\u0630\u0641">\u{1F5D1}\uFE0F</button>
           <button class="rec-send" data-rec="send" title="\u0625\u0631\u0633\u0627\u0644">\u27A4</button>` : `<span class="rec-hint">\u2B06 \u0627\u0633\u062D\u0628 \u0644\u0644\u0623\u0639\u0644\u0649 \u0644\u0644\u0642\u0641\u0644 \xB7 \u0627\u0633\u062D\u0628 \u062C\u0627\u0646\u0628\u0627\u064B \u0644\u0644\u0625\u0644\u063A\u0627\u0621</span>`}`;
    }
    bar.querySelectorAll("[data-rec]").forEach((b) => b.onclick = () => recAction(b.dataset.rec));
  }
  function recAction(a) {
    const s = recState;
    if (!s) return;
    if (a === "del") return cancelRecording();
    if (a === "pause") {
      if (s.paused) {
        s.recorder.resume();
        s.paused = false;
        startRecTranscription(s);
      } else {
        s.recorder.pause();
        s.paused = true;
        stopRecTranscription();
      }
      renderRecBar();
      return;
    }
    if (a === "play") {
      if (!s.previewAudio) {
        s.previewAudio = new Audio(URL.createObjectURL(s.blob));
        s.previewAudio.onended = renderRecBar;
      }
      if (s.previewAudio.paused) s.previewAudio.play().catch(() => {
      });
      else s.previewAudio.pause();
      setTimeout(renderRecBar, 60);
      return;
    }
    if (a === "send") return finishRecording(true);
  }
  function cleanupRec() {
    var _a4, _b;
    stopRecTranscription();
    if (!recState) return;
    clearInterval(recState.timer);
    cancelAnimationFrame(recState.raf);
    (_a4 = recState.stream) == null ? void 0 : _a4.getTracks().forEach((t) => t.stop());
    (_b = recState.previewAudio) == null ? void 0 : _b.pause();
    recState = null;
    $("#btn-voice").classList.remove("rec-hold");
    renderRecBar();
  }
  function cancelRecording() {
    if (!recState) return;
    const s = recState;
    s.cancelled = true;
    try {
      if (s.recorder.state !== "inactive") s.recorder.stop();
    } catch (e) {
    }
    cleanupRec();
    toast("\u0623\u064F\u0644\u063A\u064A \u0627\u0644\u062A\u0633\u062C\u064A\u0644");
  }
  async function finishRecording(send) {
    const s = recState;
    if (!s) return;
    if (s.phase === "preview") {
      const blob = s.blob, seconds = s.seconds, wave = s.wave;
      const transcript = (s.transcript || "").trim();
      cleanupRec();
      if (send) await sendVoiceBlob(blob, seconds, wave, transcript);
      return;
    }
    s.sendOnStop = send;
    try {
      s.recorder.stop();
    } catch (e) {
      cleanupRec();
    }
  }
  async function sendVoiceBlob(blob, seconds, wave, transcript) {
    const ext = (blob.type || "").includes("mp4") ? "m4a" : (blob.type || "").includes("ogg") ? "ogg" : "webm";
    const file = new File([blob], `voice-${Date.now()}.${ext}`, { type: blob.type || "audio/webm" });
    toast("\u062C\u0627\u0631\u064D \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0627\u0644\u0635\u0648\u062A\u064A\u0629\u2026");
    const sent = await uploadMedia(file, "voice", {
      meta: {
        duration: Math.round(seconds),
        duration_ms: Math.round(seconds * 1e3),
        wave: wave.slice(-28),
        ...transcript ? { transcript: transcript.slice(0, 4e3) } : {}
      }
    });
    if (sent) loadMessages();
  }
  async function startRecording() {
    if (!currentChat || recState) return;
    if (!canPostHere()) return toast("\u0644\u0627 \u064A\u0645\u0643\u0646\u0643 \u0627\u0644\u0646\u0634\u0631 \u0647\u0646\u0627");
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      if (e.name === "NotAllowedError" || e.name === "SecurityError")
        toast("\u0644\u0645 \u064A\u064F\u0633\u0645\u062D \u0628\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646 \u2014 \u0641\u0639\u0651\u0644 \u0627\u0644\u0625\u0630\u0646 \u0645\u0646 \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0647\u0627\u062A\u0641 \u2190 \u0627\u0644\u062A\u0637\u0628\u064A\u0642\u0627\u062A \u2190 \u0647\u062F\u0631\u0647 \u2190 \u0627\u0644\u0623\u0630\u0648\u0646\u0627\u062A\u060C \u062B\u0645 \u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B");
      else
        toast(`\u062A\u0639\u0630\u0631 \u0627\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646 (${e.name || "\u062E\u0637\u0623"}) \u2014 \u0623\u063A\u0644\u0642 \u0623\u064A \u062A\u0637\u0628\u064A\u0642 \u064A\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646 \u0648\u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B`);
      return false;
    }
    const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
    const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : void 0);
    const s = recState = {
      recorder,
      stream,
      chunks: [],
      wave: [],
      seconds: 0,
      locked: false,
      paused: false,
      phase: "recording",
      startedAt: Date.now(),
      pausedMs: 0,
      pauseStarted: 0,
      cancelled: false,
      sendOnStop: false
    };
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const src = ctx.createMediaStreamSource(stream);
      const an = ctx.createAnalyser();
      an.fftSize = 256;
      src.connect(an);
      const data = new Uint8Array(an.frequencyBinCount);
      let last = 0;
      const loop = (t) => {
        if (!recState || recState !== s) {
          ctx.close().catch(() => {
          });
          return;
        }
        if (t - last > 110 && !s.paused) {
          last = t;
          an.getByteTimeDomainData(data);
          let peak = 0;
          for (const v of data) peak = Math.max(peak, Math.abs(v - 128));
          s.wave.push(Math.max(10, Math.min(100, Math.round(peak / 128 * 130))));
          if (s.wave.length > 140) s.wave.splice(0, s.wave.length - 140);
          renderRecBar();
        }
        s.raf = requestAnimationFrame(loop);
      };
      s.raf = requestAnimationFrame(loop);
    } catch (e) {
    }
    s.timer = setInterval(() => {
      if (!recState || recState !== s) return;
      if (s.paused) {
        s.pausedMs += 250;
        return;
      }
      s.seconds = (Date.now() - s.startedAt - s.pausedMs) / 1e3;
      if (s.seconds >= REC_MAX_SEC) {
        toast("\u0648\u0635\u0644 \u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u0644\u0644\u062D\u062F \u0627\u0644\u0623\u0642\u0635\u0649 (\u0665 \u062F\u0642\u0627\u0626\u0642) \u2014 \u064A\u064F\u0631\u0633\u0644 \u0627\u0644\u0622\u0646");
        finishRecording(true);
        return;
      }
      renderRecBar();
    }, 250);
    recorder.ondataavailable = (e) => {
      if (e.data.size) s.chunks.push(e.data);
    };
    recorder.onstop = async () => {
      var _a4;
      stopRecTranscription();
      const blob = new Blob(s.chunks, { type: recorder.mimeType || "audio/webm" });
      const seconds = s.seconds, wave = s.wave.slice();
      const transcript = (s.transcript || "").trim();
      const wasLocked = s.locked, send = s.sendOnStop, cancelled = s.cancelled;
      if (cancelled) return;
      if (seconds < 0.6) {
        cleanupRec();
        return toast("\u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u0642\u0635\u064A\u0631 \u062C\u062F\u0627\u064B");
      }
      if (wasLocked && !send) {
        s.phase = "preview";
        s.blob = blob;
        clearInterval(s.timer);
        cancelAnimationFrame(s.raf);
        (_a4 = s.stream) == null ? void 0 : _a4.getTracks().forEach((t) => t.stop());
        renderRecBar();
        return;
      }
      cleanupRec();
      if (send) await sendVoiceBlob(blob, seconds, wave, transcript);
    };
    recorder.start(200);
    startRecTranscription(s);
    renderRecBar();
    return true;
  }
  (function wireVoiceButton() {
    const btn = $("#btn-voice");
    let holdTimer = null, startX = 0, startY = 0, holding = false;
    btn.addEventListener("pointerdown", (e) => {
      var _a4;
      if (!currentChat) return;
      e.preventDefault();
      (_a4 = btn.setPointerCapture) == null ? void 0 : _a4.call(btn, e.pointerId);
      startX = e.clientX;
      startY = e.clientY;
      holding = false;
      holdTimer = setTimeout(async () => {
        holding = true;
        btn.classList.add("rec-hold");
        const ok = await startRecording();
        if (!ok) {
          holding = false;
          btn.classList.remove("rec-hold");
        }
      }, 220);
    });
    btn.addEventListener("pointermove", (e) => {
      if (!holding || !recState || recState.locked) return;
      const dy = startY - e.clientY, dx = Math.abs(e.clientX - startX);
      if (dy > 70) {
        recState.locked = true;
        btn.classList.remove("rec-hold");
        renderRecBar();
        toast("\u{1F512} \u0642\u064F\u0641\u0644 \u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u2014 \u064A\u062F\u0627\u0643 \u062D\u0631\u062A\u0627\u0646");
      } else if (dx > 90) {
        holding = false;
        cancelRecording();
      }
    });
    const release = () => {
      clearTimeout(holdTimer);
      btn.classList.remove("rec-hold");
      if (!holding) {
        if (!recState) toast("\u0627\u0636\u063A\u0637 \u0645\u0637\u0648\u0644\u0627\u064B \u0644\u0644\u062A\u0633\u062C\u064A\u0644");
        return;
      }
      holding = false;
      if (recState && !recState.locked) finishRecording(true);
    };
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointercancel", release);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
  })();
  async function chatInfoModal(entry) {
    var _a4, _b, _c, _d;
    const e = entry || currentChat;
    if (!e) return;
    const { data: members } = await sb.from("chat_members").select("*").eq("chat_id", e.chat.id);
    await getProfiles((members || []).map((m) => m.user_id));
    const isDm = e.chat.type === "dm";
    const isOwner = e.member.role === "owner" || e.chat.owner_id === me.id;
    const admin = isChatAdmin(e);
    const membersHidden = !!e.chat.hide_members && !admin;
    let memberTotal = (members || []).length;
    if (!isDm) {
      try {
        const { data: counts } = await sb.rpc("chat_member_counts", { p_chats: [e.chat.id] });
        if (counts == null ? void 0 : counts[0]) memberTotal = Number(counts[0].member_count);
      } catch (e2) {
      }
    }
    let linked = [];
    if (e.chat.type === "community") {
      const { data } = await sb.from("chats").select("*").eq("parent_id", e.chat.id).order("created_at");
      linked = data || [];
    }
    const typeLabel = { group: "\u0645\u062C\u0645\u0648\u0639\u0629", channel: "\u0642\u0646\u0627\u0629", community: "\u0645\u062C\u062A\u0645\u0639" }[e.chat.type] || "\u0645\u062D\u0627\u062F\u062B\u0629";
    const roleLabel = (r) => r === "owner" ? "\u0645\u0627\u0644\u0643" : r === "admin" ? "\u0645\u0634\u0631\u0641" : "";
    const mediaCount = currentMessages.filter((m) => ["image", "video", "file"].includes(m.kind) || /https?:\/\//.test(m.body || "")).length;
    const row = (a, icon, label, sub = "", cls = "") => `<button class="pick-row info-row ${cls}" data-info="${a}"><span class="info-ic">${icon}</span>
     <span class="row-main"><b>${label}</b>${sub ? `<small>${sub}</small>` : ""}</span></button>`;
    openModal(`<div class="info-head">
      <button class="info-back" id="info-back" aria-label="\u0631\u062C\u0648\u0639">\u2192</button>
      <b>${isDm ? "\u0645\u0639\u0644\u0648\u0645\u0627\u062A \u062C\u0647\u0629 \u0627\u0644\u0627\u062A\u0635\u0627\u0644" : "\u0645\u0639\u0644\u0648\u0645\u0627\u062A " + typeLabel}</b></div>
    <div class="profile-head">${chatAvatar(e)}
      <b style="font-size:1.35rem">${esc(chatTitle(e))}</b>
      ${isDm ? `<span class="username" dir="ltr">@${esc(((_a4 = e.partner) == null ? void 0 : _a4.username) || "")}</span>
        <small>${esc(presenceText(e))}</small>
        ${((_c = (_b = e.partner) == null ? void 0 : _b.privacy) == null ? void 0 : _c.about) === "nobody" ? "" : `<small style="color:var(--muted)">${esc(((_d = e.partner) == null ? void 0 : _d.about) || "")}</small>`}` : `<small>${memberTotal} \u0639\u0636\u0648${e.chat.hide_members ? " \xB7 \u0627\u0644\u0623\u0639\u0636\u0627\u0621 \u0645\u062E\u0641\u064A\u0648\u0646 \u0639\u0646 \u0628\u0639\u0636\u0647\u0645" : ""}${e.chat.type !== "group" ? e.chat.is_public ? " \xB7 \u0639\u0627\u0645" : " \xB7 \u062E\u0627\u0635" : ""}</small>
         <small style="color:var(--muted)">${esc(e.chat.description || "\u0644\u0627 \u0648\u0635\u0641 \u0628\u0639\u062F")}</small>`}
    </div>
    ${row("media", "\u{1F5BC}\uFE0F", "\u0627\u0644\u0648\u0633\u0627\u0626\u0637 \u0648\u0627\u0644\u0631\u0648\u0627\u0628\u0637 \u0648\u0627\u0644\u0645\u0633\u062A\u0646\u062F\u0627\u062A", mediaCount ? mediaCount + " \u0639\u0646\u0635\u0631" : "")}
    ${row("search", "\u{1F50D}", "\u0628\u062D\u062B \u0641\u064A \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629")}
    ${row(
      "mute",
      e.member.muted ? "\u{1F514}" : "\u{1F507}",
      e.member.muted ? "\u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A" : "\u0643\u062A\u0645 \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A"
    )}
    ${row("theme", "\u{1F3A8}", isDm ? "\u062E\u0644\u0641\u064A\u0629 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0639\u0646\u062F\u0643" : admin ? "\u062E\u0644\u0641\u064A\u0629 " + typeLabel + " \u0644\u0643\u0644 \u0627\u0644\u0623\u0639\u0636\u0627\u0621" : "\u062E\u0644\u0641\u064A\u0629 " + typeLabel)}
    ${isDm ? `
      ${row(
      "e2ee",
      "\u{1F510}",
      "\u0627\u0644\u062A\u0634\u0641\u064A\u0631 \u0648\u0631\u0642\u0645 \u0627\u0644\u0623\u0645\u0627\u0646",
      partnerPub(e.partner) ? "\u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0646\u0635\u064A\u0629 \u0645\u0634\u0641\u0651\u0631\u0629 \u0637\u0631\u0641\u0627\u064B \u0644\u0637\u0631\u0641 \u{1F512}" : "\u063A\u064A\u0631 \u0645\u0641\u0639\u0651\u0644 \u0639\u0646\u062F \u0627\u0644\u0637\u0631\u0641 \u0627\u0644\u0622\u062E\u0631 \u0628\u0639\u062F"
    )}
      ${row("clear", "\u{1F9F9}", "\u0645\u0633\u062D \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629")}
      ${row("block", "\u{1F6AB}", "\u062D\u0638\u0631 " + esc(chatTitle(e)), "", "danger-t")}
      ${row("report", "\u{1F6A9}", "\u0625\u0628\u0644\u0627\u063A", "", "danger-t")}` : `
      ${e.chat.type === "community" ? `
      <div class="strip-title" style="padding-inline:0">\u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0627\u062A \u0648\u0627\u0644\u0642\u0646\u0648\u0627\u062A \u0627\u0644\u0645\u0631\u062A\u0628\u0637\u0629 \xB7 ${linked.length}</div>
      ${linked.map((c) => `<button class="pick-row info-row" data-linked="${c.id}">
        <span class="info-ic">${c.type === "channel" ? "\u{1F4E2}" : "\u{1F465}"}</span>
        <span class="row-main"><b>${esc(c.name || "\u0628\u062F\u0648\u0646 \u0627\u0633\u0645")}</b>
        <small>${c.type === "channel" ? "\u0642\u0646\u0627\u0629 \u0625\u0639\u0644\u0627\u0646\u0627\u062A \u2014 \u0627\u0644\u0645\u0634\u0631\u0641\u0648\u0646 \u0641\u0642\u0637 \u064A\u0646\u0634\u0631\u0648\u0646" : "\u0645\u062C\u0645\u0648\u0639\u0629 \u0645\u0631\u062A\u0628\u0637\u0629"}</small></span></button>`).join("")}
      ${admin ? `<button class="pick-row info-row" id="info-add-linked">
        <span class="info-ic">\u2795</span><span class="row-main"><b>\u0625\u0646\u0634\u0627\u0621 \u0645\u062C\u0645\u0648\u0639\u0629 \u0645\u0631\u062A\u0628\u0637\u0629</b></span></button>` : ""}` : ""}
      ${admin ? `
      <button class="pick-row info-row" id="info-toggle-hide"><span class="info-ic">\u{1F648}</span>
        <span class="row-main"><b>\u0625\u062E\u0641\u0627\u0621 \u0627\u0644\u0623\u0639\u0636\u0627\u0621 \u0639\u0646 \u0628\u0639\u0636\u0647\u0645</b>
        <small>${e.chat.hide_members ? "\u0645\u0641\u0639\u0651\u0644 \u2014 \u0627\u0644\u0645\u0634\u0631\u0641\u0648\u0646 \u0641\u0642\u0637 \u064A\u0631\u0648\u0646 \u0627\u0644\u0642\u0627\u0626\u0645\u0629" : "\u063A\u064A\u0631 \u0645\u0641\u0639\u0651\u0644 \u2014 \u0627\u0644\u0623\u0639\u0636\u0627\u0621 \u064A\u0631\u0648\u0646 \u0628\u0639\u0636\u0647\u0645"}</small></span>
        ${switchHtml(!!e.chat.hide_members)}</button>
      ${e.chat.type !== "group" ? `
      <button class="pick-row info-row" id="info-toggle-public"><span class="info-ic">\u{1F30D}</span>
        <span class="row-main"><b>${typeLabel} \u0639\u0627\u0645</b>
        <small>${e.chat.is_public ? "\u064A\u0638\u0647\u0631 \u0641\u064A \u0627\u0644\u0627\u0643\u062A\u0634\u0627\u0641 \u0648\u064A\u0646\u0636\u0645 \u0625\u0644\u064A\u0647 \u0623\u064A \u0645\u0633\u062A\u062E\u062F\u0645" : "\u062E\u0627\u0635 \u2014 \u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0628\u062F\u0639\u0648\u0629 \u0627\u0644\u0645\u0634\u0631\u0641 \u0641\u0642\u0637"}</small></span>
        ${switchHtml(!!e.chat.is_public)}</button>` : ""}` : ""}
      <div class="strip-title" style="padding-inline:0">\u0627\u0644\u0623\u0639\u0636\u0627\u0621 \xB7 ${memberTotal}</div>
      ${membersHidden ? `<p style="color:var(--muted);line-height:1.9;padding:0 4px">
        \u{1F648} \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0623\u0639\u0636\u0627\u0621 \u0645\u062E\u0641\u064A\u0629 \u062D\u0645\u0627\u064A\u0629\u064B \u0644\u0644\u062E\u0635\u0648\u0635\u064A\u0629 \u2014 \u0627\u0644\u0645\u0634\u0631\u0641\u0648\u0646 \u0641\u0642\u0637 \u064A\u0633\u062A\u0637\u064A\u0639\u0648\u0646 \u0631\u0624\u064A\u062A\u0647\u0627.</p>` : ""}
      ${admin || !membersHidden ? `<button class="pick-row info-row" id="info-add"><span class="info-ic">\u2795</span>
        <span class="row-main"><b>\u0625\u0636\u0627\u0641\u0629 \u0639\u0636\u0648</b></span></button>` : ""}
      ${e.chat.is_public || admin ? `<button class="pick-row info-row" id="info-invite"><span class="info-ic">\u{1F517}</span>
        <span class="row-main"><b>\u0631\u0627\u0628\u0637 \u0627\u0644\u062F\u0639\u0648\u0629</b><small>\u0627\u0646\u0633\u062E\u0647 \u0648\u0634\u0627\u0631\u0643\u0647 \u0644\u0644\u0627\u0646\u0636\u0645\u0627\u0645</small></span></button>` : ""}
      ${(membersHidden ? [] : members || []).map((m) => {
      const pr = profilesCache.get(m.user_id);
      return `
        <div class="pick-row">${avatarHtml(pr)}<span class="row-main">
        <b>${esc((pr == null ? void 0 : pr.display_name) || (pr == null ? void 0 : pr.username) || "")}${m.user_id === me.id ? " (\u0623\u0646\u062A)" : ""}</b>
        <small dir="ltr">@${esc((pr == null ? void 0 : pr.username) || "")}</small></span>
        ${roleLabel(m.role) ? `<span class="role-badge">${roleLabel(m.role)}</span>` : ""}
        ${isOnline(pr) ? `<span class="online-dot" title="\u0645\u062A\u0635\u0644 \u0627\u0644\u0622\u0646"></span>` : ""}</div>`;
    }).join("")}
      ${admin ? `<label style="margin-top:14px">\u0648\u0635\u0641 ${typeLabel}
        <input type="text" id="info-desc" value="${esc(e.chat.description || "")}"></label>
      <button class="btn primary" id="info-desc-save" style="width:100%">\u062D\u0641\u0638 \u0627\u0644\u0648\u0635\u0641</button>` : ""}
      ${row("report", "\u{1F6A9}", "\u0625\u0628\u0644\u0627\u063A \u0639\u0646 " + typeLabel, "", "danger-t")}
      ${row("leave", "\u{1F6AA}", "\u0627\u0644\u062E\u0631\u0648\u062C \u0645\u0646 " + typeLabel, "", "danger-t")}`}
    <div class="modal-actions"><button class="btn" id="m-close">\u0631\u062C\u0648\u0639 \u0644\u0644\u0645\u062D\u0627\u062F\u062B\u0629</button></div>`);
    $("#m-close").onclick = closeModal;
    $("#info-back").onclick = closeModal;
    document.querySelectorAll("[data-info]").forEach((b) => b.onclick = async () => {
      const a = b.dataset.info;
      if (a === "media") return mediaBrowserModal();
      if (a === "search") return searchInChatModal();
      if (a === "theme") return chatThemeModal();
      if (a === "mute") {
        await setMemberFlag(e.chat.id, { muted: !e.member.muted });
        toast(e.member.muted ? "\u0643\u064F\u062A\u0645\u062A \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A" : "\u0634\u064F\u063A\u0651\u0644\u062A \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A");
        return chatInfoModal(e);
      }
      if (a === "e2ee") return safetyModal(e);
      if (a === "report") {
        closeModal();
        return reportModal(e);
      }
      if (a === "clear") {
        if (!confirm("\u0645\u0633\u062D \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0639\u0646\u062F\u0643 \u0641\u0642\u0637\u061F")) return;
        await setMemberFlag(e.chat.id, { cleared_at: (/* @__PURE__ */ new Date()).toISOString() });
        currentMessages = [];
        renderMessages();
        closeModal();
        toast("\u0645\u064F\u0633\u062D\u062A \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0639\u0646\u062F\u0643");
      }
      if (a === "block" && e.partner) {
        if (!confirm("\u062D\u0638\u0631 " + chatTitle(e) + "\u061F")) return;
        await sb.from("blocks").upsert({ blocker_id: me.id, blocked_id: e.partner.id });
        toast("\u062A\u0645 \u0627\u0644\u062D\u0638\u0631");
        await refreshBlocked();
        updateComposerState();
        closeModal();
      }
      if (a === "leave") {
        if (!confirm("\u0627\u0644\u062E\u0631\u0648\u062C \u0645\u0646 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629\u061F")) return;
        await sb.from("chat_members").delete().eq("chat_id", e.chat.id).eq("user_id", me.id);
        closeModal();
        $("#chat-back").click();
      }
    });
    const add = $("#info-add");
    if (add) add.onclick = async () => {
      const name = prompt("\u0627\u0633\u0645 \u0645\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0639\u0636\u0648 \u0627\u0644\u062C\u062F\u064A\u062F:");
      if (!name) return;
      const { data: pr } = await sb.from("profiles").select("id").eq("username", name.trim().toLowerCase()).maybeSingle();
      if (!pr) return toast("\u0644\u0627 \u0645\u0633\u062A\u062E\u062F\u0645 \u0628\u0647\u0630\u0627 \u0627\u0644\u0627\u0633\u0645");
      const { error } = await sb.from("chat_members").insert({ chat_id: e.chat.id, user_id: pr.id });
      toast(error ? "\u062A\u0639\u0630\u0631: " + error.message : "\u0623\u064F\u0636\u064A\u0641 \u0627\u0644\u0639\u0636\u0648");
      if (!error) {
        await loadChats();
        chatInfoModal(chats.find((c) => c.chat.id === e.chat.id) || e);
      }
    };
    const inv = $("#info-invite");
    if (inv) inv.onclick = () => copyText(
      `${location.origin}${location.pathname}#chat/${e.chat.id}`,
      "\u0646\u064F\u0633\u062E \u0631\u0627\u0628\u0637 \u0627\u0644\u062F\u0639\u0648\u0629"
    );
    document.querySelectorAll("[data-linked]").forEach((b) => b.onclick = async () => {
      closeModal();
      const id = b.dataset.linked;
      if (!chats.find((c) => c.chat.id === id)) {
        const { error } = await sb.from("chat_members").insert({ chat_id: id, user_id: me.id });
        if (error) return toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645: " + friendlyErr(error));
        await loadChats();
      }
      openChat(id);
    });
    const addLinked = $("#info-add-linked");
    if (addLinked) addLinked.onclick = () => createGroupModal("group", e.chat);
    const togHide = $("#info-toggle-hide");
    if (togHide) togHide.onclick = async () => {
      const v = !e.chat.hide_members;
      const { error } = await sb.from("chats").update({ hide_members: v }).eq("id", e.chat.id);
      if (error) return toast("\u062A\u0639\u0630\u0631: " + friendlyErr(error));
      e.chat.hide_members = v;
      toast(v ? "\u0623\u064F\u062E\u0641\u064A \u0627\u0644\u0623\u0639\u0636\u0627\u0621 \u0639\u0646 \u0628\u0639\u0636\u0647\u0645 \u2014 \u0627\u0644\u0645\u0634\u0631\u0641\u0648\u0646 \u0641\u0642\u0637 \u064A\u0631\u0648\u0646 \u0627\u0644\u0642\u0627\u0626\u0645\u0629" : "\u0635\u0627\u0631 \u0627\u0644\u0623\u0639\u0636\u0627\u0621 \u064A\u0631\u0648\u0646 \u0628\u0639\u0636\u0647\u0645");
      chatInfoModal(e);
    };
    const togPub = $("#info-toggle-public");
    if (togPub) togPub.onclick = async () => {
      const v = !e.chat.is_public;
      const { error } = await sb.from("chats").update({ is_public: v }).eq("id", e.chat.id);
      if (error) return toast("\u062A\u0639\u0630\u0631: " + friendlyErr(error));
      e.chat.is_public = v;
      toast(v ? "\u0635\u0627\u0631 \u0639\u0627\u0645\u0627\u064B \u064A\u0638\u0647\u0631 \u0641\u064A \u0627\u0644\u0627\u0643\u062A\u0634\u0627\u0641" : "\u0635\u0627\u0631 \u062E\u0627\u0635\u0627\u064B \u2014 \u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0628\u062F\u0639\u0648\u0629 \u0627\u0644\u0645\u0634\u0631\u0641 \u0641\u0642\u0637");
      loadChannels();
      chatInfoModal(e);
    };
    const ds = $("#info-desc-save");
    if (ds) ds.onclick = async () => {
      const desc = $("#info-desc").value.trim();
      const { error } = await sb.from("chats").update({ description: desc }).eq("id", e.chat.id);
      if (error) return toast("\u062A\u0639\u0630\u0631: " + error.message);
      e.chat.description = desc;
      toast("\u062D\u064F\u0641\u0638 \u0627\u0644\u0648\u0635\u0641");
      chatInfoModal(e);
    };
  }
  function searchInChatModal() {
    openModal(`<h3>\u0628\u062D\u062B \u0641\u064A \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629</h3>
    <label><input type="text" id="sic-q" placeholder="\u0627\u0628\u062D\u062B \u0641\u064A \u0627\u0644\u0631\u0633\u0627\u0626\u0644\u2026"></label>
    <div id="sic-results"></div>
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    const input = $("#sic-q");
    input.focus();
    input.oninput = () => {
      const q = input.value.trim().toLowerCase();
      const hits = q ? currentMessages.filter((m) => msgText(m).toLowerCase().includes(q)) : [];
      $("#sic-results").innerHTML = hits.map((m) => `
      <button class="pick-row" data-sic="${m.id}"><span class="row-main">
      <b>${esc(previewText(m))}</b><small>${fmtDay(m.created_at)}</small></span></button>`).join("") || (q ? `<div class="empty">\u0644\u0627 \u0646\u062A\u0627\u0626\u062C</div>` : "");
      document.querySelectorAll("[data-sic]").forEach((b) => b.onclick = () => {
        closeModal();
        highlightMessage(b.dataset.sic);
      });
    };
  }
  function mediaBrowserModal() {
    let tab = "media";
    const render = () => {
      const rows = currentMessages.filter((m) => {
        if (tab === "media") return ["image", "video"].includes(m.kind);
        if (tab === "links") return /https?:\/\//.test(msgText(m));
        return m.kind === "file";
      });
      openModal(`<h3>\u0627\u0644\u0648\u0633\u0627\u0626\u0637 \u0648\u0627\u0644\u0631\u0648\u0627\u0628\u0637 \u0648\u0627\u0644\u0645\u0633\u062A\u0646\u062F\u0627\u062A</h3>
      <div class="tabs">
        <button class="chip ${tab === "media" ? "active" : ""}" data-mtab="media">\u0648\u0633\u0627\u0626\u0637</button>
        <button class="chip ${tab === "links" ? "active" : ""}" data-mtab="links">\u0631\u0648\u0627\u0628\u0637</button>
        <button class="chip ${tab === "docs" ? "active" : ""}" data-mtab="docs">\u0645\u0633\u062A\u0646\u062F\u0627\u062A</button>
      </div>
      ${rows.map((m) => `<button class="pick-row" data-mjump="${m.id}">
        <span class="row-main"><b>${esc(previewText(m))}</b>
        <small>${fmtDay(m.created_at)}</small></span></button>`).join("") || `<div class="empty">\u0644\u0627 \u0634\u064A\u0621 \u0647\u0646\u0627 \u0628\u0639\u062F</div>`}
      <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
      $("#m-close").onclick = closeModal;
      document.querySelectorAll("[data-mtab]").forEach((b) => b.onclick = () => {
        tab = b.dataset.mtab;
        render();
      });
      document.querySelectorAll("[data-mjump]").forEach((b) => b.onclick = () => {
        closeModal();
        highlightMessage(b.dataset.mjump);
      });
    };
    render();
  }
  function disappearingModal() {
    const cur = currentChat.chat.disappearing_seconds || 0;
    const opts = [[0, "\u0625\u064A\u0642\u0627\u0641"], [86400, "\u0662\u0664 \u0633\u0627\u0639\u0629"], [604800, "\u0667 \u0623\u064A\u0627\u0645"], [7776e3, "\u0669\u0660 \u064A\u0648\u0645\u0627\u064B"]];
    openModal(`<h3>\u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0630\u0627\u062A\u064A\u0629 \u0627\u0644\u0627\u062E\u062A\u0641\u0627\u0621</h3>
    ${opts.map(([v, label]) => `<button class="pick-row" data-dis="${v}">${cur === v ? "\u2713 " : ""}${label}</button>`).join("")}
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    document.querySelectorAll("[data-dis]").forEach((b) => b.onclick = async () => {
      const v = +b.dataset.dis;
      const { error } = await sb.from("chats").update({ disappearing_seconds: v }).eq("id", currentChat.chat.id);
      if (error) return toast("\u062A\u0639\u0630\u0631: " + error.message);
      currentChat.chat.disappearing_seconds = v;
      closeModal();
      toast(v ? "\u0633\u062A\u062E\u062A\u0641\u064A \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u062C\u062F\u064A\u062F\u0629 \u0628\u0639\u062F \u0627\u0644\u0645\u062F\u0629 \u0627\u0644\u0645\u062E\u062A\u0627\u0631\u0629" : "\u0623\u064F\u0648\u0642\u0641 \u0627\u0644\u0627\u062E\u062A\u0641\u0627\u0621 \u0627\u0644\u0630\u0627\u062A\u064A");
    });
  }
  function chatThemeModal() {
    const e = currentChat;
    if (!e) return;
    const isDm = e.chat.type === "dm";
    const admin = isChatAdmin(e);
    if (!isDm && !admin)
      return toast("\u062E\u0644\u0641\u064A\u0629 " + (e.chat.type === "group" ? "\u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629" : "\u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629") + " \u064A\u063A\u064A\u0651\u0631\u0647\u0627 \u0627\u0644\u0645\u0646\u0634\u0626 \u0623\u0648 \u0627\u0644\u0645\u0634\u0631\u0641 \u0641\u0642\u0637\u060C \u0648\u062A\u0638\u0647\u0631 \u0644\u0643\u0644 \u0627\u0644\u0623\u0639\u0636\u0627\u0621");
    const colors = ["", "#123524", "#1c2a4a", "#3a2340", "#402a18", "#40202a", "#e8f3ec", "#fdf3d7"];
    openModal(`<h3>${isDm ? "\u062E\u0644\u0641\u064A\u0629 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0639\u0646\u062F\u0643" : "\u062E\u0644\u0641\u064A\u0629 \u062A\u0638\u0647\u0631 \u0644\u0643\u0644 \u0627\u0644\u0623\u0639\u0636\u0627\u0621"}</h3>
    <div class="swatches">
    ${colors.map((c) => `<button data-ctheme="${c}" title="${c || "\u0627\u0641\u062A\u0631\u0627\u0636\u064A"}" style="background:${c || "var(--surface2)"}"></button>`).join("")}
    </div>
    ${!isDm ? `<label>\u0635\u0648\u0631\u0629 \u062E\u0644\u0641\u064A\u0629 \u0645\u0646 \u0647\u0627\u062A\u0641\u0643
      <input type="file" id="wall-file" accept="image/*"></label>
    ${e.chat.wallpaper_url ? `<button class="btn" id="wall-remove" style="width:100%">\u0625\u0632\u0627\u0644\u0629 \u0635\u0648\u0631\u0629 \u0627\u0644\u062E\u0644\u0641\u064A\u0629</button>` : ""}` : ""}
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    document.querySelectorAll("[data-ctheme]").forEach((b) => b.onclick = async () => {
      const v = b.dataset.ctheme || null;
      if (isDm) {
        if (v) localStorage.setItem("hadrah-wall-dm-" + e.chat.id, v);
        else localStorage.removeItem("hadrah-wall-dm-" + e.chat.id);
        applyChatWallpaper(e);
        closeModal();
        toast("\u0637\u064F\u0628\u0651\u0642\u062A \u0627\u0644\u062E\u0644\u0641\u064A\u0629 \u0639\u0646\u062F\u0643");
        return;
      }
      const { error } = await sb.from("chats").update({ theme: v, wallpaper_url: null }).eq("id", e.chat.id);
      if (error) return toast("\u062A\u0639\u0630\u0631: " + friendlyErr(error));
      e.chat.theme = v;
      e.chat.wallpaper_url = null;
      applyChatWallpaper(e);
      closeModal();
      toast("\u0637\u064F\u0628\u0651\u0642\u062A \u0627\u0644\u062E\u0644\u0641\u064A\u0629 \u0644\u0643\u0644 \u0627\u0644\u0623\u0639\u0636\u0627\u0621");
    });
    const wf = $("#wall-file");
    if (wf) wf.onchange = async () => {
      const file = wf.files[0];
      if (!file) return;
      if (file.size > 8 * 1024 * 1024) return toast("\u0627\u0644\u0635\u0648\u0631\u0629 \u0623\u0643\u0628\u0631 \u0645\u0646 \u0668 \u0645\u064A\u063A\u0627\u0628\u0627\u064A\u062A \u2014 \u0627\u062E\u062A\u0631 \u0623\u0635\u063A\u0631");
      toast("\u062C\u0627\u0631\u064D \u0631\u0641\u0639 \u0627\u0644\u062E\u0644\u0641\u064A\u0629\u2026");
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
      const path = `${me.id}/wall-${e.chat.id}-${Date.now()}.${ext}`;
      const up = await sb.storage.from("avatars").upload(path, file, { upsert: true });
      if (up.error) return toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u0631\u0641\u0639: " + up.error.message);
      const url = sb.storage.from("avatars").getPublicUrl(path).data.publicUrl;
      const { error } = await sb.from("chats").update({ wallpaper_url: url }).eq("id", e.chat.id);
      if (error) return toast("\u062A\u0639\u0630\u0631: " + friendlyErr(error));
      e.chat.wallpaper_url = url;
      applyChatWallpaper(e);
      closeModal();
      toast("\u0637\u064F\u0628\u0651\u0642\u062A \u0635\u0648\u0631\u0629 \u0627\u0644\u062E\u0644\u0641\u064A\u0629 \u0644\u0643\u0644 \u0627\u0644\u0623\u0639\u0636\u0627\u0621 \u{1F3A8}");
    };
    const wr = $("#wall-remove");
    if (wr) wr.onclick = async () => {
      const { error } = await sb.from("chats").update({ wallpaper_url: null }).eq("id", e.chat.id);
      if (error) return toast("\u062A\u0639\u0630\u0631: " + friendlyErr(error));
      e.chat.wallpaper_url = null;
      applyChatWallpaper(e);
      closeModal();
      toast("\u0623\u064F\u0632\u064A\u0644\u062A \u0635\u0648\u0631\u0629 \u0627\u0644\u062E\u0644\u0641\u064A\u0629");
    };
  }
  async function reportModal(entry) {
    var _a4;
    const e = entry || currentChat;
    const reason = prompt("\u0633\u0628\u0628 \u0627\u0644\u0625\u0628\u0644\u0627\u063A:");
    if (!reason) return;
    const { error } = await sb.from("reports").insert({
      reporter_id: me.id,
      reported_id: (e == null ? void 0 : e.chat.type) === "dm" ? (_a4 = e.partner) == null ? void 0 : _a4.id : null,
      chat_id: (e == null ? void 0 : e.chat.id) || null,
      reason
    });
    toast(error ? "\u062A\u0639\u0630\u0631 \u0627\u0644\u0625\u0628\u0644\u0627\u063A: " + error.message : "\u0648\u0635\u0644 \u0628\u0644\u0627\u063A\u0643\u060C \u0634\u0643\u0631\u0627\u064B");
  }
  function exportChat() {
    const lines = currentMessages.map((m) => {
      const sender = profilesCache.get(m.sender_id);
      return `[${new Date(m.created_at).toLocaleString("ar")}] ${(sender == null ? void 0 : sender.display_name) || (sender == null ? void 0 : sender.username) || ""}: ${previewText(m)}`;
    });
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `hadrah-${chatTitle(currentChat)}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
  document.querySelector(".chat-head").addEventListener("click", (ev) => {
    if (ev.target.closest("button")) return;
    if (currentChat) chatInfoModal(currentChat);
  });
  $("#chat-menu-btn").addEventListener("click", () => {
    const menu = $("#chat-menu");
    const e = currentChat;
    if (!e) return;
    menu.innerHTML = `
    <button data-a="info">${e.chat.type === "dm" ? "\u0645\u0639\u0644\u0648\u0645\u0627\u062A \u062C\u0647\u0629 \u0627\u0644\u0627\u062A\u0635\u0627\u0644" : "\u0645\u0639\u0644\u0648\u0645\u0627\u062A " + (e.chat.type === "group" ? "\u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629" : "\u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629")}</button>
    <button data-a="search">\u{1F50D} \u0628\u062D\u062B \u0641\u064A \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629</button>
    <button data-a="media">\u{1F5BC}\uFE0F \u0627\u0644\u0648\u0633\u0627\u0626\u0637 \u0648\u0627\u0644\u0631\u0648\u0627\u0628\u0637 \u0648\u0627\u0644\u0645\u0633\u062A\u0646\u062F\u0627\u062A</button>
    <button data-a="mute">${e.member.muted ? "\u{1F514} \u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A" : "\u{1F507} \u0643\u062A\u0645 \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A"}</button>
    <button data-a="disappearing">\u23F3 \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0630\u0627\u062A\u064A\u0629 \u0627\u0644\u0627\u062E\u062A\u0641\u0627\u0621</button>
    <button data-a="theme">\u{1F3A8} \u0633\u0645\u0629 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629</button>
    <button data-a="more">\u0627\u0644\u0645\u0632\u064A\u062F \u2039</button>`;
    menu.classList.toggle("hidden");
    menu.querySelectorAll("[data-a]").forEach((b) => b.onclick = async () => {
      const a = b.dataset.a;
      if (a === "more") return chatMoreMenu(menu, e);
      menu.classList.add("hidden");
      if (a === "info") chatInfoModal(e);
      if (a === "search") searchInChatModal();
      if (a === "media") mediaBrowserModal();
      if (a === "mute") await setMemberFlag(e.chat.id, { muted: !e.member.muted });
      if (a === "disappearing") disappearingModal();
      if (a === "theme") chatThemeModal();
    });
  });
  function chatMoreMenu(menu, e) {
    menu.innerHTML = `
    <button data-a="report">\u{1F6A9} \u0625\u0628\u0644\u0627\u063A</button>
    ${e.chat.type === "dm" ? `<button data-a="block" class="danger">\u{1F6AB} \u062D\u0638\u0631</button>` : ""}
    <button data-a="clear">\u{1F9F9} \u0645\u0633\u062D \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629</button>
    <button data-a="export">\u{1F4E4} \u062A\u0635\u062F\u064A\u0631 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629</button>
    <button data-a="shortcut">\u{1F517} \u0625\u0636\u0627\u0641\u0629 \u0627\u062E\u062A\u0635\u0627\u0631 (\u0646\u0633\u062E \u0627\u0644\u0631\u0627\u0628\u0637)</button>
    <button data-a="tolist">\u{1F4CB} \u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0642\u0627\u0626\u0645\u0629</button>
    <button data-a="archive">\u{1F5C4}\uFE0F \u0623\u0631\u0634\u0641\u0629</button>
    <button data-a="leave" class="danger">${e.chat.type === "dm" ? "\u062D\u0630\u0641 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629" : "\u0645\u063A\u0627\u062F\u0631\u0629"}</button>`;
    menu.querySelectorAll("[data-a]").forEach((b) => b.onclick = async () => {
      var _a4;
      menu.classList.add("hidden");
      const a = b.dataset.a;
      if (a === "report") reportModal(e);
      if (a === "block" && e.partner) {
        await sb.from("blocks").upsert({ blocker_id: me.id, blocked_id: e.partner.id });
        toast("\u062A\u0645 \u0627\u0644\u062D\u0638\u0631");
        await refreshBlocked();
        updateComposerState();
      }
      if (a === "clear") {
        if (!confirm("\u0645\u0633\u062D \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0639\u0646\u062F\u0643 \u0641\u0642\u0637\u061F")) return;
        await setMemberFlag(e.chat.id, { cleared_at: (/* @__PURE__ */ new Date()).toISOString() });
        currentMessages = [];
        renderMessages();
        toast("\u0645\u064F\u0633\u062D\u062A \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0639\u0646\u062F\u0643");
      }
      if (a === "export") exportChat();
      if (a === "shortcut") copyText(e.chat.type === "dm" ? `${location.origin}${location.pathname}#@${((_a4 = e.partner) == null ? void 0 : _a4.username) || ""}` : `${location.origin}${location.pathname}#chat/${e.chat.id}`, "\u0646\u064F\u0633\u062E \u0631\u0627\u0628\u0637 \u0627\u0644\u0627\u062E\u062A\u0635\u0627\u0631");
      if (a === "tolist") addToListModal([e.chat.id]);
      if (a === "archive") {
        await setMemberFlag(e.chat.id, { archived: true });
        $("#chat-back").click();
      }
      if (a === "leave") {
        if (!confirm("\u0645\u062A\u0623\u0643\u062F\u061F")) return;
        await sb.from("chat_members").delete().eq("chat_id", e.chat.id).eq("user_id", me.id);
        $("#chat-back").click();
      }
    });
  }
  function subscribeChat(chatId) {
    if (chatChannel) sb.removeChannel(chatChannel);
    chatChannel = sb.channel("chat-" + chatId).on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "messages", filter: `chat_id=eq.${chatId}` },
      async (payload) => {
        var _a4;
        if (currentMessages.some((m) => m.id === payload.new.id)) return;
        if ((_a4 = payload.new.meta) == null ? void 0 : _a4.client_id)
          pendingMessages = pendingMessages.filter(
            (x) => x.id !== payload.new.meta.client_id
          );
        await getProfiles([payload.new.sender_id]);
        await decryptMessage(payload.new);
        currentMessages.push(payload.new);
        renderMessages();
        if (payload.new.sender_id !== me.id && currentChat) markRead(currentChat);
      }
    ).on(
      "postgres_changes",
      { event: "UPDATE", schema: "public", table: "chat_members", filter: `chat_id=eq.${chatId}` },
      (payload) => onMemberUpdate(payload.new)
    ).on(
      "postgres_changes",
      { event: "*", schema: "public", table: "reactions" },
      () => loadMessages()
    ).on(
      "postgres_changes",
      { event: "*", schema: "public", table: "poll_votes" },
      () => loadMessages()
    ).on(
      "postgres_changes",
      { event: "DELETE", schema: "public", table: "messages", filter: `chat_id=eq.${chatId}` },
      () => loadMessages()
    ).on(
      "postgres_changes",
      { event: "*", schema: "public", table: "live_locations", filter: `chat_id=eq.${chatId}` },
      () => refreshLiveLocations(chatId)
    ).on("broadcast", { event: "typing" }, ({ payload }) => {
      if (payload.user_id === me.id) return;
      const sub = $("#chat-subtitle");
      sub.dataset.typing = "1";
      sub.classList.remove("online");
      sub.textContent = "\u064A\u0643\u062A\u0628 \u0627\u0644\u0622\u0646\u2026";
      clearTimeout(typingTimer);
      typingTimer = setTimeout(() => {
        sub.dataset.typing = "";
        refreshChatSubtitle();
      }, 2500);
    }).subscribe();
  }
  var _debTimers = {};
  function debounced(key, fn, ms = 700) {
    clearTimeout(_debTimers[key]);
    _debTimers[key] = setTimeout(fn, ms);
  }
  function subscribeGlobal() {
    sb.channel("hadrah-global").on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "messages" },
      async (payload) => {
        var _a4, _b;
        const m = payload.new;
        if (m.sender_id !== me.id && document.hidden && ((_b = (_a4 = me.settings) == null ? void 0 : _a4.notifications) != null ? _b : localStorage.getItem("hadrah-notif") === "1") && "Notification" in window && Notification.permission === "granted") {
          await getProfiles([m.sender_id]);
          await decryptMessage(m);
          if (!dndSilences(m.sender_id, msgText(m) || previewText(m))) {
            const sender = profilesCache.get(m.sender_id);
            try {
              new Notification((sender == null ? void 0 : sender.display_name) || "\u0647\u062F\u0631\u0647", { body: previewText(m) });
            } catch (e) {
            }
          }
        }
        if (m.sender_id !== me.id) {
          maybeAutoSaveMedia(m);
          if (!currentChat || m.chat_id !== currentChat.chat.id) markDelivered(m.chat_id);
        }
        if (!currentChat || m.chat_id !== currentChat.chat.id) debounced("chats", loadChats);
      }
    ).on(
      "postgres_changes",
      { event: "UPDATE", schema: "public", table: "chat_members" },
      (payload) => onMemberUpdate(payload.new)
    ).on("postgres_changes", { event: "*", schema: "public", table: "notes" }, () => debounced("notes", loadNotes)).on("postgres_changes", { event: "*", schema: "public", table: "note_reactions" }, () => debounced("notes", loadNotes)).on("postgres_changes", { event: "*", schema: "public", table: "statuses" }, () => debounced("statuses", loadStatuses)).on(
      "postgres_changes",
      { event: "UPDATE", schema: "public", table: "profiles" },
      (payload) => {
        const row = payload.new;
        if (!row || row.id === me.id) return;
        const cached = profilesCache.get(row.id);
        if (cached) Object.assign(cached, row);
        else profilesCache.set(row.id, row);
        chats.forEach((e) => {
          var _a4;
          if (e.chat.type === "dm" && ((_a4 = e.partner) == null ? void 0 : _a4.id) === row.id) e.partner = profilesCache.get(row.id);
        });
        refreshPresenceUI();
      }
    ).subscribe();
  }
  var SONGS = [
    { title: "\u0646\u0633\u064A\u0645 \u0627\u0644\u0641\u062C\u0631", notes: [523, 587, 659, 784, 659, 587] },
    { title: "\u0647\u062F\u0631\u0647 \u0627\u0644\u0644\u064A\u0644", notes: [440, 523, 494, 440, 392, 440] },
    { title: "\u0645\u0642\u064A\u0644 \u0627\u0644\u0623\u0635\u062D\u0627\u0628", notes: [659, 659, 784, 880, 784, 659] },
    { title: "\u0637\u0631\u064A\u0642 \u0635\u0646\u0639\u0627\u0621", notes: [494, 587, 659, 587, 494, 440] },
    { title: "\u0642\u0647\u0648\u0629 \u0627\u0644\u0635\u0628\u0627\u062D", notes: [784, 659, 587, 659, 784, 880] },
    { title: "\u0646\u062C\u0648\u0645 \u062A\u0639\u0632", notes: [587, 659, 740, 659, 587, 494] }
  ];
  var audioCtx = null;
  var playingOsc = [];
  function playSong(title, startSec = 0) {
    stopSong();
    const song = SONGS.find((s) => s.title === title) || SONGS[0];
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const seq = song.notes.concat(song.notes);
    seq.slice(startSec % seq.length).forEach((freq, i) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = freq;
      o.type = "sine";
      g.gain.setValueAtTime(0.12, audioCtx.currentTime + i * 0.42);
      g.gain.exponentialRampToValueAtTime(1e-3, audioCtx.currentTime + i * 0.42 + 0.4);
      o.connect(g).connect(audioCtx.destination);
      o.start(audioCtx.currentTime + i * 0.42);
      o.stop(audioCtx.currentTime + i * 0.42 + 0.42);
      playingOsc.push(o);
    });
  }
  function stopSong() {
    playingOsc.forEach((o) => {
      try {
        o.stop();
      } catch (e) {
      }
    });
    playingOsc = [];
  }
  function renderNotes(notes, myReactions, myNoteReactors) {
    const mine = notes.find((n) => n.user_id === me.id);
    const others = notes.filter((n) => n.user_id !== me.id);
    $("#notes-strip").innerHTML = `
    <button class="note-item" id="my-note">
      ${(mine == null ? void 0 : mine.body) ? `<span class="note-bubble">${esc(mine.body)}</span>` : ""}
      ${avatarHtml(me)}
      ${(mine == null ? void 0 : mine.song_title) ? `<span class="note-song">\u{1F3B5} ${esc(mine.song_title)}</span>` : ""}
      <small>\u0645\u0644\u0627\u062D\u0638\u062A\u0643${mine ? " \xB7 " + fmtAgo(mine.created_at) : ""}${myNoteReactors ? ` \xB7 \u2764\uFE0F ${myNoteReactors}` : ""}</small>
    </button>` + others.map((n) => {
      const p = profilesCache.get(n.user_id);
      const myRx = myReactions.get(n.id);
      return `<button class="note-item" data-note="${n.id}">
        ${n.body ? `<span class="note-bubble">${esc(n.body)}${myRx ? " " + myRx : ""}</span>` : myRx ? `<span class="note-bubble">${myRx}</span>` : ""}
        ${avatarHtml(p)}
        ${n.song_title ? `<span class="note-song">\u{1F3B5} ${esc(n.song_title)}</span>` : ""}
        <small>${esc((p == null ? void 0 : p.display_name) || (p == null ? void 0 : p.username) || "")} \xB7 ${fmtAgo(n.created_at)}</small>
        <span class="note-heart-hint">${myRx ? myRx + " \u062A\u0641\u0627\u0639\u0644\u062A" : "\u2764\uFE0F \u0627\u0636\u063A\u0637 \u0644\u0644\u062A\u0641\u0627\u0639\u0644"}</span>
      </button>`;
    }).join("");
    $("#my-note").onclick = () => noteModal(mine);
    document.querySelectorAll("[data-note]").forEach((el) => {
      const n = others.find((x) => x.id === el.dataset.note);
      let tapTimer = null;
      el.onclick = () => {
        clearTimeout(tapTimer);
        tapTimer = setTimeout(() => openNoteView(n, myReactions.get(n.id)), 280);
      };
      el.ondblclick = async (ev) => {
        ev.preventDefault();
        clearTimeout(tapTimer);
        const pop = document.createElement("span");
        pop.className = "note-heart-pop";
        pop.textContent = "\u2764\uFE0F";
        el.appendChild(pop);
        setTimeout(() => pop.remove(), 750);
        const { error } = await sb.from("note_reactions").upsert({ note_id: n.id, user_id: me.id, emoji: "\u2764\uFE0F" });
        if (error) return toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u062A\u0641\u0627\u0639\u0644: " + friendlyErr(error));
        toast("\u2764\uFE0F \u062A\u0641\u0627\u0639\u0644\u062A \u0645\u0639 \u0627\u0644\u0645\u0644\u0627\u062D\u0638\u0629");
        setTimeout(loadNotes, 760);
      };
    });
    scheduleHydrateCachedMedia();
  }
  async function restoreCachedNotes() {
    const snap = await restoreOfflineSnapshot("notes");
    if (!(snap == null ? void 0 : snap.notes)) return false;
    const now = Date.now();
    const notes = snap.notes.filter((n) => !n.expires_at || new Date(n.expires_at) > now);
    await getProfiles(notes.map((n) => n.user_id));
    renderNotes(notes, new Map(snap.myReactions || []), snap.myNoteReactors || 0);
    return true;
  }
  async function loadNotes() {
    if (navigator.onLine) sb.rpc("cleanup_expired_notes").then(() => {
    }, () => {
    });
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const { data, error } = await sb.from("notes").select("*").gt("expires_at", nowIso).order("created_at", { ascending: false });
    if (error || !data) {
      offlineSyncFailed = true;
      renderOfflineBanner();
      await restoreCachedNotes();
      return;
    }
    renderOfflineBanner();
    const notes = data || [];
    await getProfiles(notes.map((n) => n.user_id));
    const mine = notes.find((n) => n.user_id === me.id);
    const myReactions = /* @__PURE__ */ new Map();
    let myNoteReactors = 0;
    if (notes.length) {
      const { data: rx } = await sb.from("note_reactions").select("*").in("note_id", notes.map((n) => n.id));
      (rx || []).forEach((r) => {
        if (r.user_id === me.id) myReactions.set(r.note_id, r.emoji);
        if (mine && r.note_id === mine.id) myNoteReactors++;
      });
    }
    renderNotes(notes, myReactions, myNoteReactors);
    cacheOfflineSnapshot("notes", {
      notes,
      myReactions: [...myReactions.entries()],
      myNoteReactors
    });
    cacheMediaUrls(notes.map((n) => {
      var _a4;
      return (_a4 = profilesCache.get(n.user_id)) == null ? void 0 : _a4.avatar_url;
    }), 60);
  }
  var NOTE_EMOJIS = ["\u2764\uFE0F", "\u{1F602}", "\u{1F62E}", "\u{1F622}", "\u{1F44D}", "\u{1F525}"];
  function openNoteView(n, myEmoji) {
    const p = profilesCache.get(n.user_id);
    let current = myEmoji || null;
    openModal(`<h3>${esc((p == null ? void 0 : p.display_name) || (p == null ? void 0 : p.username) || "")}</h3>
    <p class="muted">${fmtAgo(n.created_at)} \xB7 ${n.expires_at ? fmtLeft(n.expires_at) : ""}</p>
    <p>${esc(n.body || "")}</p>
    ${n.song_title ? `<button class="btn" id="n-play">\u25B6\uFE0F ${esc(n.song_title)}</button>` : ""}
    <div class="note-react-row" id="n-react">
      ${NOTE_EMOJIS.map((e) => `<button class="note-react ${e === current ? "on" : ""}" data-emoji="${e}">${e}</button>`).join("")}
    </div>
    <label>\u0631\u062F \u0639\u0644\u0649 \u0627\u0644\u0645\u0644\u0627\u062D\u0638\u0629
      <input type="text" id="n-reply-text" maxlength="300" placeholder="\u0627\u0643\u062A\u0628 \u0631\u062F\u0627\u064B\u2026">
    </label>
    <div class="modal-actions">
      <button class="btn primary" id="n-reply">\u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0631\u062F \u0648\u0641\u062A\u062D \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629</button>
      <button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button>
    </div>`);
    $("#m-close").onclick = () => {
      stopSong();
      closeModal();
    };
    const play = $("#n-play");
    if (play) play.onclick = () => playSong(n.song_title, n.song_start || 0);
    document.querySelectorAll("#n-react .note-react").forEach((b) => b.onclick = async () => {
      const emoji = b.dataset.emoji;
      if (current === emoji) {
        const { error } = await sb.from("note_reactions").delete().eq("note_id", n.id).eq("user_id", me.id);
        if (error) return toast("\u062A\u0639\u0630\u0631: " + friendlyErr(error));
        current = null;
      } else {
        const { error } = await sb.from("note_reactions").upsert({ note_id: n.id, user_id: me.id, emoji });
        if (error) return toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u062A\u0641\u0627\u0639\u0644: " + friendlyErr(error));
        current = emoji;
      }
      document.querySelectorAll("#n-react .note-react").forEach((x) => x.classList.toggle("on", x.dataset.emoji === current));
      loadNotes();
    });
    $("#n-reply").onclick = async () => {
      const text = $("#n-reply-text").value.trim();
      stopSong();
      closeModal();
      await startDm(n.user_id);
      if (text && currentChat) {
        try {
          const enc = await buildDmTextPayload(
            currentChat.partner,
            `\u21A9\uFE0F \u0631\u062F\u0627\u064B \u0639\u0644\u0649 \u0645\u0644\u0627\u062D\u0638\u062A\u0643: ${text}`
          );
          await sb.from("messages").insert({
            chat_id: currentChat.chat.id,
            sender_id: me.id,
            kind: "text",
            ...enc
          });
        } catch (e) {
          toast("\u062A\u0639\u0630\u0651\u0631 \u062A\u0634\u0641\u064A\u0631 \u0627\u0644\u0631\u062F \u2014 \u0644\u0645 \u064A\u064F\u0631\u0633\u0644");
        }
        loadMessages();
      }
    };
  }
  async function loadNoteReactors(noteId) {
    const box = $("#note-reactors");
    if (!box) return;
    const { data, error } = await sb.from("note_reactions").select("*").eq("note_id", noteId).order("created_at", { ascending: false });
    if (!document.body.contains(box)) return;
    if (error) {
      box.innerHTML = `<p class="muted">\u062A\u0639\u0630\u0631 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0645\u062A\u0641\u0627\u0639\u0644\u064A\u0646</p>`;
      return;
    }
    const rows = data || [];
    if (!rows.length) {
      box.innerHTML = `<p class="muted">\u0644\u0627 \u062A\u0641\u0627\u0639\u0644\u0627\u062A \u0639\u0644\u0649 \u0645\u0644\u0627\u062D\u0638\u062A\u0643 \u0628\u0639\u062F</p>`;
      return;
    }
    await getProfiles(rows.map((r) => r.user_id));
    if (!document.body.contains(box)) return;
    box.innerHTML = `<div class="strip-title" style="padding-inline:0">\u0645\u0646 \u062A\u0641\u0627\u0639\u0644 \u0645\u0639 \u0645\u0644\u0627\u062D\u0638\u062A\u0643 (${rows.length})</div>` + rows.map((r) => {
      const p = profilesCache.get(r.user_id);
      return `<div class="pick-row">${avatarHtml(p)}
        <span class="row-main"><b>${esc((p == null ? void 0 : p.display_name) || (p == null ? void 0 : p.username) || "")}</b>
        <small>${fmtAgo(r.created_at)}</small></span>
        <span class="note-reactor-emoji">${esc(r.emoji)}</span></div>`;
    }).join("");
  }
  function noteModal(existing) {
    let chosenSong = (existing == null ? void 0 : existing.song_title) || null;
    let songStart = (existing == null ? void 0 : existing.song_start) || 0;
    openModal(`<h3>\u0645\u0644\u0627\u062D\u0638\u062A\u0643</h3>
    ${existing ? `<p class="muted">${fmtAgo(existing.created_at)} \xB7 ${existing.expires_at ? fmtLeft(existing.expires_at) : ""}</p>
    <div id="note-reactors"><p class="muted">\u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0645\u062A\u0641\u0627\u0639\u0644\u064A\u0646\u2026</p></div>` : ""}
    <label>\u0646\u0635 \u0627\u0644\u0645\u0644\u0627\u062D\u0638\u0629
      <input type="text" id="note-body" maxlength="60" value="${esc((existing == null ? void 0 : existing.body) || "")}"
             placeholder="\u0634\u0627\u0631\u0643 \u0645\u0644\u0627\u062D\u0638\u0629\u2026">
    </label>
    <div class="strip-title" style="padding-inline:0">\u{1F3B5} \u0623\u0636\u0641 \u0645\u0642\u0637\u0639 \u0623\u063A\u0646\u064A\u0629 (\u062A\u062C\u0631\u064A\u0628\u064A)</div>
    <div id="song-list">${SONGS.map((s) => `
      <div class="song-row">
        <button class="play" data-play="${esc(s.title)}">\u25B6</button>
        <span class="row-main"><b>${esc(s.title)}</b></span>
        <button class="btn" data-pick="${esc(s.title)}">${chosenSong === s.title ? "\u2713 \u0645\u062E\u062A\u0627\u0631\u0629" : "\u0627\u062E\u062A\u064A\u0627\u0631"}</button>
      </div>`).join("")}
    </div>
    <label>\u0628\u062F\u0627\u064A\u0629 \u0627\u0644\u0645\u0642\u0637\u0639 (\u062B\u0627\u0646\u064A\u0629)
      <input type="range" id="song-start" min="0" max="10" value="${songStart}">
    </label>
    <div class="modal-actions">
      <button class="btn primary" id="note-save">\u0646\u0634\u0631</button>
      ${existing ? `<button class="btn danger" id="note-del">\u062D\u0630\u0641</button>` : ""}
      <button class="btn" id="m-close">\u0625\u0644\u063A\u0627\u0621</button>
    </div>`);
    $("#m-close").onclick = () => {
      stopSong();
      closeModal();
    };
    if (existing) loadNoteReactors(existing.id);
    $("#song-start").oninput = (e) => {
      songStart = +e.target.value;
    };
    document.querySelectorAll("[data-play]").forEach((b) => b.onclick = () => playSong(b.dataset.play, songStart));
    document.querySelectorAll("[data-pick]").forEach((b) => b.onclick = () => {
      chosenSong = chosenSong === b.dataset.pick ? null : b.dataset.pick;
      document.querySelectorAll("[data-pick]").forEach((x) => x.textContent = x.dataset.pick === chosenSong ? "\u2713 \u0645\u062E\u062A\u0627\u0631\u0629" : "\u0627\u062E\u062A\u064A\u0627\u0631");
    });
    $("#note-save").onclick = async () => {
      stopSong();
      const body = $("#note-body").value.trim();
      if (existing) await sb.from("notes").delete().eq("id", existing.id);
      const { error } = await sb.from("notes").insert({
        user_id: me.id,
        body,
        song_title: chosenSong,
        song_start: songStart,
        expires_at: new Date(Date.now() + 864e5).toISOString()
      });
      if (error) return toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u0646\u0634\u0631: " + error.message);
      closeModal();
      loadNotes();
      toast("\u0646\u064F\u0634\u0631\u062A \u0645\u0644\u0627\u062D\u0638\u062A\u0643");
    };
    const del = $("#note-del");
    if (del) del.onclick = async () => {
      stopSong();
      await sb.from("notes").delete().eq("id", existing.id);
      closeModal();
      loadNotes();
    };
  }
  var myStatuses = [];
  var statusLoadSeq = 0;
  var statusGroups = [];
  var STATUS_BG = ["#0b8a63", "#121417", "#7b5cff", "#c94f7c", "#2f7fc4", "#c47b2f", "#b03a2e", "#14532d"];
  var fmtAgoLong = (ts) => {
    const m = Math.max(0, Math.floor((Date.now() - new Date(ts).getTime()) / 6e4));
    if (m < 1) return "\u0627\u0644\u0622\u0646";
    if (m < 60) return m === 1 ? "\u0642\u0628\u0644 \u062F\u0642\u064A\u0642\u0629" : `\u0642\u0628\u0644 ${m} \u062F\u0642\u064A\u0642\u0629`;
    const h = Math.floor(m / 60);
    if (h < 24) return h === 1 ? "\u0642\u0628\u0644 \u0633\u0627\u0639\u0629" : h === 2 ? "\u0642\u0628\u0644 \u0633\u0627\u0639\u062A\u064A\u0646" : `\u0642\u0628\u0644 ${h} \u0633\u0627\u0639\u0627\u062A`;
    return fmtDay(ts);
  };
  function statusRingHtml(p, list, seenIds) {
    const n = Math.max(1, list.length);
    const gap = n > 1 ? 5 : 0;
    const seg = 360 / n;
    const parts = list.map((s, i) => {
      const c = seenIds.has(s.id) ? "#5b6470" : accentHexOf(localStorage.getItem("hadrah-accent") || "emerald");
      return `${c} ${i * seg + gap / 2}deg ${(i + 1) * seg - gap / 2}deg, transparent ${(i + 1) * seg - gap / 2}deg ${(i + 1) * seg + gap / 2}deg`;
    }).join(", ");
    return `<span class="st-ring" style="background:conic-gradient(from -90deg, ${parts})">${avatarHtml(p)}</span>`;
  }
  function renderStatuses(rows, seenByMe, viewCount = 0, likeCount = 0) {
    var _a4;
    const byUser = /* @__PURE__ */ new Map();
    rows.forEach((s) => {
      if (!byUser.has(s.user_id)) byUser.set(s.user_id, []);
      byUser.get(s.user_id).push(s);
    });
    myStatuses = (byUser.get(me.id) || []).slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    const myAv = $("#my-status-avatar-wrap");
    if (myAv) myAv.innerHTML = myStatuses.length ? statusRingHtml(me, myStatuses, new Set(myStatuses.map((s) => s.id))) : avatarHtml(me);
    (_a4 = $("#my-status-add")) == null ? void 0 : _a4.classList.toggle("hidden", myStatuses.length > 0);
    const myRow = $("#my-status .row-main small");
    if (myRow) myRow.textContent = myStatuses.length ? `${fmtAgoLong(myStatuses[myStatuses.length - 1].created_at)} \xB7 \u{1F441} ${viewCount} \xB7 \u2764\uFE0F ${likeCount}` : "\u0627\u0636\u063A\u0637 \u0644\u0625\u0636\u0627\u0641\u0629 \u062A\u062D\u062F\u064A\u062B \u0639\u0644\u0649 \u0627\u0644\u062D\u0627\u0644\u0629";
    const others = [...byUser.entries()].filter(([id]) => id !== me.id).filter(([id]) => {
      var _a5, _b;
      return (((_b = (_a5 = profilesCache.get(id)) == null ? void 0 : _a5.privacy) == null ? void 0 : _b.status) || "everyone") !== "nobody";
    }).map(([id, list]) => ({
      id,
      list: list.slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at)),
      allSeen: list.every((s) => seenByMe.has(s.id))
    })).sort((a, b) => new Date(b.list[b.list.length - 1].created_at) - new Date(a.list[a.list.length - 1].created_at));
    const mutedIds = new Set(JSON.parse(localStorage.getItem("hadrah-muted-status") || "[]"));
    others.forEach((g) => g.muted = mutedIds.has(g.id));
    statusGroups = [
      ...others.filter((g) => !g.muted && !g.allSeen),
      ...others.filter((g) => !g.muted && g.allSeen),
      ...others.filter((g) => g.muted)
    ];
    const rowHtml = (g) => {
      const p = profilesCache.get(g.id);
      const last = g.list[g.list.length - 1];
      return `<button class="chat-row st-row" data-status-user="${g.id}">
      ${statusRingHtml(p, g.list, seenByMe)}
      <span class="row-main"><b>${esc((p == null ? void 0 : p.display_name) || (p == null ? void 0 : p.username) || "")}</b>
      <small>${fmtAgoLong(last.created_at)}</small></span>
    </button>`;
    };
    const recent = others.filter((g) => !g.allSeen && !g.muted);
    const seenG = others.filter((g) => g.allSeen && !g.muted);
    const mutedG = others.filter((g) => g.muted);
    $("#status-list").innerHTML = (recent.length ? `<div class="strip-title">\u0627\u0644\u062A\u062D\u062F\u064A\u062B\u0627\u062A \u0627\u0644\u0623\u062E\u064A\u0631\u0629</div>` + recent.map(rowHtml).join("") : "") + (seenG.length ? `<div class="strip-title">\u062A\u0645\u062A \u0645\u0634\u0627\u0647\u062F\u062A\u0647\u0627</div>` + seenG.map(rowHtml).join("") : "") + (mutedG.length ? `<div class="strip-title">\u0627\u0644\u062D\u0627\u0644\u0627\u062A \u0627\u0644\u0645\u0643\u062A\u0648\u0645\u0629</div><div class="st-muted">` + mutedG.map(rowHtml).join("") + `</div>` : "") + (!others.length ? `<div class="empty">\u0644\u0627 \u062D\u0627\u0644\u0627\u062A \u0645\u0646 \u0627\u0644\u0622\u062E\u0631\u064A\u0646 \u0628\u0639\u062F</div>` : "");
    document.querySelectorAll("[data-status-user]").forEach((el) => el.onclick = () => {
      const idx = statusGroups.findIndex((g) => g.id === el.dataset.statusUser);
      if (idx >= 0) statusViewer(idx);
    });
    scheduleHydrateCachedMedia();
  }
  async function restoreCachedStatuses() {
    const snap = await restoreOfflineSnapshot("statuses");
    if (!(snap == null ? void 0 : snap.rows)) return false;
    const since = Date.now() - 864e5;
    const rows = snap.rows.filter((x) => new Date(x.created_at).getTime() > since);
    await getProfiles(rows.map((x) => x.user_id));
    renderStatuses(
      rows,
      new Set(snap.seenByMe || []),
      snap.viewCount || 0,
      snap.likeCount || 0
    );
    return true;
  }
  async function loadStatuses() {
    const seq = ++statusLoadSeq;
    const since = new Date(Date.now() - 864e5).toISOString();
    const { data, error } = await sb.from("statuses").select("*").gt("created_at", since).order("created_at", { ascending: false });
    if (seq !== statusLoadSeq) return;
    if (error || !data) {
      offlineSyncFailed = true;
      renderOfflineBanner();
      await restoreCachedStatuses();
      return;
    }
    renderOfflineBanner();
    const seenIds0 = /* @__PURE__ */ new Set();
    const rows = [];
    for (const st of data || []) {
      if (seenIds0.has(st.id)) continue;
      seenIds0.add(st.id);
      const dup = rows.some((r) => r.user_id === st.user_id && r.kind === st.kind && (r.body || "") === (st.body || "") && (r.caption || "") === (st.caption || "") && Math.abs(new Date(r.created_at) - new Date(st.created_at)) < 6e4);
      if (!dup) rows.push(st);
    }
    await getProfiles(rows.map((st) => st.user_id));
    const mineRows = rows.filter((st) => st.user_id === me.id);
    const seenByMe = /* @__PURE__ */ new Set();
    const otherIds = rows.filter((st) => st.user_id !== me.id).map((st) => st.id);
    if (otherIds.length) {
      const { data: mv } = await sb.from("status_views").select("status_id").eq("viewer_id", me.id).in("status_id", otherIds);
      (mv || []).forEach((v) => seenByMe.add(v.status_id));
    }
    let viewCount = 0, likeCount = 0;
    if (mineRows.length) {
      const ids = mineRows.map((x) => x.id);
      const v = await sb.from("status_views").select("status_id", { count: "exact", head: true }).in("status_id", ids);
      viewCount = v.count || 0;
      const l = await sb.from("status_likes").select("status_id", { count: "exact", head: true }).in("status_id", ids);
      likeCount = l.count || 0;
    }
    if (seq !== statusLoadSeq) return;
    renderStatuses(rows, seenByMe, viewCount, likeCount);
    cacheOfflineSnapshot("statuses", {
      rows,
      seenByMe: [...seenByMe],
      viewCount,
      likeCount
    });
    cacheMediaUrls(rows.flatMap((st) => {
      var _a4;
      return [
        st.media_url,
        (_a4 = profilesCache.get(st.user_id)) == null ? void 0 : _a4.avatar_url
      ];
    }), 48);
  }
  function statusViewer(groupIdx, startAt = 0, openSheet = false) {
    var _a4;
    const isMine = groupIdx === -1;
    const list = isMine ? myStatuses : (_a4 = statusGroups[groupIdx]) == null ? void 0 : _a4.list;
    if (!(list == null ? void 0 : list.length)) return;
    let i = Math.min(startAt, list.length - 1);
    let raf = null, startedAt = 0, elapsed = 0, duration = 5e3, paused = false;
    const stop = () => {
      cancelAnimationFrame(raf);
      clearTimeout(statusTimer);
    };
    const close = () => {
      stop();
      $("#modal").classList.remove("fs");
      closeModal();
      loadStatuses();
    };
    const next = () => {
      stop();
      if (i < list.length - 1) {
        i++;
        show();
      } else if (!isMine && groupIdx < statusGroups.length - 1) statusViewer(groupIdx + 1);
      else close();
    };
    const prev = () => {
      stop();
      if (i > 0) {
        i--;
        show();
      } else show();
    };
    const tick = () => {
      if (paused) return;
      const fill = document.querySelector(".st-seg.cur b");
      const done = elapsed + (Date.now() - startedAt);
      if (fill) fill.style.transform = `scaleX(${Math.min(1, done / duration)})`;
      if (done >= duration) return next();
      raf = requestAnimationFrame(tick);
    };
    const arm = (ms) => {
      duration = ms;
      elapsed = 0;
      startedAt = Date.now();
      paused = false;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    const pause = () => {
      if (!paused) {
        paused = true;
        elapsed += Date.now() - startedAt;
        cancelAnimationFrame(raf);
        const v = $("#st-media");
        if ((v == null ? void 0 : v.tagName) === "VIDEO") v.pause();
      }
    };
    const resume = () => {
      if (paused) {
        paused = false;
        startedAt = Date.now();
        raf = requestAnimationFrame(tick);
        const v = $("#st-media");
        if ((v == null ? void 0 : v.tagName) === "VIDEO") v.play().catch(() => {
        });
      }
    };
    let liked = false;
    function show() {
      stop();
      const st = list[i];
      const p = profilesCache.get(st.user_id) || me;
      liked = false;
      if (!isMine && navigator.onLine) {
        sb.from("status_views").upsert({ status_id: st.id, viewer_id: me.id }).then(() => {
        }, () => {
        });
        maybeSaveStatusMedia(st);
      }
      if (navigator.onLine) sb.from("status_likes").select("user_id").eq("status_id", st.id).then(({ data: likes }) => {
        liked = (likes || []).some((x) => x.user_id === me.id);
        const lk2 = $("#st-like");
        if (lk2) lk2.textContent = liked ? "\u2764\uFE0F" : "\u{1F90D}";
      }, () => {
      });
      const nx = list[i + 1];
      if (!lowData && (nx == null ? void 0 : nx.kind) === "image" && nx.media_url) {
        const im = new Image();
        im.src = nx.media_url;
      }
      const caption = st.caption || (st.kind !== "text" ? st.body : "");
      const media = st.kind === "image" && st.media_url ? `<img class="st-media-bg" src="${esc(st.media_url)}" alt="" aria-hidden="true"><img id="st-media" class="st-media" src="${esc(st.media_url)}" alt="\u062D\u0627\u0644\u0629">` : st.kind === "video" && st.media_url ? lowData ? `<video id="st-media" class="st-media" src="${esc(st.media_url)}" preload="none" controls playsinline></video>` : `<video id="st-media" class="st-media" src="${esc(st.media_url)}" autoplay playsinline></video>` : `<div class="st-media st-text-full" style="background:${esc(st.bg || STATUS_BG[0])}"><span>${esc(st.body)}</span></div>`;
      $("#modal").classList.add("fs");
      openModal(`<div class="st-viewer">
      ${media}
      <div class="st-top-grad"></div>
      <div class="st-head">
        <div class="st-segs">${list.map((_, j) => `<i class="st-seg ${j === i ? "cur" : ""}"><b style="transform:scaleX(${j < i ? 1 : 0})"></b></i>`).join("")}</div>
        <div class="st-who">
          <button class="st-back" id="st-close" aria-label="\u0631\u062C\u0648\u0639">\u279C</button>
          ${avatarHtml(p)}<span class="row-main">
          <b>${esc(isMine ? "\u062D\u0627\u0644\u062A\u064A" : (p == null ? void 0 : p.display_name) || (p == null ? void 0 : p.username) || "")}</b>
          <small>${fmtAgoLong(st.created_at)}</small></span>
          ${isMine ? "" : `<button class="st-x" id="st-menu" aria-label="\u062E\u064A\u0627\u0631\u0627\u062A">\u22EE</button>`}
        </div>
        <div class="st-menu hidden" id="st-menu-box"></div>
      </div>
      <div class="st-tap st-tap-next" id="st-tap-next"></div>
      <div class="st-tap st-tap-prev" id="st-tap-prev"></div>
      <div class="st-bottom">
        ${caption ? `<p class="st-caption">${esc(caption)}</p>` : ""}
        ${isMine ? `<div class="st-swipe-hint">\u2B06 \u0627\u0633\u062D\u0628 \u0644\u0623\u0639\u0644\u0649 \u0644\u062A\u0631\u0649 \u0645\u0646 \u0634\u0627\u0647\u062F \u0648\u062A\u0641\u0627\u0639\u0644</div>
             <div class="st-own-bar">
               <button id="st-viewers">\u{1F441} \u0645\u0646 \u0634\u0627\u0647\u062F \u0648\u062A\u0641\u0627\u0639\u0644</button>
               <button id="st-add">\u2795 \u062D\u0627\u0644\u0629 \u062C\u062F\u064A\u062F\u0629</button>
               <button id="st-delete" class="danger-t">\u{1F5D1} \u062D\u0630\u0641</button>
             </div>` : `<div class="st-reactions">${["\u2764\uFE0F", "\u{1F44D}", "\u{1F339}", "\u{1F602}", "\u{1F62E}", "\u{1F622}"].map((e) => `<button class="st-react" data-emoji="${e}" aria-label="\u062A\u0641\u0627\u0639\u0644 ${e}">${e}</button>`).join("")}</div>
             <div class="st-reply-bar">
               <input id="st-reply-input" type="text" placeholder="\u0631\u062F">
               <button id="st-like" aria-label="\u0625\u0639\u062C\u0627\u0628">\u{1F90D}</button>
               <button id="st-send" aria-label="\u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0631\u062F">\u27A4</button>
             </div>`}
      </div>
    </div>`);
      $("#st-close").onclick = close;
      const tapN = $("#st-tap-next"), tapP = $("#st-tap-prev");
      let holdT = null, held = false;
      const press = (fn) => (e) => {
        held = false;
        holdT = setTimeout(() => {
          held = true;
          pause();
        }, 220);
        const up = () => {
          clearTimeout(holdT);
          document.removeEventListener("pointerup", up);
          if (held) resume();
          else fn();
        };
        document.addEventListener("pointerup", up);
      };
      tapN.addEventListener("pointerdown", press(next));
      tapP.addEventListener("pointerdown", press(prev));
      let ty = null, tx = null;
      const viewer = $(".st-viewer");
      viewer.addEventListener("touchstart", (e) => {
        ty = e.touches[0].clientY;
        tx = e.touches[0].clientX;
      }, { passive: true });
      viewer.addEventListener("touchend", (e) => {
        if (ty === null) return;
        const dy = e.changedTouches[0].clientY - ty;
        const dx = Math.abs(e.changedTouches[0].clientX - tx);
        const sheet = $("#st-sheet");
        if (sheet && !sheet.classList.contains("hidden")) {
          if (dy > 70 && dx < 80) closeStatusSheet();
        } else if (dy > 90 && dx < 80) close();
        else if (isMine && dy < -70 && dx < 80) openStatusSheet(st);
        ty = null;
        tx = null;
      }, { passive: true });
      function closeStatusSheet() {
        const sheet = $("#st-sheet");
        if (sheet) sheet.classList.add("hidden");
        resume();
      }
      async function openStatusSheet(status) {
        pause();
        let sheet = $("#st-sheet");
        if (!sheet) {
          sheet = document.createElement("div");
          sheet.id = "st-sheet";
          sheet.className = "st-sheet";
          viewer.appendChild(sheet);
        }
        sheet.classList.remove("hidden");
        sheet.innerHTML = `<div class="st-sheet-grab"></div>
        <h3>\u{1F441} \u0645\u0646 \u0634\u0627\u0647\u062F \u0647\u0630\u0647 \u0627\u0644\u062D\u0627\u0644\u0629</h3><div class="st-sheet-sub">\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0645\u064A\u0644\u2026</div>`;
        const [{ data: views }, { data: likes }] = await Promise.all([
          sb.from("status_views").select("*").eq("status_id", status.id).order("created_at", { ascending: false }),
          sb.from("status_likes").select("*").eq("status_id", status.id).order("created_at", { ascending: false })
        ]);
        if (sheet.classList.contains("hidden")) return;
        const likedBy = new Map((likes || []).map((l) => [l.user_id, l.created_at]));
        const people = /* @__PURE__ */ new Map();
        (views || []).forEach((v) => people.set(
          v.viewer_id,
          { id: v.viewer_id, at: v.created_at, viewed: true }
        ));
        (likes || []).forEach((l) => {
          if (!people.has(l.user_id))
            people.set(l.user_id, { id: l.user_id, at: l.created_at, viewed: false });
        });
        const rows = [...people.values()].sort((a, b) => new Date(b.at) - new Date(a.at));
        await getProfiles(rows.map((r) => r.id));
        sheet.innerHTML = `<div class="st-sheet-grab"></div>
        <h3>\u{1F441} \u0634\u0627\u0647\u062F\u0647\u0627 ${(views || []).length} \xB7 \u2764\uFE0F \u062A\u0641\u0627\u0639\u0644 ${(likes || []).length}</h3>
        <div class="st-sheet-sub">\u0646\u064F\u0634\u0631\u062A ${fmtAgoLong(status.created_at)} \u2014 \u0627\u0633\u062D\u0628 \u0644\u0623\u0633\u0641\u0644 \u0644\u0644\u0625\u063A\u0644\u0627\u0642 \u0648\u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629</div>
        ${rows.map((r) => {
          const p2 = profilesCache.get(r.id);
          return `
          <button class="chat-row" data-sheet-user="${r.id}" style="padding-inline:0">
          ${avatarHtml(p2)}<span class="row-main">
          <b>${esc((p2 == null ? void 0 : p2.display_name) || (p2 == null ? void 0 : p2.username) || "")}</b>
          <small dir="ltr">@${esc((p2 == null ? void 0 : p2.username) || "")}</small></span>
          <small>${likedBy.has(r.id) ? "\u2764\uFE0F \u062A\u0641\u0627\u0639\u0644 \xB7 " : ""}${r.viewed ? "\u{1F441} \u0634\u0627\u0647\u062F \xB7 " : ""}${fmtAgoLong(r.at)}</small>
          </button>`;
        }).join("") || `<div class="empty">\u0644\u0645 \u064A\u0634\u0627\u0647\u062F\u0647\u0627 \u0623\u0648 \u064A\u062A\u0641\u0627\u0639\u0644 \u0645\u0639\u0647\u0627 \u0623\u062D\u062F \u0628\u0639\u062F</div>`}
        <button class="btn" id="st-sheet-close" style="width:100%;margin-top:12px">\u0625\u063A\u0644\u0627\u0642</button>`;
        $("#st-sheet-close").onclick = closeStatusSheet;
        sheet.querySelectorAll("[data-sheet-user]").forEach((b) => b.onclick = () => {
          stop();
          $("#modal").classList.remove("fs");
          closeModal();
          openUserProfile(b.dataset.sheetUser);
        });
      }
      if (isMine && openSheet) {
        openSheet = false;
        setTimeout(() => openStatusSheet(st), 60);
      }
      const lk = $("#st-like");
      if (lk) lk.onclick = async () => {
        liked = !liked;
        lk.textContent = liked ? "\u2764\uFE0F" : "\u{1F90D}";
        if (liked) await sb.from("status_likes").upsert({ status_id: st.id, user_id: me.id });
        else await sb.from("status_likes").delete().eq("status_id", st.id).eq("user_id", me.id);
      };
      document.querySelectorAll(".st-react").forEach((b) => b.onclick = async () => {
        b.classList.add("pop");
        setTimeout(() => b.classList.remove("pop"), 450);
        const chatId = await ensureDmChat(st.user_id);
        if (!chatId) return;
        await getProfiles([st.user_id]);
        let enc;
        try {
          enc = await buildDmTextPayload(
            profilesCache.get(st.user_id),
            `\u062A\u0641\u0627\u0639\u0644 \u0645\u0639 \u062D\u0627\u0644\u062A\u0643 ${b.dataset.emoji}`
          );
        } catch (e) {
          toast("\u062A\u0639\u0630\u0651\u0631 \u062A\u0634\u0641\u064A\u0631 \u0627\u0644\u062A\u0641\u0627\u0639\u0644 \u2014 \u0644\u0645 \u064A\u064F\u0631\u0633\u0644");
          return;
        }
        const { error } = await sb.from("messages").insert({
          chat_id: chatId,
          sender_id: me.id,
          kind: "text",
          ...enc
        });
        toast(error ? "\u062A\u0639\u0630\u0631 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u062A\u0641\u0627\u0639\u0644" : `\u0623\u064F\u0631\u0633\u0644 \u062A\u0641\u0627\u0639\u0644\u0643 ${b.dataset.emoji}`);
      });
      const menuBtn = $("#st-menu"), menuBox = $("#st-menu-box");
      if (menuBtn && menuBox) menuBtn.onclick = () => {
        const muted = new Set(JSON.parse(localStorage.getItem("hadrah-muted-status") || "[]"));
        const isMuted = muted.has(st.user_id);
        menuBox.innerHTML = `
        <button data-a="mute">${isMuted ? "\u{1F514} \u0625\u0644\u063A\u0627\u0621 \u0643\u062A\u0645 \u0627\u0644\u062D\u0627\u0644\u0627\u062A" : "\u{1F507} \u0643\u062A\u0645 \u062D\u0627\u0644\u0627\u062A " + esc((p == null ? void 0 : p.display_name) || "")}</button>
        <button data-a="dm">\u{1F4AC} \u0645\u0631\u0627\u0633\u0644\u0629</button>
        <button data-a="block" class="danger-t">\u{1F6AB} \u062D\u0638\u0631</button>`;
        menuBox.classList.toggle("hidden");
        if (!menuBox.classList.contains("hidden")) pause();
        else resume();
        menuBox.querySelectorAll("button").forEach((b) => b.onclick = async () => {
          menuBox.classList.add("hidden");
          if (b.dataset.a === "mute") {
            if (isMuted) muted.delete(st.user_id);
            else muted.add(st.user_id);
            localStorage.setItem("hadrah-muted-status", JSON.stringify([...muted]));
            toast(isMuted ? "\u0623\u064F\u0644\u063A\u064A \u0643\u062A\u0645 \u0627\u0644\u062D\u0627\u0644\u0627\u062A" : "\u0643\u064F\u062A\u0645\u062A \u062D\u0627\u0644\u0627\u062A\u0647 \u2014 \u062A\u062C\u062F\u0647\u0627 \u0641\u064A \xAB\u0627\u0644\u062D\u0627\u0644\u0627\u062A \u0627\u0644\u0645\u0643\u062A\u0648\u0645\u0629\xBB");
            resume();
          } else if (b.dataset.a === "dm") {
            stop();
            $("#modal").classList.remove("fs");
            closeModal();
            startDm(st.user_id);
          } else if (b.dataset.a === "block") {
            await sb.from("blocks").upsert({ blocker_id: me.id, blocked_id: st.user_id });
            toast("\u062A\u0645 \u0627\u0644\u062D\u0638\u0631");
            close();
          }
        });
      };
      const sendReply = async () => {
        var _a5;
        const txt = $("#st-reply-input").value.trim();
        if (!txt) return;
        stop();
        $("#modal").classList.remove("fs");
        closeModal();
        await startDm(st.user_id);
        composerInput.value = `\u0631\u062F \u0639\u0644\u0649 \u062D\u0627\u0644\u062A\u0643: \xAB${caption || st.body || "\u062D\u0627\u0644\u0629"}\xBB
${txt}`;
        composerInput.dispatchEvent(new Event("input"));
        (_a5 = $("#btn-send")) == null ? void 0 : _a5.click();
      };
      const snd = $("#st-send");
      if (snd) snd.onclick = sendReply;
      const inp = $("#st-reply-input");
      if (inp) {
        inp.addEventListener("focus", pause);
        inp.addEventListener("blur", resume);
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") sendReply();
        });
      }
      const vw = $("#st-viewers");
      if (vw) vw.onclick = () => openStatusSheet(st);
      const ad = $("#st-add");
      if (ad) ad.onclick = () => {
        stop();
        $("#modal").classList.remove("fs");
        newStatusModal();
      };
      const del = $("#st-delete");
      if (del) del.onclick = async () => {
        stop();
        const { error } = await sb.from("statuses").delete().eq("id", st.id).eq("user_id", me.id);
        if (error) {
          toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u062D\u0630\u0641: " + friendlyErr(error));
          return show();
        }
        toast("\u062D\u064F\u0630\u0641\u062A \u0627\u0644\u062D\u0627\u0644\u0629");
        await loadStatuses();
        if (myStatuses.length) statusViewer(-1, Math.min(i, myStatuses.length - 1));
        else {
          $("#modal").classList.remove("fs");
          closeModal();
        }
      };
      const med = $("#st-media");
      const fitMedia = (w, h) => {
        var _a5;
        if (!w || !h) return;
        const wide = w / h > innerWidth / innerHeight;
        med.classList.toggle("fit-contain", wide);
        (_a5 = $(".st-media-bg")) == null ? void 0 : _a5.classList.toggle("show", wide);
      };
      if ((med == null ? void 0 : med.tagName) === "IMG") {
        if (med.complete) fitMedia(med.naturalWidth, med.naturalHeight);
        else med.onload = () => fitMedia(med.naturalWidth, med.naturalHeight);
      }
      const vid = $("#st-media");
      if ((vid == null ? void 0 : vid.tagName) === "VIDEO") {
        vid.addEventListener("loadedmetadata", () => fitMedia(vid.videoWidth, vid.videoHeight));
        vid.onloadedmetadata = () => arm(Math.min(6e4, Math.max(3e3, (vid.duration || 15) * 1e3)));
        vid.onerror = () => arm(5e3);
        arm(15e3);
      } else arm(5e3);
    }
    show();
  }
  $("#my-status").addEventListener("click", async () => {
    if (!myStatuses.length) await loadStatuses();
    if (myStatuses.length) statusViewer(-1);
    else newStatusModal();
  });
  $("#my-status-add").addEventListener("click", (e) => {
    e.stopPropagation();
    newStatusModal();
  });
  $("#my-status-menu").addEventListener("click", async (e) => {
    e.stopPropagation();
    if (!myStatuses.length) await loadStatuses();
    const box = $("#my-status-menu-box");
    const has = myStatuses.length > 0;
    box.innerHTML = `
    <button data-a="add">\u2795 \u0625\u0636\u0627\u0641\u0629 \u062D\u0627\u0644\u0629 \u062C\u062F\u064A\u062F\u0629</button>
    ${has ? `<button data-a="view">\u{1F441} \u0639\u0631\u0636 \u062D\u0627\u0644\u062A\u064A \u0648\u0645\u0646 \u0634\u0627\u0647\u062F\u0647\u0627</button>
    <button data-a="del-last" class="danger-t">\u{1F5D1} \u062D\u0630\u0641 \u0623\u062D\u062F\u062B \u062D\u0627\u0644\u0629</button>
    <button data-a="del-all" class="danger-t">\u{1F5D1} \u062D\u0630\u0641 \u0643\u0644 \u062D\u0627\u0644\u0627\u062A\u064A (${myStatuses.length})</button>` : ""}`;
    box.classList.toggle("hidden");
    box.querySelectorAll("button").forEach((b) => b.onclick = async () => {
      box.classList.add("hidden");
      if (b.dataset.a === "add") return newStatusModal();
      if (b.dataset.a === "view") return statusViewer(-1, myStatuses.length - 1, true);
      if (b.dataset.a === "del-last" || b.dataset.a === "del-all") {
        const all = b.dataset.a === "del-all";
        if (!confirm(all ? "\u062D\u0630\u0641 \u0643\u0644 \u062D\u0627\u0644\u0627\u062A\u0643 \u0627\u0644\u062D\u0627\u0644\u064A\u0629\u061F" : "\u062D\u0630\u0641 \u0623\u062D\u062F\u062B \u062D\u0627\u0644\u0629 \u0644\u0643\u061F")) return;
        const ids = all ? myStatuses.map((x) => x.id) : [myStatuses[myStatuses.length - 1].id];
        const { error } = await sb.from("statuses").delete().in("id", ids).eq("user_id", me.id);
        if (error) return toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u062D\u0630\u0641: " + friendlyErr(error));
        toast(all ? "\u062D\u064F\u0630\u0641\u062A \u0643\u0644 \u062D\u0627\u0644\u0627\u062A\u0643" : "\u062D\u064F\u0630\u0641\u062A \u0623\u062D\u062F\u062B \u062D\u0627\u0644\u0629");
        loadStatuses();
      }
    });
  });
  document.addEventListener("click", (e) => {
    const box = $("#my-status-menu-box");
    if (box && !box.classList.contains("hidden") && !e.target.closest(".my-status-wrap")) box.classList.add("hidden");
  });
  function newStatusModal() {
    openModal(`<h3>\u062D\u0627\u0644\u0629 \u062C\u062F\u064A\u062F\u0629</h3>
    <div class="st-create-opts">
      <button class="btn" id="st-opt-text">\u270F\uFE0F \u062D\u0627\u0644\u0629 \u0646\u0635\u064A\u0629</button>
      <button class="btn" id="st-opt-media">\u{1F5BC}\uFE0F \u0635\u0648\u0631\u0629 \u0623\u0648 \u0641\u064A\u062F\u064A\u0648 \u0645\u0646 \u0627\u0644\u0645\u0639\u0631\u0636</button>
      <button class="btn" id="st-opt-camera">\u{1F4F7} \u0627\u0644\u062A\u0642\u0627\u0637 \u0635\u0648\u0631\u0629 \u0628\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627</button>
      <button class="btn" id="st-opt-camera-video">\u{1F3A5} \u062A\u0635\u0648\u064A\u0631 \u0641\u064A\u062F\u064A\u0648 \u0628\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627</button>
    </div>
    <input type="file" id="st-file" accept="image/*,video/*" class="hidden">
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u0644\u063A\u0627\u0621</button></div>`);
    $("#m-close").onclick = closeModal;
    $("#st-opt-text").onclick = textStatusEditor;
    $("#st-opt-media").onclick = () => $("#st-file").click();
    $("#st-opt-camera").onclick = () => captureWithCamera("photo", mediaStatusEditor);
    $("#st-opt-camera-video").onclick = () => captureWithCamera("video", mediaStatusEditor);
    const onFile = (inp) => inp.onchange = () => {
      if (inp.files[0]) mediaStatusEditor(inp.files[0]);
    };
    onFile($("#st-file"));
  }
  var statusPublishing = false;
  async function publishStatus(row, file) {
    if (statusPublishing) return false;
    statusPublishing = true;
    try {
      if (file) {
        file = await compressImageFile(file);
        if (file.size > 50 * 1024 * 1024)
          throw new Error("\u0627\u0644\u0645\u0644\u0641 \u0623\u0643\u0628\u0631 \u0645\u0646 \u0665\u0660 \u0645\u064A\u063A\u0627\u0628\u0627\u064A\u062A \u2014 \u0627\u062E\u062A\u0631 \u0645\u0642\u0637\u0639\u0627\u064B \u0623\u0642\u0635\u0631 \u0623\u0648 \u0623\u0635\u063A\u0631");
        const ext = (file.name.split(".").pop() || "bin").toLowerCase();
        const path = `${me.id}/${Date.now()}.${ext}`;
        const { error: error2 } = await sb.storage.from("statuses").upload(path, file);
        if (error2) throw new Error("\u062A\u0639\u0630\u0631 \u0627\u0644\u0631\u0641\u0639: " + error2.message);
        const { data } = sb.storage.from("statuses").getPublicUrl(path);
        row.media_url = data.publicUrl;
      }
      const { error } = await sb.from("statuses").insert(row);
      if (error) throw new Error("\u062A\u0639\u0630\u0631 \u0627\u0644\u0646\u0634\u0631: " + friendlyErr(error));
      $("#modal").classList.remove("fs");
      closeModal();
      loadStatuses();
      toast("\u0646\u064F\u0634\u0631\u062A \u062D\u0627\u0644\u062A\u0643");
      return true;
    } catch (e) {
      toast(e.message || String(e));
      return false;
    } finally {
      statusPublishing = false;
    }
  }
  function textStatusEditor() {
    let bg = STATUS_BG[0];
    $("#modal").classList.add("fs");
    openModal(`<div class="st-editor" id="st-editor" style="background:${bg}">
    <button class="st-x st-editor-x" id="st-ed-close" aria-label="\u0625\u063A\u0644\u0627\u0642">\u2715</button>
    <textarea id="st-text" placeholder="\u0627\u0643\u062A\u0628 \u062D\u0627\u0644\u062A\u0643\u2026" maxlength="700"></textarea>
    <div class="st-editor-bar">
      <div class="st-swatches">${STATUS_BG.map((c) => `<button data-bg="${c}" style="background:${c}" aria-label="\u0644\u0648\u0646 \u0627\u0644\u062E\u0644\u0641\u064A\u0629"></button>`).join("")}</div>
      <button class="st-send-fab" id="st-publish" aria-label="\u0646\u0634\u0631 \u0627\u0644\u062D\u0627\u0644\u0629">\u27A4</button>
    </div></div>`);
    $("#st-ed-close").onclick = () => {
      $("#modal").classList.remove("fs");
      closeModal();
    };
    document.querySelectorAll("[data-bg]").forEach((b) => b.onclick = () => {
      bg = b.dataset.bg;
      $("#st-editor").style.background = bg;
    });
    $("#st-text").focus();
    $("#st-publish").onclick = async () => {
      const body = $("#st-text").value.trim();
      if (!body) return toast("\u0627\u0643\u062A\u0628 \u0634\u064A\u0626\u0627\u064B \u0623\u0648\u0644\u0627\u064B");
      const btn = $("#st-publish");
      btn.disabled = true;
      btn.textContent = "\u2026";
      const ok = await publishStatus({ user_id: me.id, kind: "text", body, caption: "", bg });
      if (!ok) {
        btn.disabled = false;
        btn.textContent = "\u27A4";
      }
    };
  }
  function mediaStatusEditor(file) {
    const isVideo = file.type.startsWith("video/");
    if (!isVideo && !file.type.startsWith("image/"))
      return toast("\u0627\u062E\u062A\u0631 \u0635\u0648\u0631\u0629 \u0623\u0648 \u0645\u0642\u0637\u0639 \u0641\u064A\u062F\u064A\u0648");
    const url = URL.createObjectURL(file);
    $("#modal").classList.add("fs");
    openModal(`<div class="st-editor st-editor-media">
    ${isVideo ? `<video id="st-preview" class="st-media" src="${url}" autoplay muted loop playsinline></video>` : `<img class="st-media" src="${url}" alt="\u0645\u0639\u0627\u064A\u0646\u0629 \u0627\u0644\u062D\u0627\u0644\u0629">`}
    <button class="st-x st-editor-x" id="st-ed-close" aria-label="\u0625\u063A\u0644\u0627\u0642">\u2715</button>
    <div class="st-editor-bar st-caption-bar">
      <input id="st-caption" type="text" placeholder="\u0623\u0636\u0641 \u0646\u0635\u0627\u064B \u0645\u0631\u0641\u0642\u0627\u064B\u2026" maxlength="300">
      <button class="st-send-fab" id="st-publish" aria-label="\u0646\u0634\u0631 \u0627\u0644\u062D\u0627\u0644\u0629">\u27A4</button>
    </div></div>`);
    $("#st-ed-close").onclick = () => {
      URL.revokeObjectURL(url);
      $("#modal").classList.remove("fs");
      closeModal();
    };
    if (isVideo) {
      const v = $("#st-preview");
      v.onloadedmetadata = () => {
        if (v.duration > 60) {
          toast("\u0645\u0642\u0637\u0639 \u0627\u0644\u062D\u0627\u0644\u0629 \u064A\u062C\u0628 \u0623\u0644\u0627 \u064A\u062A\u062C\u0627\u0648\u0632 \u0666\u0660 \u062B\u0627\u0646\u064A\u0629 \u2014 \u0627\u062E\u062A\u0631 \u0645\u0642\u0637\u0639\u0627\u064B \u0623\u0642\u0635\u0631");
          URL.revokeObjectURL(url);
          $("#modal").classList.remove("fs");
          closeModal();
        }
      };
    }
    $("#st-publish").onclick = async () => {
      const btn = $("#st-publish");
      btn.disabled = true;
      btn.textContent = "\u2026";
      toast("\u062C\u0627\u0631\u064D \u0627\u0644\u0646\u0634\u0631\u2026");
      const ok = await publishStatus(
        {
          user_id: me.id,
          kind: isVideo ? "video" : "image",
          body: "",
          caption: $("#st-caption").value.trim(),
          bg: ""
        },
        file
      );
      URL.revokeObjectURL(url);
      if (!ok) {
        btn.disabled = false;
        btn.textContent = "\u27A4";
      }
    };
  }
  function renderChannels(rows, counts = {}) {
    const joined = new Set(chats.map((c) => c.chat.id));
    $("#channel-list").innerHTML = rows.length ? rows.map((ch) => `
    <div class="chat-row">
      ${avatarHtml({ id: ch.id, name: ch.name, avatar_url: ch.avatar_url })}
      <span class="row-main"><b>${esc(ch.name || "\u0628\u062F\u0648\u0646 \u0627\u0633\u0645")}</b>
      <small>${ch.type === "community" ? "\u{1F465} \u0645\u062C\u062A\u0645\u0639" : "\u{1F4E2} \u0642\u0646\u0627\u0629"} \xB7 ${counts[ch.id] || 0} \u0639\u0636\u0648${ch.is_public ? "" : " \xB7 \u{1F512} \u062E\u0627\u0635"}${ch.hide_members ? " \xB7 \u{1F648} \u0627\u0644\u0623\u0639\u0636\u0627\u0621 \u0645\u062E\u0641\u064A\u0648\u0646" : ""}${ch.description ? " \xB7 " + esc(ch.description) : ""}</small></span>
      ${joined.has(ch.id) ? `<button class="btn" data-open-ch="${ch.id}">\u0641\u062A\u062D</button>` : `<button class="btn primary" data-join-ch="${ch.id}">\u0627\u0646\u0636\u0645\u0627\u0645</button>`}
    </div>`).join("") : `<div class="empty">\u0644\u0627 \u0645\u062C\u062A\u0645\u0639\u0627\u062A \u0623\u0648 \u0642\u0646\u0648\u0627\u062A \u0628\u0639\u062F \u2014 \u0623\u0646\u0634\u0626 \u0623\u0648\u0644 \u0645\u062C\u062A\u0645\u0639 \u0628\u0632\u0631 \u271A</div>`;
    document.querySelectorAll("[data-join-ch]").forEach((b) => b.onclick = async () => {
      const { error } = await sb.from("chat_members").insert({ chat_id: b.dataset.joinCh, user_id: me.id });
      if (error) return toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645: " + error.message);
      await loadChats();
      loadChannels();
      openChat(b.dataset.joinCh);
    });
    document.querySelectorAll("[data-open-ch]").forEach((b) => b.onclick = () => openChat(b.dataset.openCh));
    scheduleHydrateCachedMedia();
  }
  async function restoreCachedChannels() {
    const snap = await restoreOfflineSnapshot("channels");
    if (!(snap == null ? void 0 : snap.rows)) return false;
    renderChannels(snap.rows, snap.counts || {});
    return true;
  }
  async function loadChannels() {
    const { data, error } = await sb.from("chats").select("*").in("type", ["community", "channel"]).order("created_at", { ascending: false }).limit(50);
    if (error || !data) {
      offlineSyncFailed = true;
      renderOfflineBanner();
      await restoreCachedChannels();
      return;
    }
    renderOfflineBanner();
    const rows = data || [];
    let counts = {};
    if (rows.length) {
      try {
        const { data: countRows } = await sb.rpc("chat_member_counts", { p_chats: rows.map((r) => r.id) });
        (countRows || []).forEach((r) => {
          counts[r.chat_id] = Number(r.member_count);
        });
      } catch (e) {
      }
    }
    renderChannels(rows, counts);
    cacheOfflineSnapshot("channels", { rows, counts });
    cacheMediaUrls(rows.map((ch) => ch.avatar_url), 50);
  }
  function setRow(id, icon, title, sub = "", extra = "") {
    return `<button class="set-row" id="${id}"><span class="ic">${icon}</span>
    <span class="row-main"><b>${title}</b>${sub ? `<small>${sub}</small>` : ""}</span>${extra}</button>`;
  }
  function switchHtml(on) {
    return `<span class="switch ${on ? "on" : ""}"></span>`;
  }
  function subHead(title) {
    return `<div class="topbar"><button id="set-back" style="font-size:1.2rem">\u2192</button>
    <div class="brand"><span>${title}</span></div></div>`;
  }
  function bindBack() {
    const b = $("#set-back");
    if (b) b.onclick = () => {
      settingsView = "main";
      renderSettings();
    };
  }
  function renderSettings() {
    var _a4;
    if (!me) return;
    const sbEl = $("#settings-body");
    sbEl.classList.remove("pane-enter");
    void sbEl.offsetWidth;
    sbEl.classList.add("pane-enter");
    if (settingsView !== "main") return renderSettingsSub(settingsView);
    const dark = document.documentElement.dataset.theme === "dark";
    $("#settings-body").innerHTML = `
    <div class="profile-head" id="set-my-profile" role="button" tabindex="0" title="\u0645\u0644\u0641\u064A \u0627\u0644\u0634\u062E\u0635\u064A">
      ${avatarHtml(me)}
      <b style="font-size:1.3rem">${esc(me.display_name || me.username)}</b>
      <span class="username" dir="ltr">@${esc(me.username)}</span>
      <small style="color:var(--muted)">${esc(me.about || "\u0641\u064A \u0627\u0644\u0648\u0642\u062A \u0627\u0644\u062D\u0627\u0644\u064A\u060C \u0623\u0646\u0627\u2026")}</small>
    </div>
    ${setRow("set-profile", "\u270F\uFE0F", "\u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062E\u0635\u064A", "\u0627\u0644\u0627\u0633\u0645 \u0648\u0627\u0644\u0635\u0648\u0631\u0629 \u0627\u0644\u0634\u062E\u0635\u064A\u0629 \u0648\u0627\u0644\u0646\u0628\u0630\u0629")}
    ${setRow("set-account", "\u{1F511}", "\u0627\u0644\u062D\u0633\u0627\u0628", "\u0631\u0628\u0637 \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0648\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0648\u062D\u0630\u0641 \u0627\u0644\u062D\u0633\u0627\u0628")}
    ${setRow("set-privacy", "\u{1F512}", "\u0627\u0644\u062E\u0635\u0648\u0635\u064A\u0629", "\u0622\u062E\u0631 \u0638\u0647\u0648\u0631\u060C \u0627\u0644\u0635\u0648\u0631\u0629\u060C \u0627\u0644\u0646\u0628\u0630\u0629\u060C \u0627\u0644\u062D\u0627\u0644\u0629\u060C \u0627\u0644\u0645\u062D\u0638\u0648\u0631\u0648\u0646")}
    ${setRow("set-applock", "\u{1F510}", "\u0642\u0641\u0644 \u0627\u0644\u062A\u0637\u0628\u064A\u0642", appLockCfg() ? "\u0645\u0641\u0639\u0651\u0644 \u2014 \u0631\u0645\u0632 \u0648\u0628\u0635\u0645\u0629 \u0648\u0642\u0641\u0644 \u062A\u0644\u0642\u0627\u0626\u064A" : "\u0631\u0645\u0632 PIN \u0648\u0628\u0635\u0645\u0629 \u0648\u0642\u0641\u0644 \u062A\u0644\u0642\u0627\u0626\u064A")}
    ${setRow("set-lists", "\u{1F4CB}", "\u0627\u0644\u0642\u0648\u0627\u0626\u0645", "\u0642\u0648\u0627\u0626\u0645 \u0627\u0644\u062F\u0631\u062F\u0634\u0627\u062A \u0648\u0642\u0648\u0627\u0626\u0645 \u0627\u0644\u0628\u062B")}
    ${setRow("set-chats", "\u{1F4AC}", "\u0627\u0644\u062F\u0631\u062F\u0634\u0627\u062A", "\u0627\u0644\u0633\u0645\u0629 \u0648\u0627\u0644\u062E\u0644\u0641\u064A\u0629 \u0648\u062D\u062C\u0645 \u0627\u0644\u062E\u0637")}
    ${setRow("set-notif", "\u{1F514}", "\u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A", "\u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0648\u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A \u062E\u0627\u0631\u062C \u0627\u0644\u062A\u0637\u0628\u064A\u0642")}
    ${setRow("set-storage", "\u{1F4BE}", "\u0627\u0644\u062A\u062E\u0632\u064A\u0646 \u0648\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A", "\u062A\u0648\u0641\u064A\u0631 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0648\u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u062A\u062E\u0632\u064A\u0646")}
    ${setRow("set-scheduled", "\u23F0", "\u0627\u0644\u0645\u062C\u062F\u0648\u0644\u0629 \u0648\u0627\u0644\u062A\u0630\u0643\u064A\u0631\u0627\u062A", "\u0631\u0633\u0627\u0626\u0644 \u062A\u064F\u0631\u0633\u0644 \u0641\u064A \u0648\u0642\u062A\u0647\u0627 \u0648\u062A\u0630\u0643\u064A\u0631\u0627\u062A \u0634\u062E\u0635\u064A\u0629")}
    ${setRow("set-backup", "\u{1F5C4}\uFE0F", "\u0627\u0644\u0646\u0633\u062E \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A \u0627\u0644\u0645\u0634\u0641\u0651\u0631", "\u062A\u0635\u062F\u064A\u0631 \u0648\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0648\u0646\u0633\u062E\u0629 \u0633\u062D\u0627\u0628\u064A\u0629 \u0645\u0634\u0641\u0651\u0631\u0629")}
    ${setRow("set-lang", "\u{1F310}", "\u0627\u0644\u0644\u063A\u0629", ((_a4 = me.settings) == null ? void 0 : _a4.language) === "en" ? "English" : "\u0627\u0644\u0639\u0631\u0628\u064A\u0629")}
    ${setRow("set-nearby", "\u{1F4E1}", "\u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0642\u0631\u064A\u0628\u0629", "\u0645\u0634\u0627\u0631\u0643\u0629 \u0645\u0644\u0641 \u0623\u0648 \u062F\u0639\u0648\u0629 \u0645\u0639 \u0645\u0646 \u062D\u0648\u0644\u0643")}
    ${setRow("set-help", "\u2753", "\u0627\u0644\u0645\u0633\u0627\u0639\u062F\u0629", "\u0623\u0633\u0626\u0644\u0629 \u0634\u0627\u0626\u0639\u0629 \u0648\u0627\u0644\u0625\u0628\u0644\u0627\u063A \u0639\u0646 \u0645\u0634\u0643\u0644\u0629")}
    ${setRow("set-invite", "\u{1F517}", "\u0631\u0627\u0628\u0637 \u062F\u0639\u0648\u062A\u064A", "\u0631\u0627\u0628\u0637\u0643 \u0627\u0644\u0634\u062E\u0635\u064A: \u062A\u062D\u0645\u064A\u0644 + \u0645\u062D\u0627\u062F\u062B\u062A\u0643 \u0645\u0628\u0627\u0634\u0631\u0629")}
    ${setRow("set-share-app", "\u{1F4F2}", "\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u062A\u0637\u0628\u064A\u0642", "\u0631\u0627\u0628\u0637 \u062A\u062D\u0645\u064A\u0644 \u0647\u062F\u0631\u0647 \u0644\u0623\u064A \u0634\u062E\u0635 \u0628\u0639\u064A\u062F")}
    ${setRow("set-web", "\u{1F310}", "\u0646\u0633\u062E\u0629 \u0627\u0644\u0648\u064A\u0628", "\u0646\u0641\u0633 \u062D\u0633\u0627\u0628\u0643 \u0645\u0646 \u0627\u0644\u0645\u062A\u0635\u0641\u062D \u2014 m77pm.github.io/hadrah-web")}
    ${setRow("set-meta", "\u2728", "\u0645\u0633\u0627\u0639\u062F \u0647\u062F\u0631\u0647", "\u0645\u062D\u0627\u062F\u062B\u0629 \u0646\u0635\u064A\u0629 \u2014 \u0623\u0633\u0626\u0644\u0629 \u0639\u0627\u0645\u0629 \u0648\u0639\u0644\u0645\u064A\u0629 \u0648\u0641\u0644\u0633\u0641\u064A\u0629")}
    ${setRow("set-logout", "\u{1F6AA}", "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062E\u0631\u0648\u062C")}
    <div class="empty">\u0647\u062F\u0631\u0647 \u2014 \u0643\u0644\u0627\u0645\u0646\u0627 \u064A\u062C\u0645\u0639\u0646\u0627</div>`;
    const go = (id, view) => {
      const el = $(id);
      if (el) el.onclick = () => {
        settingsView = view;
        renderSettings();
      };
    };
    go("#set-profile", "profile");
    go("#set-my-profile", "profile");
    go("#set-account", "account");
    go("#set-privacy", "privacy");
    go("#set-applock", "applock");
    go("#set-lists", "lists");
    go("#set-chats", "chats");
    go("#set-notif", "notif");
    go("#set-storage", "storage");
    go("#set-backup", "backup");
    $("#set-scheduled").onclick = () => scheduledListModal();
    go("#set-lang", "lang");
    go("#set-help", "help");
    go("#set-nearby", "nearby");
    $("#set-meta").onclick = () => openAssistant();
    $("#set-invite").onclick = inviteFriend;
    $("#set-share-app").onclick = shareApp;
    $("#set-web").onclick = async () => {
      if (navigator.share) {
        try {
          await navigator.share({ title: "\u0647\u062F\u0631\u0647 \u0639\u0644\u0649 \u0627\u0644\u0648\u064A\u0628", url: HADRAH_WEB_URL });
          return;
        } catch (e) {
        }
      }
      copyText(HADRAH_WEB_URL, "\u0646\u064F\u0633\u062E \u0631\u0627\u0628\u0637 \u0646\u0633\u062E\u0629 \u0627\u0644\u0648\u064A\u0628 \u2014 \u0627\u0641\u062A\u062D\u0647 \u0641\u064A \u0623\u064A \u0645\u062A\u0635\u0641\u062D \u0648\u0633\u062C\u0651\u0644 \u062F\u062E\u0648\u0644\u0643 \u0628\u0646\u0641\u0633 \u062D\u0633\u0627\u0628\u0643");
    };
    $("#set-logout").onclick = async () => {
      try {
        await sb.from("device_tokens").delete().eq("user_id", me.id);
      } catch (e) {
      }
      try {
        localStorage.removeItem("hadrah-me-cache");
      } catch (e) {
      }
      clearNativeSession();
      await sb.auth.signOut();
      location.reload();
    };
  }
  var HADRAH_WEB_URL = "https://m77pm.github.io/hadrah-web/";
  var HADRAH_DOWNLOAD_URL = HADRAH_WEB_URL + "download.html";
  async function shareApp() {
    const link = inviteLink();
    const text = `\u062D\u0645\u0651\u0644 \u062A\u0637\u0628\u064A\u0642 \u0647\u062F\u0631\u0647 \u0644\u0644\u0645\u0631\u0627\u0633\u0644\u0629 \u0648\u0643\u0644\u0651\u0645\u0646\u064A \u0623\u0646\u0627 @${me.username} \u0645\u0646 \u0647\u0646\u0627: ${link}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "\u0647\u062F\u0631\u0647", text, url: link });
        return;
      } catch (e) {
      }
    }
    copyText(text, "\u0646\u064F\u0633\u062E \u0631\u0627\u0628\u0637 \u062A\u062D\u0645\u064A\u0644 \u0647\u062F\u0631\u0647");
  }
  function renderSettingsSub(view) {
    var _a4, _b, _c, _d;
    const body = $("#settings-body");
    if (view === "applock") return renderAppLockSettings(body);
    if (view === "profile") return renderOwnProfile(body);
    if (view === "profile-edit") {
      body.innerHTML = subHead("\u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062E\u0635\u064A") + `
      <div class="profile-head">${avatarHtml(me)}
        <span class="username" dir="ltr">@${esc(me.username)}</span></div>
      <div style="padding:0 16px">
      <label style="display:flex;flex-direction:column;gap:6px;font-weight:700;margin-bottom:12px">\u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0638\u0627\u0647\u0631
        <input type="text" id="pf-name" value="${esc(me.display_name || "")}" style="background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:12px;color:var(--text)"></label>
      <label style="display:flex;flex-direction:column;gap:6px;font-weight:700;margin-bottom:12px">\u0627\u0644\u0646\u0628\u0630\u0629
        <input type="text" id="pf-about" value="${esc(me.about || "")}" placeholder="\u0641\u064A \u0627\u0644\u0648\u0642\u062A \u0627\u0644\u062D\u0627\u0644\u064A\u060C \u0623\u0646\u0627\u2026" style="background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:12px;color:var(--text)"></label>
      <label style="display:flex;flex-direction:column;gap:6px;font-weight:700;margin-bottom:12px">\u{1F4F7} \u0627\u0644\u0635\u0648\u0631\u0629 \u0627\u0644\u0634\u062E\u0635\u064A\u0629 (\u0631\u0641\u0639 / \u062A\u063A\u064A\u064A\u0631)
        <input type="file" id="pf-file" accept="image/*"></label>
      ${me.avatar_url ? `<button class="btn danger" id="pf-photo-del" style="width:100%;margin-bottom:12px">\u{1F5D1}\uFE0F \u062D\u0630\u0641 \u0627\u0644\u0635\u0648\u0631\u0629 \u0627\u0644\u0634\u062E\u0635\u064A\u0629</button>` : ""}
      <button class="btn primary" id="pf-save" style="width:100%">\u062D\u0641\u0638</button></div>`;
      {
        const b = $("#set-back");
        if (b) b.onclick = () => {
          settingsView = "profile";
          renderSettings();
        };
      }
      $("#pf-save").onclick = async () => {
        const patch = {
          display_name: $("#pf-name").value.trim() || me.username,
          about: $("#pf-about").value.trim()
        };
        const file = await compressImageFile($("#pf-file").files[0], 512, 0.8);
        if (file) {
          const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
          const path = `${me.id}/avatar-${Date.now()}.${ext}`;
          const { error: error2 } = await sb.storage.from("avatars").upload(path, file, { upsert: true });
          if (error2) return toast("\u062A\u0639\u0630\u0631 \u0631\u0641\u0639 \u0627\u0644\u0635\u0648\u0631\u0629: " + error2.message);
          patch.avatar_url = sb.storage.from("avatars").getPublicUrl(path).data.publicUrl;
        }
        const { data, error } = await sb.from("profiles").update(patch).eq("id", me.id).select().single();
        if (error) return toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u062D\u0641\u0638: " + error.message);
        me = data;
        profilesCache.set(me.id, me);
        toast("\u062D\u064F\u0641\u0638 \u0627\u0644\u0645\u0644\u0641");
        settingsView = "profile";
        renderSettings();
        loadChats();
        loadNotes();
        loadStatuses();
      };
      const del = $("#pf-photo-del");
      if (del) del.onclick = async () => {
        if (!confirm("\u062D\u0630\u0641 \u0635\u0648\u0631\u062A\u0643 \u0627\u0644\u0634\u062E\u0635\u064A\u0629\u061F")) return;
        const old = me.avatar_url || "";
        const { data, error } = await sb.from("profiles").update({ avatar_url: null }).eq("id", me.id).select().single();
        if (error) return toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u062D\u0630\u0641: " + error.message);
        me = data;
        profilesCache.set(me.id, me);
        try {
          const marker = "/avatars/";
          const idx = old.indexOf(marker);
          if (idx >= 0) await sb.storage.from("avatars").remove([decodeURIComponent(old.slice(idx + marker.length))]);
        } catch (e) {
        }
        toast("\u062D\u064F\u0630\u0641\u062A \u0627\u0644\u0635\u0648\u0631\u0629 \u0627\u0644\u0634\u062E\u0635\u064A\u0629");
        settingsView = "profile";
        renderSettings();
        loadChats();
        loadNotes();
        loadStatuses();
      };
      return;
    }
    if (view === "account") {
      const inp = "background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:12px;color:var(--text)";
      const lbl = "display:flex;flex-direction:column;gap:6px;font-weight:700;margin-bottom:12px";
      body.innerHTML = subHead("\u0627\u0644\u062D\u0633\u0627\u0628") + `
      <div style="padding:16px">
      <p style="color:var(--muted)">\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645: <b dir="ltr">@${esc(me.username)}</b></p>
      <h3 style="margin:18px 0 6px">\u{1F4E7} \u0631\u0628\u0637 \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A</h3>
      <div id="acc-email-state"><p style="color:var(--muted)">\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0642\u0642\u2026</p></div>
      <hr style="border-color:var(--border);margin:24px 0">
      <h3 style="margin:0 0 6px">\u{1F510} \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u0641\u064A\u0633\u0628\u0648\u0643 \u0648X</h3>
      <p id="acc-social-state" style="color:var(--muted);line-height:1.9">\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0642\u0642\u2026</p>
      <hr style="border-color:var(--border);margin:24px 0">
      <label style="${lbl}">\u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u062C\u062F\u064A\u062F\u0629
        <input type="password" id="acc-pass" dir="ltr" minlength="6" style="${inp}"></label>
      <button class="btn primary" id="acc-pass-save" style="width:100%">\u062A\u063A\u064A\u064A\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631</button>
      <hr style="border-color:var(--border);margin:24px 0">
      <button class="btn danger" id="acc-delete" style="width:100%">\u062D\u0630\u0641 \u0627\u0644\u062D\u0633\u0627\u0628</button>
      <p style="color:var(--muted);line-height:1.8">\u0627\u0644\u062D\u0630\u0641 \u064A\u0632\u064A\u0644 \u0645\u0644\u0641\u0643 \u0627\u0644\u0634\u062E\u0635\u064A \u0645\u0646 \u0647\u062F\u0631\u0647 \u0648\u064A\u0633\u062C\u0651\u0644 \u062E\u0631\u0648\u062C\u0643. \u0644\u0627 \u064A\u0645\u0643\u0646 \u0627\u0644\u062A\u0631\u0627\u062C\u0639 \u0639\u0646\u0647 \u0645\u0646 \u0627\u0644\u062A\u0637\u0628\u064A\u0642.</p></div>`;
      bindBack();
      loadAuthProviders().then((ext) => {
        const el = $("#acc-social-state");
        if (el) el.textContent = ext.facebook || ext.twitter ? "\u0645\u0641\u0639\u0651\u0644: " + [ext.facebook && "\u0641\u064A\u0633\u0628\u0648\u0643", ext.twitter && "X"].filter(Boolean).join(" \u0648") + " \u2014 \u062A\u0633\u062A\u0637\u064A\u0639 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u0647 \u0645\u0646 \u0634\u0627\u0634\u0629 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644." : "\u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u062A\u0641\u0639\u064A\u0644 \u0635\u0627\u062D\u0628 \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0641\u064A Supabase \u2014 \u0639\u0646\u062F \u062A\u0641\u0639\u064A\u0644\u0647 \u0633\u064A\u0639\u0645\u0644 \u0632\u0631 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u0641\u064A\u0633\u0628\u0648\u0643 \u0648X \u0641\u064A \u0634\u0627\u0634\u0629 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0628\u0627\u0634\u0631\u0629. \u062D\u0645\u0627\u064A\u0629 \u062D\u0633\u0627\u0628\u0643 \u0627\u0644\u062D\u0627\u0644\u064A\u0629: \u0627\u0631\u0628\u0637 \u0628\u0631\u064A\u062F\u0643 \u0623\u0639\u0644\u0627\u0647.";
      });
      (async () => {
        const state = await syncAccountEmail();
        const box = $("#acc-email-state");
        if (!box) return;
        const linked = state == null ? void 0 : state.linked, pending = state == null ? void 0 : state.pending;
        box.innerHTML = `
        ${linked ? `<p style="line-height:1.9">\u0628\u0631\u064A\u062F\u0643 \u0627\u0644\u0645\u0631\u062A\u0628\u0637: <b dir="ltr">${esc(linked)}</b> \u2705<br>
             <span style="color:var(--muted)">\u062A\u0633\u062A\u0637\u064A\u0639 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u0647\u060C \u0648\u062A\u0635\u0644\u0647 \u0623\u0643\u0648\u0627\u062F \u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0639\u0646\u062F \u0646\u0633\u064A\u0627\u0646\u0647\u0627.</span></p>` : `<p style="color:var(--muted);line-height:1.9">\u0627\u0631\u0628\u0637 \u0628\u0631\u064A\u062F\u0643 \u0627\u0644\u062D\u0642\u064A\u0642\u064A (\u0645\u062B\u0644 Gmail) \u0644\u062A\u0633\u062A\u0637\u064A\u0639 \u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0628\u0643\u0648\u062F \u062A\u062D\u0642\u0642 \u064A\u0635\u0644\u0643 \u0625\u0644\u064A\u0647 \u0645\u062B\u0644 \u0625\u0646\u0633\u062A\u063A\u0631\u0627\u0645\u060C \u0648\u0644\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u0647 \u0623\u064A\u0636\u0627\u064B. \u0628\u0631\u064A\u062F\u0643 \u0644\u0627 \u064A\u0638\u0647\u0631 \u0644\u0623\u064A \u0645\u0633\u062A\u062E\u062F\u0645 \u0622\u062E\u0631.</p>`}
        ${pending ? `
          <p style="line-height:1.9">\u0623\u0631\u0633\u0644\u0646\u0627 \u0643\u0648\u062F \u062A\u0623\u0643\u064A\u062F \u0625\u0644\u0649 <b dir="ltr">${esc(pending)}</b>. \u0623\u062F\u062E\u0644\u0647 \u0647\u0646\u0627 \u0644\u0625\u062A\u0645\u0627\u0645 \u0627\u0644\u0631\u0628\u0637 (\u0623\u0648 \u0627\u0641\u062A\u062D \u0627\u0644\u0631\u0627\u0628\u0637 \u0641\u064A \u0627\u0644\u0631\u0633\u0627\u0644\u0629):</p>
          <label style="${lbl}">\u0643\u0648\u062F \u0627\u0644\u062A\u0623\u0643\u064A\u062F (\u0666 \u0623\u0631\u0642\u0627\u0645)
            <input id="acc-email-code" dir="ltr" inputmode="numeric" autocomplete="one-time-code"
                   pattern="[0-9]{6,8}" maxlength="8" placeholder="123456"
                   style="${inp};text-align:center;font-size:1.3rem;letter-spacing:8px"></label>
          <button class="btn primary" id="acc-email-verify" style="width:100%;margin-bottom:12px">\u062A\u0623\u0643\u064A\u062F \u0627\u0644\u0643\u0648\u062F \u0648\u0631\u0628\u0637 \u0627\u0644\u0628\u0631\u064A\u062F</button>` : ""}
        <label style="${lbl}">${linked ? "\u062A\u063A\u064A\u064A\u0631 \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0645\u0631\u062A\u0628\u0637" : pending ? "\u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u0625\u0644\u0649 \u0628\u0631\u064A\u062F \u0622\u062E\u0631" : "\u0628\u0631\u064A\u062F\u0643 \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A"}
          <input type="email" id="acc-email" dir="ltr" autocomplete="email"
                 placeholder="you@gmail.com" style="${inp}"></label>
        <button class="btn ${linked || pending ? "" : "primary"}" id="acc-email-send" style="width:100%">
          ${pending ? "\u0625\u0631\u0633\u0627\u0644 \u0643\u0648\u062F \u062C\u062F\u064A\u062F" : "\u0625\u0631\u0633\u0627\u0644 \u0643\u0648\u062F \u0627\u0644\u062A\u0623\u0643\u064A\u062F \u0625\u0644\u0649 \u0627\u0644\u0628\u0631\u064A\u062F"}</button>`;
        $("#acc-email-send").onclick = async () => {
          const email = $("#acc-email").value.trim().toLowerCase();
          if (!looksLikeEmail(email)) return toast("\u0627\u0643\u062A\u0628 \u0628\u0631\u064A\u062F\u0627\u064B \u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A\u0627\u064B \u0635\u062D\u064A\u062D\u0627\u064B \u0645\u062B\u0644 you@gmail.com");
          if (/@hadrah\.app$/i.test(email)) return toast("\u0647\u0630\u0627 \u0628\u0631\u064A\u062F \u0647\u062F\u0631\u0647 \u0627\u0644\u062F\u0627\u062E\u0644\u064A \u2014 \u0627\u0643\u062A\u0628 \u0628\u0631\u064A\u062F\u0643 \u0627\u0644\u062D\u0642\u064A\u0642\u064A");
          $("#acc-email-send").disabled = true;
          const { error } = await sb.auth.updateUser(
            { email },
            { emailRedirectTo: authRedirectTo() }
          );
          $("#acc-email-send").disabled = false;
          if (error) return toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u0625\u0631\u0633\u0627\u0644: " + friendlyErr(error));
          toast("\u0623\u0631\u0633\u0644\u0646\u0627 \u0643\u0648\u062F \u0627\u0644\u062A\u0623\u0643\u064A\u062F \u0625\u0644\u0649 \u0628\u0631\u064A\u062F\u0643 \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u063A\u064A\u0631 \u0627\u0644\u0645\u0631\u063A\u0648\u0628\u0629 \u0623\u064A\u0636\u0627\u064B");
          renderSettings();
        };
        const verifyBtn = $("#acc-email-verify");
        if (verifyBtn) verifyBtn.onclick = async () => {
          const code = $("#acc-email-code").value.trim();
          if (!/^\d{6,8}$/.test(code)) return toast("\u0623\u062F\u062E\u0644 \u0643\u0648\u062F \u0627\u0644\u062A\u0623\u0643\u064A\u062F \u0627\u0644\u0645\u0643\u0648\u0651\u0646 \u0645\u0646 \u0666 \u0623\u0631\u0642\u0627\u0645");
          verifyBtn.disabled = true;
          const { error } = await sb.auth.verifyOtp({
            email: pending,
            token: code,
            type: "email_change"
          });
          verifyBtn.disabled = false;
          if (error) return toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u062A\u0623\u0643\u064A\u062F: " + friendlyErr(error));
          await syncAccountEmail();
          toast("\u0631\u064F\u0628\u0637 \u0628\u0631\u064A\u062F\u0643 \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0628\u062D\u0633\u0627\u0628\u0643 \u2705");
          renderSettings();
        };
      })();
      $("#acc-pass-save").onclick = async () => {
        const pw = $("#acc-pass").value;
        if (pw.length < 6) return toast("\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0666 \u0623\u062D\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644");
        const { error } = await sb.auth.updateUser({ password: pw });
        toast(error ? "\u062A\u0639\u0630\u0631: " + friendlyErr(error) : "\u063A\u064F\u064A\u0651\u0631\u062A \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631");
        if (!error) $("#acc-pass").value = "";
      };
      $("#acc-delete").onclick = async () => {
        if (!confirm("\u062D\u0630\u0641 \u062D\u0633\u0627\u0628\u0643 \u0646\u0647\u0627\u0626\u064A\u0627\u064B \u0645\u0646 \u0647\u062F\u0631\u0647\u061F")) return;
        if (!confirm("\u0645\u062A\u0623\u0643\u062F \u062A\u0645\u0627\u0645\u0627\u064B\u061F \u0633\u064A\u064F\u062D\u0630\u0641 \u0645\u0644\u0641\u0643 \u0627\u0644\u0634\u062E\u0635\u064A.")) return;
        const { error } = await sb.from("profiles").delete().eq("id", me.id);
        if (error) return toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u062D\u0630\u0641: " + error.message);
        try {
          localStorage.removeItem("hadrah-me-cache");
        } catch (e) {
        }
        clearNativeSession();
        await sb.auth.signOut();
        location.reload();
      };
      return;
    }
    if (view === "privacy") {
      const priv = me.privacy || {};
      const opt = (key, label) => `
      <div class="set-row"><span class="row-main"><b>${label}</b></span>
      <select data-priv="${key}" style="background:var(--surface2);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:9px">
        <option value="everyone" ${priv[key] === "everyone" || !priv[key] ? "selected" : ""}>\u0627\u0644\u0643\u0644</option>
        <option value="contacts" ${priv[key] === "contacts" ? "selected" : ""}>\u062C\u0647\u0627\u062A \u0627\u062A\u0635\u0627\u0644\u064A</option>
        <option value="nobody" ${priv[key] === "nobody" ? "selected" : ""}>\u0644\u0627 \u0623\u062D\u062F</option>
      </select></div>`;
      body.innerHTML = subHead("\u0627\u0644\u062E\u0635\u0648\u0635\u064A\u0629") + `<button class="set-row" id="priv-account"><span class="ic">\u{1F512}</span>
        <span class="row-main"><b>\u062D\u0633\u0627\u0628 \u062E\u0627\u0635</b>
        <small>${priv.account === "private" ? "\u0645\u0641\u0639\u0651\u0644 \u2014 \u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629 \u0628\u0637\u0644\u0628 \u062A\u0642\u0628\u0644\u0647 \u0623\u0646\u062A\u060C \u0648\u0631\u064A\u0644\u0627\u062A\u0643 \u0648\u0642\u0648\u0627\u0626\u0645\u0643 \u0644\u0644\u0645\u062A\u0627\u0628\u0650\u0639\u064A\u0646 \u0627\u0644\u0645\u0642\u0628\u0648\u0644\u064A\u0646 \u0641\u0642\u0637" : "\u0623\u0637\u0641\u0626\u0647 \u0627\u0644\u0622\u0646: \u0623\u064A \u0645\u0633\u062A\u062E\u062F\u0645 \u064A\u062A\u0627\u0628\u0639\u0643 \u0645\u0628\u0627\u0634\u0631\u0629 \u0648\u064A\u0631\u0649 \u0631\u064A\u0644\u0627\u062A\u0643"}</small></span>
        ${switchHtml(priv.account === "private")}</button>
       <div id="priv-requests"></div>` + opt("last_seen", "\u0622\u062E\u0631 \u0638\u0647\u0648\u0631 \u0648\u0645\u062A\u0635\u0644 \u0627\u0644\u0622\u0646") + opt("photo", "\u0645\u0646 \u064A\u0631\u0649 \u0635\u0648\u0631\u062A\u064A \u0627\u0644\u0634\u062E\u0635\u064A\u0629") + opt("about", "\u0627\u0644\u0646\u0628\u0630\u0629") + opt("status", "\u0627\u0644\u062D\u0627\u0644\u0629") + `<div class="strip-title">\u0627\u0644\u0645\u062D\u0638\u0648\u0631\u0648\u0646</div><div id="blocked-list"><div class="empty">\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0645\u064A\u0644\u2026</div></div>
       <p style="color:var(--muted);padding:0 16px;line-height:1.8">\xAB\u062C\u0647\u0627\u062A \u0627\u062A\u0635\u0627\u0644\u064A\xBB \u0641\u064A \u0647\u062F\u0631\u0647 \u062A\u0639\u0646\u064A \u0645\u0646 \u064A\u0634\u0627\u0631\u0643\u0643 \u0645\u062D\u0627\u062F\u062B\u0629 \u062E\u0627\u0635\u0629.</p>`;
      bindBack();
      $("#priv-account").onclick = async () => {
        const next = priv.account === "private" ? "public" : "private";
        if (await saveProfileJson("privacy", { account: next })) {
          toast(next === "private" ? "\u0635\u0627\u0631 \u062D\u0633\u0627\u0628\u0643 \u062E\u0627\u0635\u0627\u064B \u{1F512} \u2014 \u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629 \u0627\u0644\u062C\u062F\u064A\u062F\u0629 \u0628\u0637\u0644\u0628" : "\u0635\u0627\u0631 \u062D\u0633\u0627\u0628\u0643 \u0639\u0627\u0645\u0627\u064B \u2014 \u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629 \u0645\u0628\u0627\u0634\u0631\u0629");
          renderSettings();
        }
      };
      loadFollowRequests($("#priv-requests"));
      body.querySelectorAll("[data-priv]").forEach((sel) => sel.onchange = async () => {
        if (await saveProfileJson("privacy", { [sel.dataset.priv]: sel.value })) toast("\u062D\u064F\u0641\u0638\u062A \u0627\u0644\u062E\u0635\u0648\u0635\u064A\u0629");
      });
      (async () => {
        const { data } = await sb.from("blocks").select("*").eq("blocker_id", me.id);
        await getProfiles((data || []).map((b) => b.blocked_id));
        $("#blocked-list").innerHTML = (data || []).length ? data.map((b) => {
          const p = profilesCache.get(b.blocked_id);
          return `<div class="chat-row">${avatarHtml(p)}<span class="row-main">
          <b>${esc((p == null ? void 0 : p.display_name) || (p == null ? void 0 : p.username) || "")}</b><small dir="ltr">@${esc((p == null ? void 0 : p.username) || "")}</small></span>
          <button class="btn" data-unblock="${b.blocked_id}">\u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u062D\u0638\u0631</button></div>`;
        }).join("") : `<div class="empty">\u0644\u0627 \u0645\u062D\u0638\u0648\u0631\u064A\u0646</div>`;
        document.querySelectorAll("[data-unblock]").forEach((b) => b.onclick = async () => {
          await sb.from("blocks").delete().eq("blocker_id", me.id).eq("blocked_id", b.dataset.unblock);
          toast("\u0623\u064F\u0644\u063A\u064A \u0627\u0644\u062D\u0638\u0631");
          renderSettings();
        });
      })();
      return;
    }
    if (view === "lists") {
      body.innerHTML = subHead("\u0627\u0644\u0642\u0648\u0627\u0626\u0645") + `
      <div class="strip-title">\u0642\u0648\u0627\u0626\u0645 \u0627\u0644\u062F\u0631\u062F\u0634\u0627\u062A</div><div id="set-chat-lists"></div>
      <button class="set-row" id="set-new-list"><span class="ic">\u2795</span><span class="row-main"><b>\u0642\u0627\u0626\u0645\u0629 \u062F\u0631\u062F\u0634\u0627\u062A \u062C\u062F\u064A\u062F\u0629</b></span></button>
      <div class="strip-title">\u0642\u0648\u0627\u0626\u0645 \u0627\u0644\u0628\u062B</div>
      <button class="set-row" id="set-broadcast"><span class="ic">\u{1F4E3}</span><span class="row-main"><b>\u0625\u062F\u0627\u0631\u0629 \u0642\u0648\u0627\u0626\u0645 \u0627\u0644\u0628\u062B \u0648\u0625\u0631\u0633\u0627\u0644 \u0631\u0633\u0627\u0644\u0629</b></span></button>`;
      bindBack();
      loadChatLists().then(() => {
        const el = $("#set-chat-lists");
        if (!el) return;
        el.innerHTML = chatLists.length ? chatLists.map((l) => {
          var _a5;
          return `
        <div class="chat-row"><span class="row-main"><b>\u{1F4CB} ${esc(l.name)}</b>
        <small>${((_a5 = listItems.get(l.id)) == null ? void 0 : _a5.size) || 0} \u0645\u062D\u0627\u062F\u062B\u0629</small></span>
        <button class="btn danger" data-del-list="${l.id}">\u062D\u0630\u0641</button></div>`;
        }).join("") : `<div class="empty">\u0644\u0627 \u0642\u0648\u0627\u0626\u0645 \u0628\u0639\u062F</div>`;
        el.querySelectorAll("[data-del-list]").forEach((b) => b.onclick = async () => {
          if (!confirm("\u062D\u0630\u0641 \u0647\u0630\u0647 \u0627\u0644\u0642\u0627\u0626\u0645\u0629\u061F")) return;
          await sb.from("chat_lists").delete().eq("id", b.dataset.delList);
          await loadChatLists();
          renderSettings();
        });
      });
      $("#set-new-list").onclick = () => createListModal();
      $("#set-broadcast").onclick = broadcastModal;
      return;
    }
    if (view === "chats") {
      const st = me.settings || {};
      const themePref = st.theme || (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
      const enterSend = (_a4 = st.enter_to_send) != null ? _a4 : localStorage.getItem("hadrah-enter-send") !== "0";
      const wall = localStorage.getItem("hadrah-wallpaper") || "";
      body.innerHTML = subHead("\u0627\u0644\u062F\u0631\u062F\u0634\u0627\u062A") + `
      <div class="set-row"><span class="ic">\u{1F3A8}</span><span class="row-main"><b>\u0627\u0644\u0633\u0645\u0629</b></span>
        <select id="set-theme-sel" style="background:var(--surface2);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:9px">
          <option value="dark" ${themePref === "dark" ? "selected" : ""}>\u0644\u064A\u0644\u064A</option>
          <option value="light" ${themePref === "light" ? "selected" : ""}>\u0646\u0647\u0627\u0631\u064A</option>
          <option value="device" ${themePref === "device" ? "selected" : ""}>\u062D\u0633\u0628 \u0627\u0644\u062C\u0647\u0627\u0632</option>
        </select></div>
      <div class="strip-title">\u0644\u0648\u0646 \u0627\u0644\u062A\u0637\u0628\u064A\u0642 (\u0627\u0644\u0633\u0645\u0629)</div>
      <div class="accent-grid">${ACCENT_PRESETS.map(([id, label, hex]) => `
        <button class="accent-sw ${(st.accent || localStorage.getItem("hadrah-accent") || "emerald") === id ? "on" : ""}"
          data-accent="${id}"><i style="background:${hex}"></i>${label}</button>`).join("")}
      </div>
      <div class="accent-custom">
        <input type="color" id="set-accent-custom"
          value="${accentHexOf(st.accent || localStorage.getItem("hadrah-accent") || "emerald")}"
          aria-label="\u0644\u0648\u0646 \u0645\u062E\u0635\u0635">
        <span class="row-main"><b>\u0644\u0648\u0646 \u0645\u062E\u0635\u0635</b>
        <small>\u0627\u062E\u062A\u0631 \u0623\u064A \u0644\u0648\u0646 \u0648\u0633\u064A\u062A\u0644\u0648\u0651\u0646 \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0643\u0627\u0645\u0644\u0627\u064B \u0628\u0647 \u2014 \u0644\u064A\u0644\u064A\u0627\u064B \u0648\u0646\u0647\u0627\u0631\u064A\u0627\u064B\u060C \u0648\u064A\u064F\u062D\u0641\u0638 \u0645\u0639 \u062D\u0633\u0627\u0628\u0643</small></span>
      </div>
      <div class="accent-preview">
        <div class="pv-out">\u0647\u0643\u0630\u0627 \u0633\u062A\u0628\u062F\u0648 \u0631\u0633\u0627\u0626\u0644\u0643 \u{1F4AC}</div>
        <div class="pv-row"><button class="btn primary">\u0632\u0631 \u0631\u0626\u064A\u0633\u064A</button>
        <span class="unread">\u0663</span><span style="color:var(--accent);font-weight:800">\u0631\u0627\u0628\u0637 \u0645\u0645\u064A\u0632</span></div>
      </div>
      <div class="strip-title">\u062E\u0644\u0641\u064A\u0629 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0627\u062A</div>
      <div class="swatches">${["", "#123524", "#1c2a4a", "#3a2340", "#402a18", "#e8f3ec", "#fdf3d7"].map((c) => `<button data-wall="${c}" style="background:${c || "var(--surface2)"};${wall === c ? "border-color:var(--emerald)" : ""}"></button>`).join("")}</div>
      <button class="set-row" id="set-enter"><span class="ic">\u23CE</span>
        <span class="row-main"><b>\u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u0628\u0632\u0631 Enter</b></span>${switchHtml(enterSend)}</button>
      <div class="set-row"><span class="ic">\u{1F520}</span><span class="row-main"><b>\u062D\u062C\u0645 \u0627\u0644\u062E\u0637</b></span>
        <select id="set-font" style="background:var(--surface2);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:9px">
          ${[14, 16, 18, 20].map((n) => `<option value="${n}" ${String(st.font_size || 16) === String(n) ? "selected" : ""}>${n}</option>`).join("")}
        </select></div>`;
      bindBack();
      $("#set-theme-sel").onchange = async (e) => {
        const v = e.target.value;
        await saveProfileJson("settings", { theme: v });
        if (v === "device") localStorage.setItem("hadrah-theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
        else localStorage.setItem("hadrah-theme", v);
        applyTheme();
        renderSettings();
      };
      body.querySelectorAll("[data-accent]").forEach((b) => b.onclick = async () => {
        await setAccent(b.dataset.accent);
        toast("\u0637\u064F\u0628\u0651\u0642\u062A \u0627\u0644\u0633\u0645\u0629 \u0639\u0644\u0649 \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0643\u0627\u0645\u0644\u0627\u064B \u{1F3A8}");
        renderSettings();
      });
      const accCustom = $("#set-accent-custom");
      if (accCustom) {
        accCustom.addEventListener("input", () => applyAccent(accCustom.value));
        accCustom.addEventListener("change", async () => {
          await setAccent(accCustom.value.toLowerCase());
          toast("\u062D\u064F\u0641\u0638 \u0644\u0648\u0646\u0643 \u0627\u0644\u0645\u062E\u0635\u0635 \u{1F3A8}");
          renderSettings();
        });
      }
      body.querySelectorAll("[data-wall]").forEach((b) => b.onclick = () => {
        localStorage.setItem("hadrah-wallpaper", b.dataset.wall);
        $("#messages").style.background = b.dataset.wall;
        toast("\u0637\u064F\u0628\u0651\u0642\u062A \u0627\u0644\u062E\u0644\u0641\u064A\u0629");
        renderSettings();
      });
      $("#set-enter").onclick = async () => {
        const next = !enterSend;
        localStorage.setItem("hadrah-enter-send", next ? "1" : "0");
        await saveProfileJson("settings", { enter_to_send: next });
        renderSettings();
      };
      $("#set-font").onchange = async (e) => {
        localStorage.setItem("hadrah-font", e.target.value);
        await saveProfileJson("settings", { font_size: +e.target.value });
        applyUserSettings();
      };
      return;
    }
    if (view === "notif") {
      const on = (_c = (_b = me.settings) == null ? void 0 : _b.notifications) != null ? _c : localStorage.getItem("hadrah-notif") === "1";
      const inApp = !!window.HadrahPush;
      const firebaseReady = inApp && window.HadrahPush.firebaseReady();
      const appPerm = inApp ? window.HadrahPush.permissionState() : null;
      const perm = "Notification" in window ? Notification.permission : "\u063A\u064A\u0631 \u0645\u062F\u0639\u0648\u0645\u0629";
      const stateLine = inApp ? !firebaseReady ? "\u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0631\u0628\u0637 Firebase \u2014 \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A \u062E\u0627\u0631\u062C \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0644\u0627 \u062A\u0639\u0645\u0644 \u0628\u0639\u062F" : appPerm === "granted" ? "\u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A \u0645\u0641\u0639\u0651\u0644\u0629 \u2014 \u062A\u0635\u0644\u0643 \u0648\u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0645\u063A\u0644\u0642 \u0623\u0648 \u0641\u064A \u0627\u0644\u062E\u0644\u0641\u064A\u0629" : "\u0625\u0630\u0646 \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A \u063A\u064A\u0631 \u0645\u0645\u0646\u0648\u062D \u2014 \u0644\u0646 \u062A\u0635\u0644\u0643 \u0625\u0634\u0639\u0627\u0631\u0627\u062A \u062E\u0627\u0631\u062C \u0627\u0644\u062A\u0637\u0628\u064A\u0642" : `\u062A\u0638\u0647\u0631 \u0639\u0646\u062F \u0625\u062E\u0641\u0627\u0621 \u0627\u0644\u062A\u0628\u0648\u064A\u0628 \xB7 \u0625\u0630\u0646 \u0627\u0644\u0645\u062A\u0635\u0641\u062D: ${perm}`;
      const fullScreenOk = !inApp || !window.HadrahPush.fullScreenCallAllowed || window.HadrahPush.fullScreenCallAllowed();
      body.innerHTML = subHead("\u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A") + `
      <button class="set-row" id="set-notif-toggle"><span class="ic">\u{1F514}</span>
        <span class="row-main"><b>\u0625\u0634\u0639\u0627\u0631\u0627\u062A \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u062C\u062F\u064A\u062F\u0629</b><small>${esc(stateLine)}</small></span>
        ${switchHtml(on)}</button>
      <div style="padding:16px;display:grid;gap:10px">
        ${inApp ? `<button class="btn primary" id="set-notif-perm" style="width:100%">${appPerm === "granted" ? "\u0641\u062A\u062D \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0625\u0634\u0639\u0627\u0631\u0627\u062A \u0627\u0644\u0646\u0638\u0627\u0645" : "\u0637\u0644\u0628 \u0625\u0630\u0646 \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A"}</button>` : `<button class="btn primary" id="set-notif-perm" style="width:100%">\u0637\u0644\u0628 \u0625\u0630\u0646 \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A \u0645\u0646 \u0627\u0644\u0645\u062A\u0635\u0641\u062D</button>`}
        ${inApp && !fullScreenOk ? `<button class="btn" id="set-fullscreen-call" style="width:100%">\u0627\u0644\u0633\u0645\u0627\u062D \u0628\u0634\u0627\u0634\u0629 \u0631\u0646\u064A\u0646 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u0643\u0627\u0645\u0644\u0629 \u0641\u0648\u0642 \u0627\u0644\u0642\u0641\u0644</button>
             <small style="color:var(--muted)">\u0623\u0646\u062F\u0631\u0648\u064A\u062F \u064A\u0642\u064A\u0651\u062F \u0634\u0627\u0634\u0629 \u0627\u0644\u0631\u0646\u064A\u0646 \u0627\u0644\u0643\u0627\u0645\u0644\u0629\u061B \u0628\u062F\u0648\u0646 \u0627\u0644\u0633\u0645\u0627\u062D \u064A\u0638\u0647\u0631 \u0625\u0634\u0639\u0627\u0631 \u0639\u0627\u0644\u064D \u0628\u0623\u0632\u0631\u0627\u0631 \u0642\u0628\u0648\u0644 \u0648\u0631\u0641\u0636 \u0641\u0642\u0637.</small>` : ""}
      </div>
      ${dndSettingsHtml()}`;
      bindBack();
      const fsBtn = $("#set-fullscreen-call");
      if (fsBtn) fsBtn.onclick = () => window.HadrahPush.openFullScreenCallSettings();
      $("#set-notif-perm").onclick = async () => {
        if (inApp) {
          if (appPerm === "granted") window.HadrahPush.openSettings();
          else {
            window.HadrahPush.requestPermission();
            toast("\u0627\u0633\u0645\u062D \u0628\u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A \u0645\u0646 \u0627\u0644\u0646\u0627\u0641\u0630\u0629");
          }
          setTimeout(renderSettings, 1200);
          return;
        }
        if (!("Notification" in window)) return toast("\u0627\u0644\u0645\u062A\u0635\u0641\u062D \u0644\u0627 \u064A\u062F\u0639\u0645 \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A");
        const r = await Notification.requestPermission();
        toast(r === "granted" ? "\u0633\u064F\u0645\u062D \u0628\u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A" : "\u0644\u0645 \u064A\u064F\u0633\u0645\u062D \u0628\u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A");
        renderSettings();
      };
      wireDndSettings(body);
      $("#set-notif-toggle").onclick = async () => {
        const next = !on;
        if (next && "Notification" in window && Notification.permission === "default")
          await Notification.requestPermission();
        localStorage.setItem("hadrah-notif", next ? "1" : "0");
        await saveProfileJson("settings", { notifications: next });
        renderSettings();
      };
      return;
    }
    if (view === "storage") {
      body.innerHTML = subHead("\u0627\u0644\u062A\u062E\u0632\u064A\u0646 \u0648\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A") + `
      <button class="set-row" id="set-lowdata"><span class="ic">\u{1F4F6}</span>
        <span class="row-main"><b>\u062A\u0648\u0641\u064A\u0631 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A</b><small>\u0636\u063A\u0637 \u0627\u0644\u0635\u0648\u0631 \u0648\u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0642\u0628\u0644 \u0627\u0644\u0631\u0641\u0639 \xB7 \u0627\u0644\u0648\u0633\u0627\u0626\u0637 \u0648\u0627\u0644\u062D\u0627\u0644\u0627\u062A \u0648\u0627\u0644\u0631\u064A\u0644\u0627\u062A \u0648\u0627\u0644\u0635\u0648\u0631 \u0627\u0644\u0634\u062E\u0635\u064A\u0629 \u0644\u0627 \u062A\u064F\u0646\u0632\u064E\u0651\u0644 \u0625\u0644\u0627 \u0628\u0636\u063A\u0637\u0643 \xB7 \u0644\u0627 \u062A\u0634\u063A\u064A\u0644 \u062A\u0644\u0642\u0627\u0626\u064A \xB7 \u0633\u0642\u0641 \u0645\u0643\u0627\u0644\u0645\u0627\u062A \u0623\u062E\u0641\u0636 (\u0641\u064A\u062F\u064A\u0648 320p) \xB7 \u0644\u0627 \u062D\u0641\u0638 \u062A\u0644\u0642\u0627\u0626\u064A \u0641\u064A \u0627\u0644\u0645\u0639\u0631\u0636</small></span>${switchHtml(lowData)}</button>
      <button class="set-row" id="set-gallery-save">
        <span class="ic">\u{1F5BC}\uFE0F</span>
        <span class="row-main"><b>\u062D\u0641\u0638 \u0627\u0644\u0648\u0633\u0627\u0626\u0637 \u0641\u064A \u0645\u062C\u0644\u062F\u0627\u062A \u0647\u062F\u0631\u0647</b><small>\u0645\u062B\u0644 \u0648\u0627\u062A\u0633\u0627\u0628: Android/media/app.hadrah/Hadrah \u062B\u0645 Images \u0648Video \u0648Audio \u0648Documents \u0648Stickers \u0648Statuses \u2014 \u062A\u064F\u0646\u0634\u0623 \u0639\u0646\u062F \u0623\u0648\u0644 \u062F\u062E\u0648\u0644\u060C \u0648\u0627\u0644\u0645\u0644\u0641\u0627\u062A \u0627\u0644\u0645\u0633\u062A\u0644\u0645\u0629 \u0642\u0631\u064A\u0628\u0627\u064B \u0641\u064A Download/Hadrah. \u0627\u0644\u0635\u0648\u0631 \u0648\u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u062A\u0638\u0647\u0631 \u0641\u064A \u0627\u0644\u0627\u0633\u062A\u0648\u062F\u064A\u0648 \u0623\u064A\u0636\u0627\u064B. \u062A\u064F\u0645\u0633\u062D \u0645\u062C\u0644\u062F\u0627\u062A Android/media \u0639\u0646\u062F \u062D\u0630\u0641 \u0627\u0644\u062A\u0637\u0628\u064A\u0642</small></span>${switchHtml(gallerySaveOn())}</button>
      <div style="padding:16px;line-height:2;color:var(--muted)">
        <b style="color:var(--text)">\u{1F4BE} \u0627\u0644\u062A\u062E\u0632\u064A\u0646 \u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0643 \u0623\u0648\u0644\u0627\u064B</b><br>
        \u0645\u062D\u0627\u062F\u062B\u0627\u062A\u0643 \u0648\u0631\u0633\u0627\u0626\u0644\u0643 \u0645\u062D\u0641\u0648\u0638\u0629 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632 (IndexedDB) \u0648\u062A\u064F\u0642\u0631\u0623 \u062F\u0648\u0646 \u0627\u062A\u0635\u0627\u0644\u060C
        \u0648\u0627\u0644\u062E\u0627\u062F\u0645 \u064A\u0632\u0627\u0645\u0646\u0647\u0627 \u0628\u064A\u0646 \u0623\u062C\u0647\u0632\u062A\u0643 \u0648\u064A\u0631\u062D\u0651\u0644 \u0627\u0644\u062C\u062F\u064A\u062F \u0645\u0646\u0647\u0627. \u0628\u0635\u062F\u0642: \u0627\u0644\u062E\u0627\u062F\u0645 \u064A\u062D\u062A\u0641\u0638
        \u062D\u0627\u0644\u064A\u0627\u064B \u0628\u0646\u0633\u062E\u0629 \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0644\u0644\u0645\u0632\u0627\u0645\u0646\u0629 \u0648\u0627\u0644\u0646\u0633\u062E \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A \u2014 \u0627\u0644\u0646\u0635\u0648\u0635 \u0627\u0644\u0645\u0634\u0641\u0651\u0631\u0629 \u0637\u0631\u0641\u0627\u064B
        \u0644\u0637\u0631\u0641 \u062A\u0628\u0642\u0649 \u0645\u0634\u0641\u0651\u0631\u0629 \u0639\u0646\u062F\u0647 \u0648\u0644\u0627 \u064A\u0642\u0631\u0623\u0647\u0627\u060C \u0648\u0627\u0644\u0648\u0633\u0627\u0626\u0637 \u0631\u0648\u0627\u0628\u0637\u0647\u0627 \u063A\u064A\u0631 \u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u062A\u062E\u0645\u064A\u0646
        \u0644\u0643\u0646\u0647\u0627 \u063A\u064A\u0631 \u0645\u0634\u0641\u0651\u0631\u0629. \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0630\u0627\u062A\u064A\u0629 \u0627\u0644\u0627\u062E\u062A\u0641\u0627\u0621 \u0644\u0627 \u062A\u064F\u062D\u0641\u0638 \u0641\u064A \u0646\u0633\u062E\u0629 \u062C\u0647\u0627\u0632\u0643 \u0623\u0628\u062F\u0627\u064B\u060C
        \u0648\u062A\u062E\u062A\u0641\u064A \u0645\u0646 \u0627\u0644\u062E\u0627\u062F\u0645 \u0639\u0646\u062F \u0627\u0646\u062A\u0647\u0627\u0621 \u0645\u0624\u0642\u0651\u062A\u0647\u0627. \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u063A\u064A\u0631 \u0627\u0644\u0645\u0633\u0644\u0651\u0645\u0629 \u0628\u0639\u062F \u062A\u0628\u0642\u0649
        \u0641\u064A \u0637\u0627\u0628\u0648\u0631 \u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0643 \u062D\u062A\u0649 \u064A\u0639\u0648\u062F \u0627\u0644\u0627\u062A\u0635\u0627\u0644.
      </div>
      <div id="storage-info" style="padding:0 16px;line-height:2;color:var(--muted)">\u062C\u0627\u0631\u064D \u062D\u0633\u0627\u0628 \u0627\u0644\u0627\u0633\u062A\u062E\u062F\u0627\u0645\u2026</div>
      <div style="padding:12px 16px">
        <button class="btn danger" id="set-clear-cache" style="width:100%">\u{1F9F9} \u0645\u0633\u062D \u0646\u0633\u062E\u0629 \u0627\u0644\u062C\u0647\u0627\u0632 \u0627\u0644\u0645\u062D\u0644\u064A\u0629</button>
        <small style="color:var(--muted);line-height:1.8;display:block;margin-top:8px">
        \u064A\u0645\u0633\u062D \u0643\u0627\u0634 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0627\u062A \u0648\u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0645\u0646 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632 \u0641\u0642\u0637 \u2014 \u062D\u0633\u0627\u0628\u0643 \u0648\u0631\u0633\u0627\u0626\u0644\u0643 \u0639\u0644\u0649 \u0627\u0644\u062E\u0627\u062F\u0645
        \u0648\u0645\u062C\u0644\u062F\u0627\u062A \u0627\u0644\u0648\u0633\u0627\u0626\u0637 \u0644\u0627 \u062A\u064F\u0645\u0633\u060C \u0648\u0633\u062A\u064F\u0639\u0627\u062F \u0627\u0644\u0645\u0632\u0627\u0645\u0646\u0629 \u0639\u0646\u062F \u0641\u062A\u062D \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0645\u062A\u0635\u0644\u0627\u064B.</small>
      </div>`;
      bindBack();
      $("#set-gallery-save").onclick = () => {
        localStorage.setItem("hadrah-save-gallery", gallerySaveOn() ? "0" : "1");
        renderSettings();
      };
      $("#set-lowdata").onclick = () => setLowData(!lowData);
      $("#set-clear-cache").onclick = async () => {
        if (!confirm("\u0645\u0633\u062D \u0646\u0633\u062E\u0629 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0627\u062A \u0648\u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0645\u0646 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632 \u0641\u0642\u0637\u061F")) return;
        await clearLocalCache();
        toast("\u0645\u064F\u0633\u062D\u062A \u0646\u0633\u062E\u0629 \u0627\u0644\u062C\u0647\u0627\u0632 \u2014 \u0633\u062A\u064F\u0632\u0627\u0645\u0646 \u0645\u0646 \u062C\u062F\u064A\u062F \u0639\u0646\u062F \u0627\u0644\u0627\u062A\u0635\u0627\u0644");
        renderSettings();
      };
      (async () => {
        var _a5;
        let est = "\u063A\u064A\u0631 \u0645\u062A\u0627\u062D \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0645\u062A\u0635\u0641\u062D";
        try {
          if ((_a5 = navigator.storage) == null ? void 0 : _a5.estimate) {
            const e = await navigator.storage.estimate();
            est = `\u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0645\u062D\u0644\u064A\u0627\u064B: ${fmtSize(e.usage) || "0 B"} \u0645\u0646 ${fmtSize(e.quota) || "\u061F"}`;
          }
        } catch (e) {
        }
        const [cachedChats, cachedMsgs] = await Promise.all([
          idbCount("chats").catch(() => 0),
          idbCount("messages").catch(() => 0)
        ]);
        const el = $("#storage-info");
        if (el) el.innerHTML = `${esc(est)}<br>\u0645\u062D\u0627\u062F\u062B\u0627\u062A\u0643: ${chats.length} \xB7 \u063A\u064A\u0631 \u0645\u0642\u0631\u0648\u0621\u0629: ${chats.reduce((a, c) => a + c.unread, 0)}<br>
        \u0646\u0633\u062E\u0629 \u0627\u0644\u062C\u0647\u0627\u0632: ${cachedChats ? "\u0642\u0627\u0626\u0645\u0629 \u0645\u062D\u0627\u062F\u062B\u0627\u062A \u0645\u062D\u0641\u0648\u0638\u0629" : "\u0644\u0627 \u0642\u0627\u0626\u0645\u0629 \u0628\u0639\u062F"} \xB7 ${cachedMsgs} \u0645\u062D\u0627\u062F\u062B\u0629 \u0628\u0631\u0633\u0627\u0626\u0644\u0647\u0627 \u0645\u062D\u0641\u0648\u0638\u0629 \u0644\u0644\u0642\u0631\u0627\u0621\u0629 \u062F\u0648\u0646 \u0627\u062A\u0635\u0627\u0644`;
      })();
      return;
    }
    if (view === "backup") {
      const inp = "background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:12px;color:var(--text);width:100%";
      const lbl = "display:flex;flex-direction:column;gap:6px;font-weight:700;margin-bottom:12px";
      const cloudOn = localStorage.getItem("hadrah-cloud-backup") === "1";
      const cloudAt = localStorage.getItem("hadrah-cloud-backup-at");
      body.innerHTML = subHead("\u0627\u0644\u0646\u0633\u062E \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A \u0627\u0644\u0645\u0634\u0641\u0651\u0631") + `
      <div style="padding:16px;line-height:1.9">
      <p style="color:var(--muted)">\u0627\u0644\u0646\u0633\u062E\u0629 \u062A\u0634\u0645\u0644 \u0645\u062D\u0627\u062F\u062B\u0627\u062A\u0643 \u0648\u0631\u0633\u0627\u0626\u0644\u0643 (\u0627\u0644\u0646\u0635 \u0627\u0644\u0645\u0641\u0643\u0648\u0643 \u0639\u0644\u0649 \u0647\u0630\u0627
      \u0627\u0644\u062C\u0647\u0627\u0632) \u0648\u0625\u0639\u062F\u0627\u062F\u0627\u062A\u0643 \u0648\u0645\u0641\u062A\u0627\u062D \u0627\u0644\u062A\u0634\u0641\u064A\u0631 \u0627\u0644\u0637\u0631\u0641\u064A \u0627\u0644\u062E\u0627\u0635 \u2014 \u0643\u0644\u0647\u0627 \u062F\u0627\u062E\u0644 \u0645\u0644\u0641 \u0648\u0627\u062D\u062F \u0645\u0634\u0641\u0651\u0631
      \u0628\u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u062A\u062E\u062A\u0627\u0631\u0647\u0627 \u0623\u0646\u062A \u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0643 \u0642\u0628\u0644 \u0623\u064A \u0631\u0641\u0639. \u0627\u0644\u062E\u0627\u062F\u0645 \u0644\u0627 \u064A\u0631\u0649 \u0625\u0644\u0627 \u0627\u0644\u0645\u0644\u0641
      \u0627\u0644\u0645\u0634\u0641\u0651\u0631\u060C \u0648\u0644\u0627 \u0646\u0635 \u0635\u0631\u064A\u062D \u0623\u0628\u062F\u0627\u064B. \u0627\u0644\u0648\u0633\u0627\u0626\u0637 \u062A\u0628\u0642\u0649 \u0631\u0648\u0627\u0628\u0637 \u0644\u0627 \u0645\u0644\u0641\u0627\u062A \u062F\u0627\u062E\u0644 \u0627\u0644\u0646\u0633\u062E\u0629.</p>
      <p class="warn">\u26A0\uFE0F \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0627\u0644\u0646\u0633\u062E\u0629 \u0647\u064A \u0645\u0641\u062A\u0627\u062D\u0647\u0627 \u0627\u0644\u0648\u062D\u064A\u062F. \u0625\u0646 \u0646\u0633\u064A\u062A\u0647\u0627 \u0641\u0644\u0646 \u062A\u064F\u0641\u062A\u062D
      \u0627\u0644\u0646\u0633\u062E\u0629 \u0623\u0628\u062F\u0627\u064B \u2014 \u0644\u0627 \u0646\u0633\u062A\u0637\u064A\u0639 \u0627\u0633\u062A\u0639\u0627\u062F\u062A\u0647\u0627 \u0644\u0643 \u0648\u0644\u0627 \u064A\u0648\u062C\u062F \u0645\u0641\u062A\u0627\u062D \u0628\u062F\u064A\u0644. \u0627\u0643\u062A\u0628\u0647\u0627 \u0648\u0627\u062D\u0641\u0638\u0647\u0627
      \u0641\u064A \u0645\u0643\u0627\u0646 \u0622\u0645\u0646 \u062E\u0627\u0631\u062C \u0647\u0627\u062A\u0641\u0643.</p>
      <div id="bk-account" style="color:var(--muted);margin-bottom:12px">\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u062D\u0633\u0627\u0628\u0643 \u0648\u0628\u0631\u064A\u062F\u0643 \u0627\u0644\u0645\u0631\u062A\u0628\u0637\u2026</div>
      <label style="${lbl}">\u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0627\u0644\u0646\u0633\u062E\u0629 (\u0668 \u0623\u062D\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644)
        <input type="password" id="bk-pass" dir="ltr" autocomplete="new-password" style="${inp}">
        <small id="bk-strength" style="color:var(--muted)">\u0627\u062E\u062A\u0631 \u0643\u0644\u0645\u0629 \u0637\u0648\u064A\u0644\u0629 \u0644\u0627 \u062A\u0633\u062A\u062E\u062F\u0645\u0647\u0627 \u0641\u064A \u0645\u0643\u0627\u0646 \u0622\u062E\u0631</small></label>
      <label style="${lbl}">\u062A\u0623\u0643\u064A\u062F \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631
        <input type="password" id="bk-pass2" dir="ltr" autocomplete="new-password" style="${inp}"></label>
      <button class="btn primary" id="bk-export" style="width:100%;margin-bottom:10px">\u2B07\uFE0F \u062A\u0635\u062F\u064A\u0631 \u0645\u0644\u0641 \u0627\u0644\u0646\u0633\u062E\u0629 \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629</button>
      <button class="btn" id="bk-share" style="width:100%;margin-bottom:18px">\u{1F4E4} \u0645\u0634\u0627\u0631\u0643\u0629 \u0645\u0644\u0641 \u0627\u0644\u0646\u0633\u062E\u0629</button>
      <button class="set-row" id="bk-cloud-toggle" style="padding-inline:0">
        <span class="ic">\u2601\uFE0F</span><span class="row-main"><b>\u0646\u0633\u062E\u0629 \u0633\u062D\u0627\u0628\u064A\u0629 \u0645\u0634\u0641\u0651\u0631\u0629</b>
        <small id="bk-cloud-meta">${cloudAt ? "\u0622\u062E\u0631 \u0646\u0633\u062E\u0629: " + esc(fmtDay(cloudAt)) : "\u0645\u0631\u062A\u0628\u0637\u0629 \u0628\u062D\u0633\u0627\u0628\u0643 \u0648\u0628\u0631\u064A\u062F\u0643 \u2014 \u062A\u064F\u0631\u0641\u0639 \u0645\u0634\u0641\u0651\u0631\u0629 \u0625\u0644\u0649 \u0645\u0633\u0627\u062D\u062A\u0643 \u0627\u0644\u062E\u0627\u0635\u0629 \u0641\u0642\u0637"}</small></span>
        ${switchHtml(cloudOn)}</button>
      <div class="set-row" style="padding-inline:0"><span class="ic">\u23F0</span>
        <span class="row-main"><b>\u0646\u0633\u062E \u062A\u0644\u0642\u0627\u0626\u064A \u062F\u0648\u0631\u064A</b>
        <small>\u0639\u0646\u062F \u0641\u062A\u062D \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0625\u0646 \u062D\u0627\u0646 \u0627\u0644\u0648\u0642\u062A. \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0645\u062D\u0641\u0648\u0638\u0629 \u0645\u0634\u0641\u0651\u0631\u0629 \u0628\u0645\u0641\u062A\u0627\u062D \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632 \u0641\u0642\u0637 \u0648\u0644\u0627 \u062A\u063A\u0627\u062F\u0631\u0647</small></span>
        <select id="bk-auto" style="background:var(--surface2);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:9px">
          <option value="off">\u064A\u062F\u0648\u064A\u0627\u064B \u0641\u0642\u0637</option>
          <option value="daily">\u064A\u0648\u0645\u064A\u0627\u064B</option>
          <option value="weekly">\u0623\u0633\u0628\u0648\u0639\u064A\u0627\u064B</option>
          <option value="monthly">\u0634\u0647\u0631\u064A\u0627\u064B</option>
        </select></div>
      <p style="color:var(--muted)">\u0639\u0644\u0649 \u0647\u0627\u062A\u0641 \u062C\u062F\u064A\u062F: \u0633\u062C\u0651\u0644 \u062F\u062E\u0648\u0644\u0643 \u0628\u062D\u0633\u0627\u0628\u0643\u060C \u062B\u0645 \u0623\u0643\u0651\u062F \u0643\u0648\u062F\u0627\u064B \u064A\u0635\u0644
      \u0628\u0631\u064A\u062F\u0643 \u0627\u0644\u0645\u0631\u062A\u0628\u0637\u060C \u062B\u0645 \u0623\u062F\u062E\u0644 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0627\u0644\u0646\u0633\u062E\u0629 \u2014 \u0641\u062A\u0639\u0648\u062F \u0631\u0633\u0627\u0626\u0644\u0643 \u0648\u0645\u0641\u062A\u0627\u062D\u0643 \u0648\u0625\u0639\u062F\u0627\u062F\u0627\u062A\u0643.</p>
      <div id="bk-restore-code"></div>
      <button class="btn" id="bk-cloud-restore" style="width:100%;margin-bottom:18px">\u2601\uFE0F \u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0645\u0646 \u0627\u0644\u0633\u062D\u0627\u0628\u0629</button>
      <hr style="border-color:var(--border);margin:20px 0">
      <h3 style="margin:0 0 8px">\u0627\u0644\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0645\u0646 \u0645\u0644\u0641</h3>
      <p style="color:var(--muted)">\u062A\u0639\u064A\u062F \u0645\u0641\u062A\u0627\u062D \u0627\u0644\u062A\u0634\u0641\u064A\u0631 (\u0641\u062A\u064F\u0641\u0643 \u0631\u0633\u0627\u0626\u0644\u0643 \u0627\u0644\u0645\u0634\u0641\u0651\u0631\u0629 \u0627\u0644\u0642\u062F\u064A\u0645\u0629)
      \u0648\u0625\u0639\u062F\u0627\u062F\u0627\u062A\u0643\u060C \u0648\u062A\u062D\u0641\u0638 \u0623\u0631\u0634\u064A\u0641 \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632 \u0644\u0644\u0642\u0631\u0627\u0621\u0629 \u0645\u0646 \u0647\u0646\u0627. \u0644\u0627 \u062A\u0639\u064A\u062F \u0625\u0631\u0633\u0627\u0644
      \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0625\u0644\u0649 \u0627\u0644\u062E\u0627\u062F\u0645 \u0628\u0627\u0633\u0645 \u0623\u0635\u062D\u0627\u0628\u0647\u0627.</p>
      <label style="${lbl}">\u0645\u0644\u0641 \u0627\u0644\u0646\u0633\u062E\u0629 (.json)
        <input type="file" id="bk-file" accept=".json,application/json"></label>
      <label style="${lbl}">\u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0627\u0644\u0646\u0633\u062E\u0629
        <input type="password" id="bk-restore-pass" dir="ltr" autocomplete="current-password" style="${inp}"></label>
      <button class="btn primary" id="bk-restore" style="width:100%">\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0627\u0644\u0646\u0633\u062E\u0629</button>
      <div id="bk-archive" style="margin-top:18px"></div>
      </div>`;
      bindBack();
      $("#bk-pass").addEventListener("input", (e) => {
        const el = $("#bk-strength");
        if (!e.target.value) {
          el.textContent = "\u0627\u062E\u062A\u0631 \u0643\u0644\u0645\u0629 \u0637\u0648\u064A\u0644\u0629 \u0644\u0627 \u062A\u0633\u062A\u062E\u062F\u0645\u0647\u0627 \u0641\u064A \u0645\u0643\u0627\u0646 \u0622\u062E\u0631";
          return;
        }
        const [label, hint] = backupStrength(e.target.value);
        el.textContent = "\u0642\u0648\u0629 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631: " + label + " \u2014 " + hint;
      });
      let linkedEmail = null;
      (async () => {
        const state = await syncAccountEmail();
        linkedEmail = (state == null ? void 0 : state.linked) || null;
        const el = $("#bk-account");
        if (el) el.innerHTML = linkedEmail ? `\u062D\u0633\u0627\u0628\u0643 <b dir="ltr">@${esc(me.username)}</b> \u0645\u0631\u062A\u0628\u0637 \u0628\u0628\u0631\u064A\u062F\u0643 <b dir="ltr">${esc(linkedEmail)}</b> \u2705 \u2014 \u0646\u0633\u062E\u062A\u0643 \u0627\u0644\u0633\u062D\u0627\u0628\u064A\u0629 \u0645\u0631\u0628\u0648\u0637\u0629 \u0628\u0647\u0645\u0627 \u0645\u0639\u0627\u064B.` : `\u26A0\uFE0F \u0628\u0631\u064A\u062F\u0643 \u063A\u064A\u0631 \u0645\u0631\u062A\u0628\u0637 \u0628\u0639\u062F. \u0627\u0631\u0628\u0637\u0647 \u0645\u0646 \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u2190 \u0627\u0644\u062D\u0633\u0627\u0628 \u0623\u0648\u0644\u0627\u064B: \u0627\u0644\u0646\u0633\u062E\u0629 \u0627\u0644\u0633\u062D\u0627\u0628\u064A\u0629
           \u0645\u0631\u0628\u0648\u0637\u0629 \u0628\u062D\u0633\u0627\u0628\u0643 \u0648\u0628\u0631\u064A\u062F\u0643\u060C \u0648\u0643\u0648\u062F \u062A\u0623\u0643\u064A\u062F \u0627\u0644\u0628\u0631\u064A\u062F \u062C\u0632\u0621 \u0645\u0646 \u0627\u0644\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0639\u0644\u0649 \u0647\u0627\u062A\u0641 \u062C\u062F\u064A\u062F.`;
        const meta = await cloudBackupMeta();
        const metaEl = $("#bk-cloud-meta");
        if (metaEl && meta) metaEl.textContent = `\u0622\u062E\u0631 \u0646\u0633\u062E\u0629 \u0633\u062D\u0627\u0628\u064A\u0629: ${fmtDay(meta.at)}${meta.size ? " \xB7 \u062D\u062C\u0645\u0647\u0627 " + fmtSize(meta.size) : ""} \xB7 \u0645\u0634\u0641\u0651\u0631\u0629`;
        else if (metaEl && cloudOn) metaEl.textContent = "\u0645\u0641\u0639\u0651\u0644\u0629 \u2014 \u0644\u0627 \u0646\u0633\u062E\u0629 \u0645\u0631\u0641\u0648\u0639\u0629 \u0628\u0639\u062F";
      })();
      const autoSel = $("#bk-auto");
      autoSel.value = localStorage.getItem("hadrah-cloud-auto") || "off";
      autoSel.onchange = async () => {
        const mode = autoSel.value;
        if (mode !== "off") {
          if (localStorage.getItem("hadrah-cloud-backup") !== "1")
            return toast("\u0641\u0639\u0651\u0644 \u0627\u0644\u0646\u0633\u062E\u0629 \u0627\u0644\u0633\u062D\u0627\u0628\u064A\u0629 \u0623\u0648\u0644\u0627\u064B \u062B\u0645 \u0627\u062E\u062A\u0631 \u0627\u0644\u062F\u0648\u0631\u064A\u0629"), autoSel.value = "off";
          const p = readPass();
          if (!p) {
            autoSel.value = "off";
            return;
          }
          await storeBackupPassword(p);
          toast("\u0633\u064A\u064F\u0646\u0633\u062E \u062A\u0644\u0642\u0627\u0626\u064A\u0627\u064B " + (mode === "daily" ? "\u064A\u0648\u0645\u064A\u0627\u064B" : mode === "weekly" ? "\u0623\u0633\u0628\u0648\u0639\u064A\u0627\u064B" : "\u0634\u0647\u0631\u064A\u0627\u064B") + " \u0639\u0646\u062F \u0641\u062A\u062D \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u23F0");
        } else {
          await forgetBackupPassword();
          toast("\u0627\u0644\u0646\u0633\u062E \u064A\u062F\u0648\u064A\u0627\u064B \u0641\u0642\u0637 \u0627\u0644\u0622\u0646 \u2014 \u0645\u064F\u0633\u062D\u062A \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u0645\u062D\u0641\u0648\u0638\u0629 \u0645\u0646 \u0627\u0644\u062C\u0647\u0627\u0632");
        }
        localStorage.setItem("hadrah-cloud-auto", mode);
      };
      const readPass = () => {
        const p = $("#bk-pass").value;
        if (p.length < 8) {
          toast("\u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0627\u0644\u0646\u0633\u062E\u0629 \u0668 \u0623\u062D\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644");
          return null;
        }
        if (p !== $("#bk-pass2").value) {
          toast("\u0643\u0644\u0645\u062A\u0627 \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u064A\u0631 \u0645\u062A\u0637\u0627\u0628\u0642\u062A\u064A\u0646");
          return null;
        }
        return p;
      };
      const makeFile = async () => {
        const p = readPass();
        if (!p) return null;
        toast("\u062C\u0627\u0631\u064D \u062A\u062C\u0647\u064A\u0632 \u0627\u0644\u0646\u0633\u062E\u0629 \u0627\u0644\u0645\u0634\u0641\u0651\u0631\u0629\u2026");
        const data = await collectBackupData();
        return { fileObj: await encryptBackupFile(data, p), data };
      };
      const fileName = () => "hadrah-backup-" + (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) + ".json";
      $("#bk-export").onclick = async () => {
        try {
          const made = await makeFile();
          if (!made) return;
          const text = JSON.stringify(made.fileObj);
          if (window.HadrahMedia && window.HadrahMedia.saveTextToFolder) {
            window.HadrahMedia.saveTextToFolder(text, fileName(), "Backups");
          } else {
            const blob = new Blob([text], { type: "application/json" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = fileName();
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 5e3);
          }
          if (localStorage.getItem("hadrah-cloud-backup") === "1") {
            await uploadCloudBackup(made.fileObj);
            toast("\u0635\u064F\u062F\u0651\u0631\u062A \u0627\u0644\u0646\u0633\u062E\u0629 \u0648\u0631\u064F\u0641\u0639\u062A \u0646\u0633\u062E\u062A\u0647\u0627 \u0627\u0644\u0633\u062D\u0627\u0628\u064A\u0629 \u0627\u0644\u0645\u0634\u0641\u0651\u0631\u0629 \u2601\uFE0F");
          } else toast(`\u0635\u064F\u062F\u0651\u0631\u062A \u0627\u0644\u0646\u0633\u062E\u0629 (${made.data.message_count} \u0631\u0633\u0627\u0644\u0629) \u0625\u0644\u0649 \u0645\u062C\u0644\u062F Backups \u2014 \u0627\u062D\u0641\u0638 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631\u0647\u0627 \u0628\u0623\u0645\u0627\u0646`);
        } catch (e) {
          toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u062A\u0635\u062F\u064A\u0631: " + friendlyErr(e));
        }
      };
      $("#bk-share").onclick = async () => {
        var _a5;
        try {
          const made = await makeFile();
          if (!made) return;
          const file = new File(
            [JSON.stringify(made.fileObj)],
            fileName(),
            { type: "application/json" }
          );
          if ((_a5 = navigator.canShare) == null ? void 0 : _a5.call(navigator, { files: [file] })) {
            await navigator.share({ files: [file], title: "\u0646\u0633\u062E\u0629 \u0647\u062F\u0631\u0647 \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629 \u0627\u0644\u0645\u0634\u0641\u0651\u0631\u0629" });
          } else toast("\u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0628\u0627\u0644\u0645\u0644\u0641\u0627\u062A \u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629 \u0647\u0646\u0627 \u2014 \u0627\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u062A\u0635\u062F\u064A\u0631 \u062B\u0645 \u0634\u0627\u0631\u0643 \u0627\u0644\u0645\u0644\u0641 \u0628\u0646\u0641\u0633\u0643");
        } catch (e) {
          if ((e == null ? void 0 : e.name) !== "AbortError") toast("\u062A\u0639\u0630\u0631\u062A \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629: " + friendlyErr(e));
        }
      };
      $("#bk-cloud-toggle").onclick = async () => {
        const on = localStorage.getItem("hadrah-cloud-backup") === "1";
        if (on) {
          localStorage.setItem("hadrah-cloud-backup", "0");
          localStorage.setItem("hadrah-cloud-auto", "off");
          await forgetBackupPassword();
          toast("\u0623\u064F\u0648\u0642\u0641\u062A \u0627\u0644\u0646\u0633\u062E\u0629 \u0627\u0644\u0633\u062D\u0627\u0628\u064A\u0629 \u2014 \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0645\u0631\u0641\u0648\u0639 \u0633\u0627\u0628\u0642\u0627\u064B \u064A\u0628\u0642\u0649 \u0645\u0634\u0641\u0651\u0631\u0627\u064B \u0641\u064A \u0645\u0633\u0627\u062D\u062A\u0643 \u0627\u0644\u062E\u0627\u0635\u0629");
          renderSettings();
          return;
        }
        if (!linkedEmail)
          return toast("\u0627\u0631\u0628\u0637 \u0628\u0631\u064A\u062F\u0643 \u0623\u0648\u0644\u0627\u064B \u0645\u0646 \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u2190 \u0627\u0644\u062D\u0633\u0627\u0628 \u2014 \u0627\u0644\u0646\u0633\u062E\u0629 \u0627\u0644\u0633\u062D\u0627\u0628\u064A\u0629 \u0645\u0631\u0628\u0648\u0637\u0629 \u0628\u062D\u0633\u0627\u0628\u0643 \u0648\u0628\u0631\u064A\u062F\u0643");
        try {
          const made = await makeFile();
          if (!made) return;
          await uploadCloudBackup(made.fileObj);
          await storeBackupPassword($("#bk-pass").value);
          localStorage.setItem("hadrah-cloud-backup", "1");
          toast("\u0631\u064F\u0641\u0639\u062A \u0646\u0633\u062E\u062A\u0643 \u0627\u0644\u0633\u062D\u0627\u0628\u064A\u0629 \u0627\u0644\u0645\u0634\u0641\u0651\u0631\u0629 \u2601\uFE0F");
          renderSettings();
        } catch (e) {
          toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u0631\u0641\u0639: " + friendlyErr(e));
        }
      };
      const doRestore = async (fileObj, password) => {
        const data = await decryptBackupFile(fileObj, password);
        const summary = await restoreBackupData(data);
        toast(summary.ownerMismatch ? "\u0627\u0644\u0646\u0633\u062E\u0629 \u0644\u062D\u0633\u0627\u0628 \u0622\u062E\u0631 \u2014 \u062D\u064F\u0641\u0638 \u0623\u0631\u0634\u064A\u0641\u0647\u0627 \u0644\u0644\u0642\u0631\u0627\u0621\u0629 \u0641\u0642\u0637\u060C \u0648\u0644\u0645 \u064A\u064F\u0633\u062A\u0639\u062F \u0645\u0641\u062A\u0627\u062D \u0648\u0644\u0627 \u0625\u0639\u062F\u0627\u062F\u0627\u062A" : `\u0627\u0633\u062A\u064F\u0639\u064A\u062F\u062A \u0627\u0644\u0646\u0633\u062E\u0629: ${summary.key ? "\u0627\u0644\u0645\u0641\u062A\u0627\u062D \u2713 " : ""}${summary.settings ? "\u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u2713 " : ""}\u0627\u0644\u0623\u0631\u0634\u064A\u0641 ${summary.archived} \u0631\u0633\u0627\u0644\u0629`);
        await loadChats();
        renderSettings();
      };
      $("#bk-restore").onclick = async () => {
        const f = $("#bk-file").files[0];
        const p = $("#bk-restore-pass").value;
        if (!f) return toast("\u0627\u062E\u062A\u0631 \u0645\u0644\u0641 \u0627\u0644\u0646\u0633\u062E\u0629 \u0623\u0648\u0644\u0627\u064B");
        if (!p) return toast("\u0623\u062F\u062E\u0644 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0627\u0644\u0646\u0633\u062E\u0629");
        try {
          await doRestore(JSON.parse(await f.text()), p);
        } catch (e) {
          toast("\u062A\u0639\u0630\u0631\u062A \u0627\u0644\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u2014 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u062E\u0627\u0637\u0626\u0629 \u0623\u0648 \u0627\u0644\u0645\u0644\u0641 \u0644\u064A\u0633 \u0646\u0633\u062E\u0629 \u0647\u062F\u0631\u0647");
        }
      };
      let emailCodeVerified = false;
      $("#bk-cloud-restore").onclick = async () => {
        var _a5, _b2;
        const p = $("#bk-restore-pass").value;
        if (!p) return toast("\u0623\u062F\u062E\u0644 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0627\u0644\u0646\u0633\u062E\u0629 \u0641\u064A \u062D\u0642\u0644 \u0627\u0644\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0623\u0648\u0644\u0627\u064B");
        if (linkedEmail && !emailCodeVerified) {
          const box = $("#bk-restore-code");
          box.innerHTML = `<p style="line-height:1.9">\u0644\u062D\u0645\u0627\u064A\u0629 \u0646\u0633\u062E\u062A\u0643: \u0623\u0631\u0633\u0644\u0646\u0627 \u0643\u0648\u062F \u062A\u0623\u0643\u064A\u062F \u0625\u0644\u0649
          \u0628\u0631\u064A\u062F\u0643 \u0627\u0644\u0645\u0631\u062A\u0628\u0637 <b dir="ltr">${esc(linkedEmail)}</b>. \u0623\u062F\u062E\u0644\u0647 \u062B\u0645 \u0627\u0636\u063A\u0637 \u0627\u0644\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0645\u062C\u062F\u062F\u0627\u064B.</p>
          <label style="${lbl}">\u0643\u0648\u062F \u0627\u0644\u0628\u0631\u064A\u062F (\u0666 \u0623\u0631\u0642\u0627\u0645)
            <input id="bk-email-code" dir="ltr" inputmode="numeric" autocomplete="one-time-code"
              maxlength="8" placeholder="123456"
              style="${inp};text-align:center;font-size:1.3rem;letter-spacing:8px"></label>`;
          const { error } = await sb.auth.signInWithOtp({
            email: linkedEmail,
            options: { shouldCreateUser: false }
          });
          if (error) toast("\u062A\u0639\u0630\u0631 \u0625\u0631\u0633\u0627\u0644 \u0643\u0648\u062F \u0627\u0644\u0628\u0631\u064A\u062F: " + friendlyErr(error));
          else {
            emailCodeVerified = "pending";
            toast("\u0623\u064F\u0631\u0633\u0644 \u0643\u0648\u062F \u0627\u0644\u062A\u0623\u0643\u064A\u062F \u0625\u0644\u0649 \u0628\u0631\u064A\u062F\u0643 \u0627\u0644\u0645\u0631\u062A\u0628\u0637");
          }
          $("#bk-email-code").focus();
          return;
        }
        if (linkedEmail && emailCodeVerified === "pending") {
          const code = ((_a5 = $("#bk-email-code")) == null ? void 0 : _a5.value.trim()) || "";
          if (!/^\d{6,8}$/.test(code)) return toast("\u0623\u062F\u062E\u0644 \u0643\u0648\u062F \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0645\u0643\u0648\u0651\u0646 \u0645\u0646 \u0666 \u0623\u0631\u0642\u0627\u0645");
          const { data, error } = await sb.auth.verifyOtp({
            email: linkedEmail,
            token: code,
            type: "email"
          });
          if (error || ((_b2 = data == null ? void 0 : data.user) == null ? void 0 : _b2.id) !== me.id)
            return toast("\u0643\u0648\u062F \u0627\u0644\u0628\u0631\u064A\u062F \u063A\u064A\u0631 \u0635\u062D\u064A\u062D \u0623\u0648 \u0645\u0646\u062A\u0647\u064D \u2014 \u0627\u0637\u0644\u0628 \u0643\u0648\u062F\u0627\u064B \u062C\u062F\u064A\u062F\u0627\u064B \u0628\u0627\u0644\u0636\u063A\u0637 \u0645\u062C\u062F\u062F\u0627\u064B");
          emailCodeVerified = true;
          toast("\u062A\u0623\u0643\u062F \u0628\u0631\u064A\u062F\u0643 \u2705 \u2014 \u062C\u0627\u0631\u064D \u0627\u0644\u0627\u0633\u062A\u0639\u0627\u062F\u0629");
        }
        try {
          await doRestore(await downloadCloudBackup(), p);
        } catch (e) {
          toast(/not.?found|no-backup|404/i.test(String((e == null ? void 0 : e.message) || e)) ? "\u0644\u0627 \u0646\u0633\u062E\u0629 \u0633\u062D\u0627\u0628\u064A\u0629 \u0645\u0631\u0641\u0648\u0639\u0629 \u0644\u062D\u0633\u0627\u0628\u0643 \u0628\u0639\u062F" : "\u062A\u0639\u0630\u0631\u062A \u0627\u0644\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0645\u0646 \u0627\u0644\u0633\u062D\u0627\u0628\u0629 \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631");
        }
      };
      (async () => {
        let arch = null;
        try {
          arch = await idbGet("archive", "archive:" + me.id);
        } catch (e) {
        }
        const el = $("#bk-archive");
        if (!el || !arch) return;
        el.innerHTML = `<h3 style="margin:0 0 8px">\u0623\u0631\u0634\u064A\u0641 \u0645\u0633\u062A\u0639\u0627\u062F \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632</h3>
        <p style="color:var(--muted)">${arch.message_count || 0} \u0631\u0633\u0627\u0644\u0629 \u0645\u0646 \u0646\u0633\u062E\u0629
        ${esc(fmtDay(arch.created_at))} \u2014 \u0644\u0644\u0642\u0631\u0627\u0621\u0629 \u0647\u0646\u0627 \u0641\u0642\u0637.</p>` + (arch.chats || []).map((c, i) => `<button class="pick-row" data-arch="${i}"><span class="row-main">
            <b>${esc(c.title)}</b><small>${c.messages.length} \u0631\u0633\u0627\u0644\u0629</small></span></button>`).join("");
        el.querySelectorAll("[data-arch]").forEach((b) => b.onclick = () => {
          const c = arch.chats[+b.dataset.arch];
          openModal(`<h3>${esc(c.title)}</h3>
          <div style="max-height:55vh;overflow:auto;line-height:1.9">` + c.messages.map((m) => `<p><small style="color:var(--muted)">${esc(fmtDay(m.created_at))}</small>
            ${m.e2ee ? "\u{1F512} " : ""}${esc(m.body || "[" + m.kind + "]")}</p>`).join("") + `</div><div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
          $("#m-close").onclick = closeModal;
        });
      })();
      return;
    }
    if (view === "lang") {
      const lang = ((_d = me.settings) == null ? void 0 : _d.language) || "ar";
      body.innerHTML = subHead("\u0627\u0644\u0644\u063A\u0629") + `
      <button class="set-row" data-lang="ar"><span class="ic">\u{1F1FE}\u{1F1EA}</span><span class="row-main"><b>\u0627\u0644\u0639\u0631\u0628\u064A\u0629</b></span>${lang === "ar" ? "\u2713" : ""}</button>
      <button class="set-row" data-lang="en"><span class="ic">\u{1F310}</span><span class="row-main"><b>English</b></span>${lang === "en" ? "\u2713" : ""}</button>
      <p style="color:var(--muted);padding:16px;line-height:1.9">\u0628\u0635\u0631\u0627\u062D\u0629: \u0627\u0644\u062A\u0631\u062C\u0645\u0629 \u062C\u0632\u0626\u064A\u0629 \u062D\u0627\u0644\u064A\u0627\u064B \u2014 \u062A\u062A\u0631\u062C\u0645 \u0634\u0631\u064A\u0637 \u0627\u0644\u062A\u0646\u0642\u0644 \u0627\u0644\u0631\u0626\u064A\u0633\u064A \u0648\u0627\u062A\u062C\u0627\u0647 \u0627\u0644\u0648\u0627\u062C\u0647\u0629\u060C \u0648\u0628\u0642\u064A\u0629 \u0627\u0644\u0634\u0627\u0634\u0627\u062A \u062A\u0628\u0642\u0649 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u062D\u062A\u0649 \u062A\u0643\u062A\u0645\u0644 \u0627\u0644\u062A\u0631\u062C\u0645\u0629.</p>`;
      bindBack();
      body.querySelectorAll("[data-lang]").forEach((b) => b.onclick = async () => {
        localStorage.setItem("hadrah-lang", b.dataset.lang);
        await saveProfileJson("settings", { language: b.dataset.lang });
        applyUserSettings();
        renderSettings();
        toast(b.dataset.lang === "en" ? "Partial English applied" : "\u0637\u064F\u0628\u0651\u0642\u062A \u0627\u0644\u0639\u0631\u0628\u064A\u0629");
      });
      return;
    }
    if (view === "help") {
      body.innerHTML = subHead("\u0627\u0644\u0645\u0633\u0627\u0639\u062F\u0629") + `<div class="faq" style="padding:0 16px">
      <h4>\u0643\u064A\u0641 \u0623\u0636\u064A\u0641 \u0635\u062F\u064A\u0642\u0627\u064B\u061F</h4><p>\u0627\u0636\u063A\u0637 \u271A \u0641\u064A \u0627\u0644\u062F\u0631\u062F\u0634\u0627\u062A \u0648\u0627\u0628\u062D\u062B \u0628\u0627\u0633\u0645 \u0645\u0633\u062A\u062E\u062F\u0645\u0647 \u2014 \u0644\u0627 \u0623\u0631\u0642\u0627\u0645 \u0647\u0648\u0627\u062A\u0641 \u0641\u064A \u0647\u062F\u0631\u0647.</p>
      <h4>\u0645\u0627 \u0647\u0648 \u0645\u0633\u0627\u0639\u062F \u0647\u062F\u0631\u0647\u061F</h4><p>\u0645\u062D\u0627\u062F\u062B\u0629 \u0646\u0635\u064A\u0629 \u0645\u062B\u0628\u062A\u0629 \u0623\u0639\u0644\u0649 \u0627\u0644\u062F\u0631\u062F\u0634\u0627\u062A \u062A\u0631\u062F \u0639\u0644\u0649 \u0627\u0644\u0623\u0633\u0626\u0644\u0629 \u0627\u0644\u0639\u0627\u0645\u0629 \u0648\u0627\u0644\u0639\u0644\u0645\u064A\u0629 \u0648\u0627\u0644\u0641\u0644\u0633\u0641\u064A\u0629 \u2014 \u0644\u0627 \u062A\u0646\u0634\u0626 \u0635\u0648\u0631\u0627\u064B \u0648\u0644\u0627 \u062A\u0643\u062A\u0628 \u0623\u0643\u0648\u0627\u062F\u0627\u064B\u060C \u0648\u062D\u062F\u0651\u0643 25 \u0631\u0633\u0627\u0644\u0629 \u064A\u0648\u0645\u064A\u0627\u064B \u0645\u062C\u0627\u0646\u0627\u064B. \u062A\u0627\u0631\u064A\u062E\u0643 \u0645\u0639\u0647 \u062E\u0627\u0635 \u0628\u062D\u0633\u0627\u0628\u0643 \u0648\u062A\u0633\u062A\u0637\u064A\u0639 \u062D\u0630\u0641\u0647 \u0645\u0646 \u22EE \u062F\u0627\u062E\u0644 \u0645\u062D\u0627\u062F\u062B\u062A\u0647.</p>
      <h4>\u0647\u0644 \u0645\u062D\u0627\u062F\u062B\u0627\u062A\u064A \u0645\u0634\u0641\u0651\u0631\u0629\u061F</h4><p>\u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0646\u0635\u064A\u0629 \u0641\u064A \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0627\u062A \u0627\u0644\u0641\u0631\u062F\u064A\u0629 \u0645\u0634\u0641\u0651\u0631\u0629 \u0637\u0631\u0641\u0627\u064B \u0644\u0637\u0631\u0641 \u0645\u062A\u0649 \u0643\u0627\u0646 \u0627\u0644\u0637\u0631\u0641\u0627\u0646 \u0639\u0644\u0649 \u0646\u0633\u062E\u0629 \u062D\u062F\u064A\u062B\u0629 \u2014 \u062A\u0631\u0649 \u{1F512} \u0648\u0631\u0642\u0645 \u0623\u0645\u0627\u0646 \u0641\u064A \u0645\u0639\u0644\u0648\u0645\u0627\u062A \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629. \u0627\u0644\u0648\u0633\u0627\u0626\u0637 \u0648\u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0627\u062A \u0648\u0627\u0644\u0642\u0646\u0648\u0627\u062A \u063A\u064A\u0631 \u0645\u0634\u0641\u0651\u0631\u0629 \u0628\u0639\u062F\u060C \u0648\u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0642\u062F\u064A\u0645\u0629 \u062A\u0638\u0647\u0631 \u0628\u0639\u0644\u0627\u0645\u0629 \xAB\u063A\u064A\u0631 \u0645\u0634\u0641\u0651\u0631\u0629\xBB.</p>
      <h4>\u0627\u0644\u0646\u0633\u062E\u0629 \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629\u061F</h4><p>\u0645\u0646 \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A: \u0645\u0644\u0641 \u0645\u0634\u0641\u0651\u0631 \u0628\u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631\u0643 \u064A\u0634\u0645\u0644 \u0631\u0633\u0627\u0626\u0644\u0643 \u0648\u0645\u0641\u062A\u0627\u062D \u0627\u0644\u062A\u0634\u0641\u064A\u0631\u060C \u0645\u0639 \u0646\u0633\u062E\u0629 \u0633\u062D\u0627\u0628\u064A\u0629 \u0645\u0634\u0641\u0651\u0631\u0629 \u0627\u062E\u062A\u064A\u0627\u0631\u064A\u0629. \u0628\u0644\u0627 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0644\u0627 \u064A\u064F\u0641\u062A\u062D \u0627\u0644\u0645\u0644\u0641.</p>
      <h4>\u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0642\u0631\u064A\u0628\u0629 \u0648\u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A\u061F</h4><p>\u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0642\u0631\u064A\u0628\u0629 \u0628\u0644\u0627 \u0625\u0646\u062A\u0631\u0646\u062A \u0645\u0646 \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u062F\u0627\u062E\u0644 \u062A\u0637\u0628\u064A\u0642 \u0623\u0646\u062F\u0631\u0648\u064A\u062F\u060C \u0648\u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A \u0641\u064A \u062A\u0628\u0648\u064A\u0628\u0647\u0627 \u0627\u0644\u062E\u0627\u0635.</p>
      <button class="btn primary" id="help-report" style="width:100%">\u{1F6A9} \u0627\u0644\u0625\u0628\u0644\u0627\u063A \u0639\u0646 \u0645\u0634\u0643\u0644\u0629</button></div>`;
      bindBack();
      $("#help-report").onclick = async () => {
        const reason = prompt("\u0635\u0641 \u0627\u0644\u0645\u0634\u0643\u0644\u0629:");
        if (!reason) return;
        const { error } = await sb.from("reports").insert({ reporter_id: me.id, reason });
        toast(error ? "\u062A\u0639\u0630\u0631: " + error.message : "\u0648\u0635\u0644 \u0628\u0644\u0627\u063A\u0643\u060C \u0634\u0643\u0631\u0627\u064B");
      };
      return;
    }
    if (view === "nearby") {
      const native = !!(window.HadrahNearby && window.HadrahNearby.isAvailable && window.HadrahNearby.isAvailable());
      body.innerHTML = subHead("\u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0642\u0631\u064A\u0628\u0629") + `<div style="padding:16px;line-height:1.9">
      <p style="color:var(--muted)">\u0623\u0631\u0633\u0644 \u0645\u0644\u0641\u0627\u064B \u0643\u0628\u064A\u0631\u0627\u064B \u0628\u0623\u064A \u0627\u0645\u062A\u062F\u0627\u062F \u0625\u0644\u0649 \u0647\u0627\u062A\u0641 \u0642\u0631\u064A\u0628 \u0645\u0646\u0643
      <b>\u0628\u062F\u0648\u0646 \u0625\u0646\u062A\u0631\u0646\u062A</b> \u0648\u0628\u062F\u0648\u0646 \u0627\u0633\u062A\u0647\u0644\u0627\u0643 \u0628\u0627\u0642\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u2014 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0645\u0628\u0627\u0634\u0631 \u0628\u064A\u0646 \u0627\u0644\u0647\u0627\u062A\u0641\u064A\u0646
      \u0639\u0628\u0631 \u0627\u0644\u0628\u0644\u0648\u062A\u0648\u062B/Wi-Fi. \u0641\u0639\u0651\u0644 \u0627\u0644\u0628\u0644\u0648\u062A\u0648\u062B \u0648\u0627\u0644\u0648\u0627\u064A \u0641\u0627\u064A \u0641\u064A \u0627\u0644\u0647\u0627\u062A\u0641\u064A\u0646 \u0648\u0642\u0631\u0651\u0628\u0647\u0645\u0627.</p>
      ${native ? `
      <button class="btn primary" id="near-send" style="width:100%;margin-bottom:10px">\u{1F4E4} \u0625\u0631\u0633\u0627\u0644 \u0645\u0644\u0641 \u0625\u0644\u0649 \u062C\u0647\u0627\u0632 \u0642\u0631\u064A\u0628</button>
      <button class="btn" id="near-receive" style="width:100%;margin-bottom:10px">\u{1F4E5} \u0648\u0636\u0639 \u0627\u0644\u0627\u0633\u062A\u0642\u0628\u0627\u0644 \u2014 \u0627\u062C\u0639\u0644 \u062C\u0647\u0627\u0632\u064A \u0638\u0627\u0647\u0631\u0627\u064B</button>
      <button class="btn" id="near-stop" style="width:100%;margin-bottom:10px" hidden>\u23F9 \u0625\u064A\u0642\u0627\u0641</button>
      <div id="near-status" style="margin:8px 0;color:var(--muted)"></div>
      <div id="near-devices"></div>
      <div id="near-progress" hidden>
        <div style="background:var(--surface2,#333);border-radius:8px;height:14px;overflow:hidden">
          <div id="near-bar" style="height:100%;width:0%;background:var(--accent);transition:width .3s"></div>
        </div>
        <div id="near-pct" style="text-align:center;margin-top:6px"></div>
      </div>` : `
      <p>\u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0642\u0631\u064A\u0628\u0629 \u0628\u0644\u0627 \u0625\u0646\u062A\u0631\u0646\u062A \u062A\u0639\u0645\u0644 \u062F\u0627\u062E\u0644 \u062A\u0637\u0628\u064A\u0642 \u0623\u0646\u062F\u0631\u0648\u064A\u062F (APK) \u0641\u0642\u0637\u060C
      \u0648\u0644\u0627 \u062A\u0633\u062A\u0637\u064A\u0639 \u0635\u0641\u062D\u0629 \u0627\u0644\u0648\u064A\u0628 \u0641\u0639\u0644\u0647\u0627. \u0627\u0644\u0628\u062F\u064A\u0644 \u0627\u0644\u0645\u062A\u0627\u062D \u0647\u0646\u0627:</p>
      <button class="btn primary" id="near-share-file" style="width:100%;margin-bottom:10px">\u{1F4E4} \u0645\u0634\u0627\u0631\u0643\u0629 \u0645\u0644\u0641 \u0639\u0628\u0631 \u0646\u0638\u0627\u0645 \u0627\u0644\u062C\u0647\u0627\u0632</button>
      <input type="file" id="near-file" hidden>`}
      <button class="btn" id="near-copy" style="width:100%">\u{1F517} \u0646\u0633\u062E \u0631\u0627\u0628\u0637 \u0627\u0644\u062F\u0639\u0648\u0629</button></div>`;
      bindBack();
      $("#near-copy").onclick = () => copyText(`${location.origin}${location.pathname}#@${me.username}`, "\u0646\u064F\u0633\u062E \u0631\u0627\u0628\u0637 \u0627\u0644\u062F\u0639\u0648\u0629");
      if (!native) {
        $("#near-share-file").onclick = () => $("#near-file").click();
        $("#near-file").onchange = async (e) => {
          const file = e.target.files[0];
          if (!file) return;
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            try {
              await navigator.share({ files: [file], title: file.name });
            } catch (e2) {
            }
          } else toast("\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0645\u0644\u0641\u0627\u062A \u0645\u0628\u0627\u0634\u0631\u0629 \u063A\u064A\u0631 \u0645\u062F\u0639\u0648\u0645\u0629 \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0645\u062A\u0635\u0641\u062D");
        };
        return;
      }
      const status = (t) => {
        const el = $("#near-status");
        if (el) el.textContent = t;
      };
      const devices = /* @__PURE__ */ new Map();
      const renderDevices = () => {
        const box = $("#near-devices");
        if (!box) return;
        box.innerHTML = [...devices.entries()].map(([id, name]) => `<button class="btn" data-near-dev="${esc(id)}" style="width:100%;margin-bottom:8px">\u{1F4F1} ${esc(name)} \u2014 \u0627\u0636\u063A\u0637 \u0644\u0644\u0625\u0631\u0633\u0627\u0644 \u0625\u0644\u064A\u0647</button>`).join("");
        box.querySelectorAll("[data-near-dev]").forEach((b) => b.onclick = () => {
          status("\u062C\u0627\u0631\u064D \u0627\u0644\u0627\u062A\u0635\u0627\u0644\u2026 \u0648\u0627\u0641\u0642 \u0639\u0644\u0649 \u0627\u0644\u0627\u0633\u062A\u0642\u0628\u0627\u0644 \u0641\u064A \u0627\u0644\u0647\u0627\u062A\u0641 \u0627\u0644\u0622\u062E\u0631");
          window.HadrahNearby.connect(b.dataset.nearDev);
        });
      };
      window.__hadrahNearbyEvent = (json) => {
        let ev;
        try {
          ev = JSON.parse(json);
        } catch (e) {
          return;
        }
        const bar = $("#near-bar"), pct = $("#near-pct"), prog = $("#near-progress");
        if (ev.type === "fileChosen") {
          status(`\u0627\u0644\u0645\u0644\u0641: ${ev.name} (${fmtSize(ev.size)}) \u2014 \u0623\u0628\u062D\u062B \u0639\u0646 \u0623\u062C\u0647\u0632\u0629 \u0642\u0631\u064A\u0628\u0629\u2026 \u0627\u0641\u062A\u062D \u0648\u0636\u0639 \u0627\u0644\u0627\u0633\u062A\u0642\u0628\u0627\u0644 \u0641\u064A \u0627\u0644\u0647\u0627\u062A\u0641 \u0627\u0644\u0622\u062E\u0631`);
          if (ev.size > 1073741824 && !confirm(
            `\u0627\u0644\u0645\u0644\u0641 \u0636\u062E\u0645 \u062C\u062F\u0627\u064B (${fmtSize(ev.size)}) \u0645\u062B\u0644 \u0645\u0644\u0641\u0627\u062A \u0627\u0644\u0623\u0644\u0639\u0627\u0628. \u0627\u0644\u0646\u0642\u0644 \u0627\u0644\u0642\u0631\u064A\u0628 \u0645\u062A\u062F\u0641\u0642 \u0628\u0644\u0627 \u0625\u0646\u062A\u0631\u0646\u062A \u0648\u0644\u0627 \u064A\u064F\u062D\u0645\u064E\u0651\u0644 \u0641\u064A \u0627\u0644\u0630\u0627\u0643\u0631\u0629\u060C \u0644\u0643\u0646 15\u201317 \u063A\u064A\u063A\u0627\u0628\u0627\u064A\u062A \u0642\u062F \u062A\u0633\u062A\u063A\u0631\u0642 \u0645\u0646 \u0646\u062D\u0648 15 \u062F\u0642\u064A\u0642\u0629 \u0625\u0644\u0649 \u0623\u0643\u062B\u0631 \u0645\u0646 \u0633\u0627\u0639\u0629 \u062D\u0633\u0628 \u0633\u0631\u0639\u0629 \u0627\u0644\u0648\u0627\u064A \u0641\u0627\u064A \u0628\u064A\u0646 \u0627\u0644\u0647\u0627\u062A\u0641\u064A\u0646\u060C \u0648\u064A\u0644\u0632\u0645 \u0645\u0633\u0627\u062D\u0629 \u062D\u0631\u0629 \u0623\u0643\u0628\u0631 \u0645\u0646 \u062D\u062C\u0645 \u0627\u0644\u0645\u0644\u0641 \u0639\u0644\u0649 \u0627\u0644\u0647\u0627\u062A\u0641\u064A\u0646 \u0648\u0625\u0628\u0642\u0627\u0621 \u0627\u0644\u0634\u0627\u0634\u0629 \u0645\u0641\u062A\u0648\u062D\u0629 \u0648\u0627\u0644\u0647\u0627\u062A\u0641\u064A\u0646 \u0642\u0631\u064A\u0628\u064A\u0646. \u0633\u064A\u0635\u0644 \u0625\u0644\u0649 \u0627\u0644\u062A\u0646\u0632\u064A\u0644\u0627\u062A/Hadrah \u0648\u064A\u0638\u0647\u0631 \u0641\u064A \u062A\u0637\u0628\u064A\u0642 \u0627\u0644\u0645\u0644\u0641\u0627\u062A. \u0645\u062A\u0627\u0628\u0639\u0629\u061F`
          )) {
            window.HadrahNearby.stop();
            status("\u0623\u064F\u0644\u063A\u064A \u0627\u0644\u0625\u0631\u0633\u0627\u0644");
          } else if (ev.size > 100 * 1048576 && !confirm(
            `\u0627\u0644\u0645\u0644\u0641 \u0643\u0628\u064A\u0631 (${fmtSize(ev.size)}). \u0627\u0644\u0646\u0642\u0644 \u0627\u0644\u0642\u0631\u064A\u0628 \u0645\u0628\u0627\u0634\u0631 \u0628\u0644\u0627 \u0625\u0646\u062A\u0631\u0646\u062A \u0644\u0643\u0646\u0647 \u0642\u062F \u064A\u0633\u062A\u063A\u0631\u0642 \u062F\u0642\u0627\u0626\u0642 \u2014 \u0623\u0628\u0642\u0650 \u0627\u0644\u0647\u0627\u062A\u0641\u064A\u0646 \u0642\u0631\u064A\u0628\u064A\u0646 \u0648\u0627\u0644\u0634\u0627\u0634\u0629 \u0645\u0641\u062A\u0648\u062D\u0629. \u0644\u0644\u0641\u064A\u062F\u064A\u0648 \u0627\u0644\u0637\u0648\u064A\u0644 \u064A\u0645\u0643\u0646\u0643 \u0625\u0631\u0633\u0627\u0644\u0647 \u0645\u0646 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0645\u0636\u063A\u0648\u0637\u0627\u064B \u062A\u0644\u0642\u0627\u0626\u064A\u0627\u064B \u0625\u0646 \u0643\u0627\u0646 \u0623\u0642\u0644 \u0645\u0646 50 \u0645\u064A\u063A\u0627\u0628\u0627\u064A\u062A. \u0645\u062A\u0627\u0628\u0639\u0629\u061F`
          )) {
            window.HadrahNearby.stop();
            status("\u0623\u064F\u0644\u063A\u064A \u0627\u0644\u0625\u0631\u0633\u0627\u0644");
          }
        } else if (ev.type === "preparing") status(`\u0623\u062C\u0647\u0651\u0632 \u0627\u0644\u0645\u0644\u0641 \u0648\u0623\u062A\u062D\u0642\u0642 \u0645\u0646 \u0633\u0644\u0627\u0645\u062A\u0647: ${ev.name}\u2026`);
        else if (ev.type === "searching") {
          status("\u0623\u0628\u062D\u062B \u0639\u0646 \u0623\u062C\u0647\u0632\u0629 \u0642\u0631\u064A\u0628\u0629\u2026");
          $("#near-stop").hidden = false;
        } else if (ev.type === "advertising") {
          status("\u062C\u0647\u0627\u0632\u0643 \u0638\u0627\u0647\u0631 \u0627\u0644\u0622\u0646 \u2014 \u0627\u062E\u062A\u0631\u0647 \u0645\u0646 \u0647\u0627\u062A\u0641 \u0627\u0644\u0645\u0631\u0633\u0644");
          $("#near-stop").hidden = false;
        } else if (ev.type === "deviceFound") {
          devices.set(ev.endpointId, ev.name);
          renderDevices();
          status("\u0648\u062C\u062F\u062A \u062C\u0647\u0627\u0632\u0627\u064B \u0642\u0631\u064A\u0628\u0627\u064B \u2014 \u0627\u0636\u063A\u0637 \u0639\u0644\u064A\u0647 \u0644\u0644\u0625\u0631\u0633\u0627\u0644");
        } else if (ev.type === "deviceLost") {
          devices.delete(ev.endpointId);
          renderDevices();
        } else if (ev.type === "incomingRequest") {
          status(`\u0637\u0644\u0628 \u0627\u0633\u062A\u0642\u0628\u0627\u0644 \u0645\u0646 ${ev.name} \u2014 \u0631\u0645\u0632 \u0627\u0644\u062A\u062D\u0642\u0642: ${ev.authDigits}`);
          const box = $("#near-devices");
          box.innerHTML = `<button class="btn primary" id="near-accept" style="width:100%;margin-bottom:8px">\u2705 \u0642\u0628\u0648\u0644 \u0627\u0644\u0627\u0633\u062A\u0642\u0628\u0627\u0644 \u0645\u0646 ${esc(ev.name)}</button>
          <button class="btn" id="near-reject" style="width:100%">\u274C \u0631\u0641\u0636</button>`;
          $("#near-accept").onclick = () => {
            window.HadrahNearby.accept(ev.endpointId);
            status("\u0642\u0628\u0644\u062A \u2014 \u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0648\u0635\u0648\u0644 \u0627\u0644\u0645\u0644\u0641\u2026");
            box.innerHTML = "";
          };
          $("#near-reject").onclick = () => {
            window.HadrahNearby.reject(ev.endpointId);
            status("\u0631\u0641\u0636\u062A \u0627\u0644\u0627\u0633\u062A\u0642\u0628\u0627\u0644");
            box.innerHTML = "";
          };
        } else if (ev.type === "connected") status("\u062A\u0645 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u064A\u0646 \u0627\u0644\u0647\u0627\u062A\u0641\u064A\u0646");
        else if (ev.type === "sending") {
          status(`\u0623\u0631\u0633\u0644: ${ev.name}`);
          if (prog) prog.hidden = false;
        } else if (ev.type === "receiving") {
          status(`\u0623\u0633\u062A\u0642\u0628\u0644: ${ev.name} (${fmtSize(ev.size)})`);
          if (prog) prog.hidden = false;
        } else if (ev.type === "progress") {
          if (prog) prog.hidden = false;
          if (bar && ev.percent >= 0) bar.style.width = ev.percent + "%";
          const now = Date.now();
          if (!window.__nearProg || ev.done < window.__nearProg.done)
            window.__nearProg = { t: now, done: ev.done };
          const dt = (now - window.__nearProg.t) / 1e3;
          const rawSpeed = dt > 0.5 ? (ev.done - window.__nearProg.done) / dt : 0;
          window.__nearProg.speed = rawSpeed > 0 ? window.__nearProg.speed ? window.__nearProg.speed * 0.6 + rawSpeed * 0.4 : rawSpeed : 0;
          const speed = window.__nearProg.speed || 0;
          const eta = speed > 0 && ev.total > ev.done ? Math.ceil((ev.total - ev.done) / speed) : 0;
          if (pct) pct.textContent = `${ev.percent >= 0 ? ev.percent + "\u066A" : ""} \u2014 ${fmtSize(ev.done)} \u0645\u0646 ${fmtSize(ev.total)}` + (speed > 0 ? ` \xB7 ${fmtSize(speed)}/\u062B` : "") + (eta > 0 ? ` \xB7 \u0628\u0627\u0642\u064D \u0646\u062D\u0648 ${eta >= 60 ? Math.ceil(eta / 60) + " \u062F\u0642\u064A\u0642\u0629" : eta + " \u062B\u0627\u0646\u064A\u0629"}` : "");
        } else if (ev.type === "sendDone") {
          status("\u2705 \u0627\u0643\u062A\u0645\u0644 \u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u0628\u0644\u0627 \u0625\u0646\u062A\u0631\u0646\u062A");
          toast("\u0627\u0643\u062A\u0645\u0644 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0645\u0644\u0641");
        } else if (ev.type === "saved") {
          status(`\u2705 \u0648\u0635\u0644 \u0627\u0644\u0645\u0644\u0641 \u0643\u0627\u0645\u0644\u0627\u064B \u0648\u062D\u064F\u0641\u0638 \u0641\u064A ${ev.path}: ${ev.name} (${fmtSize(ev.size)})` + (ev.warning ? ` \u2014 \u26A0\uFE0F ${ev.warning}` : ""));
          toast(ev.warning || "\u0648\u0635\u0644 \u0627\u0644\u0645\u0644\u0641 \u0643\u0627\u0645\u0644\u0627\u064B \u0648\u062D\u064F\u0641\u0638");
          const box = $("#near-devices");
          if (box && ev.uri) {
            box.innerHTML = `<button class="btn primary" id="near-open" style="width:100%">\u25B6 \u0641\u062A\u062D \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0645\u0633\u062A\u0644\u0645</button>`;
            $("#near-open").onclick = () => window.HadrahMedia && window.HadrahMedia.open(ev.uri, ev.mime || "");
          }
        } else if (ev.type === "receiveDone") status("\u2705 \u0627\u0643\u062A\u0645\u0644 \u0627\u0644\u0627\u0633\u062A\u0642\u0628\u0627\u0644");
        else if (ev.type === "disconnected") status("\u0627\u0646\u0642\u0637\u0639 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u0627\u0644\u062C\u0647\u0627\u0632 \u0627\u0644\u0642\u0631\u064A\u0628");
        else if (ev.type === "stopped") {
          status("\u062A\u0648\u0642\u0641\u062A \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0642\u0631\u064A\u0628\u0629");
          devices.clear();
          renderDevices();
          const st = $("#near-stop");
          if (st) st.hidden = true;
        } else if (ev.type === "error") {
          status("\u26A0\uFE0F " + ev.message);
          toast(ev.message);
        }
      };
      $("#near-send").onclick = () => window.HadrahNearby.startSend(me.username || "");
      $("#near-receive").onclick = () => window.HadrahNearby.startReceive(me.username || "");
      $("#near-stop").onclick = () => window.HadrahNearby.stop();
      return;
    }
    settingsView = "main";
    renderSettings();
  }
  var OFFLINE_HIST_KEY = "hadrah-offline-history";
  var offlineState = null;
  function offlineHistory() {
    try {
      return JSON.parse(localStorage.getItem(OFFLINE_HIST_KEY) || "[]");
    } catch (e) {
      return [];
    }
  }
  function offlineSaveHistory(list) {
    try {
      localStorage.setItem(
        OFFLINE_HIST_KEY,
        JSON.stringify(list.slice(-200))
      );
    } catch (e) {
      try {
        localStorage.setItem(OFFLINE_HIST_KEY, JSON.stringify(
          list.filter((m) => m.mtype === "text").slice(-200)
        ));
      } catch (e2) {
      }
    }
  }
  function offlineChatModal() {
    const native = !!(window.HadrahOffline && window.HadrahOffline.isAvailable && window.HadrahOffline.isAvailable());
    const myDisplay = me && (me.display_name || me.username) || "\u0645\u0633\u062A\u062E\u062F\u0645 \u0647\u062F\u0631\u0647";
    offlineState = {
      inRoom: false,
      roomName: "",
      members: [],
      history: offlineHistory(),
      rooms: /* @__PURE__ */ new Map()
    };
    openModal(`<h3>\u{1F4E1} \u0645\u062D\u0627\u062F\u062B\u0629 \u0642\u0631\u064A\u0628\u0629 \u0628\u0644\u0627 \u0625\u0646\u062A\u0631\u0646\u062A</h3>
    <p style="color:var(--muted);line-height:1.9">\u0623\u0646\u0634\u0626 \u063A\u0631\u0641\u0629 \u0623\u0648 \u0627\u0646\u0636\u0645 \u0644\u063A\u0631\u0641\u0629 \u0645\u0646
    \u062D\u0648\u0644\u0643 \u0648\u062A\u062D\u062F\u062B\u0648\u0627 <b>\u062F\u0648\u0646 \u0625\u0646\u062A\u0631\u0646\u062A</b> \u2014 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0645\u0628\u0627\u0634\u0631 \u0628\u064A\u0646 \u0627\u0644\u0647\u0648\u0627\u062A\u0641 \u0639\u0628\u0631
    \u0627\u0644\u0628\u0644\u0648\u062A\u0648\u062B/Wi-Fi\u060C \u0648\u0627\u0644\u0645\u062F\u0649 \u062A\u0642\u0631\u064A\u0628\u0627\u064B 10\u2013100 \u0645\u062A\u0631. \u0627\u0644\u0643\u0644 \u064A\u062D\u062A\u0627\u062C \u0647\u062F\u0631\u0647 \u0648\u0628\u0644\u0648\u062A\u0648\u062B
    \u0648\u0648\u0627\u064A \u0641\u0627\u064A \u0645\u0641\u0639\u0651\u0644\u0629. \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0645\u062D\u0644\u064A\u0629 \u0639\u0644\u0649 \u0627\u0644\u0623\u062C\u0647\u0632\u0629 \u0641\u0642\u0637 \u0648\u0644\u0627 \u062A\u064F\u0631\u0641\u0639 \u0644\u0623\u064A \u062E\u0627\u062F\u0645.</p>
    ${native ? `
    <div id="off-setup">
      <label>\u0627\u0633\u0645 \u0627\u0644\u063A\u0631\u0641\u0629 (\u0644\u0625\u0646\u0634\u0627\u0621 \u063A\u0631\u0641\u0629)
        <input type="text" id="off-room-name" placeholder="\u0627\u0644\u0645\u062C\u0644\u0633 / \u0627\u0644\u062C\u0627\u0645\u0639\u0629\u2026"></label>
      <div class="modal-actions">
        <button class="btn primary" id="off-host">\u0625\u0646\u0634\u0627\u0621 \u063A\u0631\u0641\u0629</button>
        <button class="btn" id="off-discover">\u0628\u062D\u062B \u0639\u0646 \u063A\u0631\u0641 \u0642\u0631\u064A\u0628\u0629</button>
      </div>
      <div id="off-rooms" style="margin-top:12px"></div>
    </div>
    <div id="off-room" hidden>
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
        <b id="off-title"></b>
        <span style="background:var(--accent);color:#06281c;border-radius:99px;
          padding:1px 10px;font-size:12px;font-weight:800">\u0628\u0644\u0627 \u0625\u0646\u062A\u0631\u0646\u062A \u{1F4E1} \u0645\u062D\u0644\u064A \u0641\u0642\u0637</span>
      </div>
      <div id="off-members" style="color:var(--muted);font-size:13px;margin-bottom:8px"></div>
      <div id="off-msgs" style="height:38vh;overflow-y:auto;display:flex;
        flex-direction:column;gap:8px;padding:8px;border:1px solid var(--border,#333);
        border-radius:12px"></div>
      <div style="display:flex;gap:6px;margin-top:10px;align-items:center">
        <button class="btn" id="off-img" title="\u0635\u0648\u0631\u0629 \u0635\u063A\u064A\u0631\u0629">\u{1F4F7}</button>
        <button class="btn" id="off-voice" title="\u0631\u0633\u0627\u0644\u0629 \u0635\u0648\u062A\u064A\u0629 \u0642\u0635\u064A\u0631\u0629">\u{1F399}</button>
        <input type="text" id="off-input" placeholder="\u0631\u0633\u0627\u0644\u0629 \u0644\u0644\u063A\u0631\u0641\u0629\u2026"
          style="flex:1;padding:10px;border-radius:99px">
        <button class="btn primary" id="off-send">\u0625\u0631\u0633\u0627\u0644</button>
      </div>
      <input type="file" id="off-file" accept="image/*" hidden>
      <div id="off-call" style="margin-top:10px"></div>
      <button class="btn" id="off-leave" style="width:100%;margin-top:10px">\u0645\u063A\u0627\u062F\u0631\u0629 \u0627\u0644\u063A\u0631\u0641\u0629</button>
    </div>
    <div id="off-status" style="margin-top:10px;color:var(--muted)"></div>` : `<p>\u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0627\u0644\u0642\u0631\u064A\u0628\u0629 \u0628\u0644\u0627 \u0625\u0646\u062A\u0631\u0646\u062A \u062A\u0639\u0645\u0644 \u062F\u0627\u062E\u0644 \u062A\u0637\u0628\u064A\u0642 \u0623\u0646\u062F\u0631\u0648\u064A\u062F (APK) \u0641\u0642\u0637\u060C
       \u0648\u0644\u0627 \u062A\u0633\u062A\u0637\u064A\u0639 \u0635\u0641\u062D\u0629 \u0627\u0644\u0648\u064A\u0628 \u0627\u0644\u0648\u0635\u0648\u0644 \u0644\u0644\u0628\u0644\u0648\u062A\u0648\u062B/Wi-Fi \u0627\u0644\u0645\u0628\u0627\u0634\u0631 \u0628\u0647\u0630\u0647 \u0627\u0644\u0637\u0631\u064A\u0642\u0629.</p>`}
    <div class="modal-actions"><button class="btn" id="off-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#off-close").onclick = () => {
      if (offlineState && offlineState.inRoom && !confirm("\u0623\u0646\u062A \u062F\u0627\u062E\u0644 \u063A\u0631\u0641\u0629 \u0642\u0631\u064A\u0628\u0629 \u2014 \u0627\u0644\u0625\u063A\u0644\u0627\u0642 \u064A\u063A\u0627\u062F\u0631 \u0627\u0644\u063A\u0631\u0641\u0629. \u0645\u062A\u0627\u0628\u0639\u0629\u061F")) return;
      stopOfflineCall(false);
      if (native && window.HadrahOffline.leave) window.HadrahOffline.leave();
      offlineState = null;
      closeModal();
    };
    if (!native) return;
    const status = (t) => {
      const el = $("#off-status");
      if (el) el.textContent = t;
    };
    const renderMembers = () => {
      const el = $("#off-members");
      if (el) el.textContent = offlineState.members.length ? "\u0627\u0644\u0623\u0639\u0636\u0627\u0621: " + offlineState.members.join("\u060C ") : "";
    };
    const renderMsgs = () => {
      const box = $("#off-msgs");
      if (!box) return;
      box.innerHTML = offlineState.history.map((m) => {
        const mine = m.from === myDisplay;
        const body = m.mtype === "image" ? `<img src="${m.body}" style="max-width:220px;border-radius:10px;display:block">` : m.mtype === "voice" ? `<audio controls src="${m.body}" style="max-width:230px"></audio>` : esc(m.body);
        return `<div style="align-self:${mine ? "flex-start" : "flex-end"};
        background:${mine ? "#0d7a55" : "var(--surface2,#2a2f36)"};color:#fff;
        border-radius:14px;padding:8px 12px;max-width:85%">
        ${mine ? "" : `<div style="font-size:12px;font-weight:800;color:#7fe3c0">${esc(m.from)}</div>`}
        ${body}
        <div style="font-size:11px;opacity:.75">${new Date(m.ts).toLocaleTimeString("ar", { hour: "numeric", minute: "2-digit" })}</div>
      </div>`;
      }).join("") || `<div style="color:var(--muted);text-align:center">\u0644\u0627 \u0631\u0633\u0627\u0626\u0644 \u0628\u0639\u062F \u2014 \u0642\u0644 \u0633\u0644\u0627\u0645\u0627\u064B \u{1F44B}</div>`;
      box.scrollTop = box.scrollHeight;
    };
    const enterRoom = (roomName) => {
      offlineState.inRoom = true;
      offlineState.roomName = roomName;
      $("#off-setup").hidden = true;
      $("#off-room").hidden = false;
      $("#off-title").textContent = roomName;
      renderMembers();
      renderMsgs();
      renderOfflineCallPanel(myDisplay);
    };
    const pushMsg = (m) => {
      offlineState.history.push(m);
      offlineSaveHistory(offlineState.history);
      renderMsgs();
    };
    const sendMsg = (mtype, body) => {
      const m = {
        kind: "msg",
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
        from: myDisplay,
        ts: Date.now(),
        mtype,
        body
      };
      window.HadrahOffline.send(JSON.stringify(m));
      pushMsg(m);
    };
    window.__hadrahOfflineEvent = (json) => {
      if (!offlineState) return;
      let ev;
      try {
        ev = JSON.parse(json);
      } catch (e) {
        return;
      }
      if (ev.type === "hosting") {
        enterRoom(ev.roomName);
        status(`\u063A\u0631\u0641\u062A\u0643 \u062C\u0627\u0647\u0632\u0629 \u2014 \u0631\u0645\u0632 \u0627\u0644\u062F\u062E\u0648\u0644: ${ev.code} \u2014 \u0642\u0644\u0647 \u0644\u0645\u0646 \u062D\u0648\u0644\u0643 \u0644\u064A\u0646\u0636\u0645\u0648\u0627`);
      } else if (ev.type === "searching") status("\u0623\u0628\u062D\u062B \u0639\u0646 \u063A\u0631\u0641 \u0642\u0631\u064A\u0628\u0629\u2026 \u0641\u0639\u0651\u0644 \u0627\u0644\u0628\u0644\u0648\u062A\u0648\u062B \u0648\u0627\u0644\u0648\u0627\u064A \u0641\u0627\u064A \u0648\u0642\u0631\u0651\u0628 \u0627\u0644\u0647\u0648\u0627\u062A\u0641");
      else if (ev.type === "roomFound") {
        offlineState.rooms.set(ev.endpointId, ev.name);
        const box = $("#off-rooms");
        if (box) {
          box.innerHTML = [...offlineState.rooms.entries()].map(([id, name]) => `<button class="btn" data-off-room="${esc(id)}" style="width:100%;margin-bottom:8px">\u{1F4E1} ${esc(name)} \u2014 \u0627\u0646\u0636\u0645\u0627\u0645</button>`).join("");
          box.querySelectorAll("[data-off-room]").forEach((b) => b.onclick = () => {
            const code = prompt("\u0631\u0645\u0632 \u062F\u062E\u0648\u0644 \u0627\u0644\u063A\u0631\u0641\u0629 (\u0627\u0633\u0623\u0644 \u0645\u0646\u0634\u0626\u0647\u0627):", "");
            if (code === null) return;
            status("\u062C\u0627\u0631\u064D \u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645\u2026");
            window.HadrahOffline.joinRoom(b.dataset.offRoom, code.trim(), myDisplay);
          });
        }
        status("\u0648\u062C\u062F\u062A \u063A\u0631\u0641\u0629 \u0642\u0631\u064A\u0628\u0629 \u2014 \u0627\u0636\u063A\u0637\u0647\u0627 \u0644\u0644\u0627\u0646\u0636\u0645\u0627\u0645");
      } else if (ev.type === "roomLost") offlineState.rooms.delete(ev.endpointId);
      else if (ev.type === "joining") status("\u062C\u0627\u0631\u064D \u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0644\u0644\u063A\u0631\u0641\u0629\u2026");
      else if (ev.type === "joined") {
        offlineState.members = ev.members || [];
        enterRoom(ev.roomName);
        status("\u0627\u0646\u0636\u0645\u0645\u062A \u0644\u0644\u063A\u0631\u0641\u0629 \u2014 \u062A\u062D\u062F\u062B\u0648\u0627 \u0628\u0644\u0627 \u0625\u0646\u062A\u0631\u0646\u062A \u{1F4E1}");
      } else if (ev.type === "members") {
        offlineState.members = ev.members || [];
        renderMembers();
      } else if (ev.type === "memberJoined") status(`\u0627\u0646\u0636\u0645 ${ev.name} \u0625\u0644\u0649 \u0627\u0644\u063A\u0631\u0641\u0629`);
      else if (ev.type === "memberLeft") status(`\u063A\u0627\u062F\u0631 ${ev.name} \u0627\u0644\u063A\u0631\u0641\u0629`);
      else if (ev.type === "message" && ev.message) {
        if (ev.message.kind === "vcall") handleOfflineCallMsg(ev.message);
        else pushMsg(ev.message);
      } else if (ev.type === "hostLeft") {
        stopOfflineCall(false);
        offlineState.inRoom = false;
        status("\u063A\u0627\u062F\u0631 \u0627\u0644\u0645\u0636\u064A\u0641 \u0641\u0627\u0646\u062A\u0647\u062A \u0627\u0644\u063A\u0631\u0641\u0629 \u2014 \u0623\u0646\u0634\u0626 \u063A\u0631\u0641\u0629 \u062C\u062F\u064A\u062F\u0629 \u0623\u0648 \u0627\u0646\u0636\u0645 \u0644\u0623\u062E\u0631\u0649");
        toast("\u0627\u0646\u062A\u0647\u062A \u0627\u0644\u063A\u0631\u0641\u0629 \u0627\u0644\u0642\u0631\u064A\u0628\u0629");
        $("#off-room").hidden = true;
        $("#off-setup").hidden = false;
      } else if (ev.type === "left") status("\u063A\u0627\u062F\u0631\u062A \u0627\u0644\u063A\u0631\u0641\u0629");
      else if (ev.type === "error") {
        status("\u26A0\uFE0F " + ev.message);
        toast(ev.message);
      }
    };
    $("#off-host").onclick = () => {
      const name = $("#off-room-name").value.trim() || "\u063A\u0631\u0641\u0629 \u0642\u0631\u064A\u0628\u0629";
      const code = String(Math.floor(1e3 + Math.random() * 9e3));
      status("\u0623\u0646\u0634\u0626 \u0627\u0644\u063A\u0631\u0641\u0629\u2026 \u0642\u062F \u064A\u0637\u0644\u0628 \u0627\u0644\u0647\u0627\u062A\u0641 \u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0627\u0644\u0628\u0644\u0648\u062A\u0648\u062B \u0648\u0627\u0644\u0623\u062C\u0647\u0632\u0629 \u0627\u0644\u0642\u0631\u064A\u0628\u0629");
      window.HadrahOffline.hostRoom(name, code, myDisplay);
    };
    $("#off-discover").onclick = () => {
      offlineState.rooms.clear();
      $("#off-rooms").innerHTML = "";
      window.HadrahOffline.discoverRooms(myDisplay);
    };
    $("#off-leave").onclick = () => {
      stopOfflineCall(true);
      window.HadrahOffline.leave();
      offlineState.inRoom = false;
      $("#off-room").hidden = true;
      $("#off-setup").hidden = false;
    };
    const doSend = () => {
      const input = $("#off-input");
      const text = input.value.trim();
      if (!text) return;
      input.value = "";
      sendMsg("text", text);
    };
    $("#off-send").onclick = doSend;
    $("#off-input").addEventListener("keydown", (e) => {
      if (e.key === "Enter") doSend();
    });
    $("#off-img").onclick = () => $("#off-file").click();
    $("#off-file").onchange = (e) => {
      const file = e.target.files[0];
      e.target.value = "";
      if (!file) return;
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 640 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.6);
        URL.revokeObjectURL(img.src);
        if (dataUrl.length > 4e5) return toast("\u0627\u0644\u0635\u0648\u0631\u0629 \u0643\u0628\u064A\u0631\u0629 \u062D\u062A\u0649 \u0628\u0639\u062F \u0627\u0644\u0636\u063A\u0637 \u2014 \u062C\u0631\u0651\u0628 \u0635\u0648\u0631\u0629 \u0623\u0635\u063A\u0631\u060C \u0648\u0627\u0644\u0645\u0644\u0641\u0627\u062A \u0627\u0644\u0643\u0628\u064A\u0631\u0629 \u0628\u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0642\u0631\u064A\u0628\u0629");
        sendMsg("image", dataUrl);
      };
      img.onerror = () => toast("\u062A\u0639\u0630\u0631 \u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0635\u0648\u0631\u0629");
      img.src = URL.createObjectURL(file);
    };
    let recorder = null;
    $("#off-voice").onclick = async () => {
      if (recorder && recorder.state === "recording") {
        recorder.stop();
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = (e) => chunks.push(e.data);
        recorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          $("#off-voice").textContent = "\u{1F399}";
          const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
          if (blob.size > 3e5) return toast("\u0627\u0644\u0635\u0648\u062A \u0637\u0648\u064A\u0644 \u2014 \u0633\u062C\u0651\u0644 \u0623\u0642\u0635\u0631\u060C \u0648\u0627\u0644\u0645\u0644\u0641\u0627\u062A \u0627\u0644\u0643\u0628\u064A\u0631\u0629 \u0628\u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0642\u0631\u064A\u0628\u0629");
          const reader = new FileReader();
          reader.onload = () => sendMsg("voice", reader.result);
          reader.readAsDataURL(blob);
        };
        recorder.start();
        $("#off-voice").textContent = "\u23F9";
        status("\u0623\u0633\u062C\u0651\u0644\u2026 \u0627\u0636\u063A\u0637 \u23F9 \u0644\u0644\u0625\u0631\u0633\u0627\u0644 (\u0642\u0635\u064A\u0631\u0627\u064B)");
        setTimeout(() => {
          if (recorder && recorder.state === "recording") recorder.stop();
        }, 6e4);
      } catch (e) {
        toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u0648\u0635\u0648\u0644 \u0644\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646 \u2014 \u0627\u0633\u0645\u062D \u0628\u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0629");
      }
    };
  }
  async function starredModal() {
    const { data } = await sb.from("starred_messages").select("*").eq("user_id", me.id).order("created_at", { ascending: false });
    const ids = (data || []).map((x) => x.message_id);
    let msgs = [];
    if (ids.length) {
      const r = await sb.from("messages").select("*").in("id", ids);
      msgs = r.data || [];
      await decryptMessages(msgs);
      await getProfiles(msgs.map((m) => m.sender_id));
    }
    openModal(`<h3>\u2B50 \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0645\u0645\u064A\u0632\u0629 \u0628\u0646\u062C\u0645\u0629</h3>
    ${msgs.map((m) => {
      const sender = profilesCache.get(m.sender_id);
      const entry = chats.find((c) => c.chat.id === m.chat_id);
      return `
      <button class="pick-row" data-star-open="${m.chat_id}" data-star-msg="${m.id}">
      <span class="row-main"><b>${esc(previewText(m))}</b>
      <small>${esc((sender == null ? void 0 : sender.display_name) || "")} \xB7 ${esc(entry ? chatTitle(entry) : "")} \xB7 ${fmtDay(m.created_at)}</small></span></button>`;
    }).join("") || `<div class="empty">\u0644\u0627 \u0631\u0633\u0627\u0626\u0644 \u0645\u0645\u064A\u0632\u0629 \u0628\u0646\u062C\u0645\u0629 \u0628\u0639\u062F \u2014 \u0627\u0636\u063A\u0637 \u0645\u0637\u0648\u0651\u0644\u0627\u064B \u0639\u0644\u0649 \u0631\u0633\u0627\u0644\u0629 \u0648\u0627\u062E\u062A\u0631 \u2B50</div>`}
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    document.querySelectorAll("[data-star-open]").forEach((b) => b.onclick = () => {
      closeModal();
      openChat(b.dataset.starOpen, b.dataset.starMsg);
    });
  }
  async function loadBroadcastLists() {
    const { data } = await sb.from("broadcast_lists").select("*").eq("user_id", me.id).order("created_at");
    const lists = data || [];
    let items = [];
    if (lists.length) {
      const r = await sb.from("broadcast_list_items").select("*").in("list_id", lists.map((l) => l.id));
      items = r.data || [];
      await getProfiles(items.map((i) => i.member_id));
    }
    return { lists, items };
  }
  async function broadcastModal() {
    const { lists, items } = await loadBroadcastLists();
    openModal(`<h3>\u{1F4E3} \u0642\u0648\u0627\u0626\u0645 \u0627\u0644\u0628\u062B</h3>
    ${lists.map((l) => {
      const mem = items.filter((i) => i.list_id === l.id);
      return `<div class="pick-row"><span class="row-main"><b>${esc(l.name)}</b>
        <small>${mem.length} \u0645\u0633\u062A\u0644\u0645: ${mem.map((i) => {
        var _a4;
        return esc(((_a4 = profilesCache.get(i.member_id)) == null ? void 0 : _a4.username) || "");
      }).join("\u060C ")}</small></span>
        <button class="btn primary" data-bc-send="${l.id}">\u0625\u0631\u0633\u0627\u0644</button>
        <button class="btn danger" data-bc-del="${l.id}">\u062D\u0630\u0641</button></div>`;
    }).join("") || `<div class="empty">\u0644\u0627 \u0642\u0648\u0627\u0626\u0645 \u0628\u062B \u0628\u0639\u062F</div>`}
    <button class="pick-row" id="bc-new">\u2795 \u0642\u0627\u0626\u0645\u0629 \u0628\u062B \u062C\u062F\u064A\u062F\u0629</button>
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    $("#bc-new").onclick = () => {
      openModal(`<h3>\u0642\u0627\u0626\u0645\u0629 \u0628\u062B \u062C\u062F\u064A\u062F\u0629</h3>
      <label>\u0627\u0644\u0627\u0633\u0645 <input type="text" id="bc-name" placeholder="\u0627\u0633\u0645 \u0627\u0644\u0642\u0627\u0626\u0645\u0629"></label>
      <label>\u0627\u0644\u0645\u0633\u062A\u0644\u0645\u0648\u0646 (\u0623\u0633\u0645\u0627\u0621 \u0645\u0633\u062A\u062E\u062F\u0645\u064A\u0646 \u0645\u0641\u0635\u0648\u0644\u0629 \u0628\u0645\u0633\u0627\u0641\u0629)
        <input type="text" id="bc-members" dir="ltr" placeholder="ahmed sara"></label>
      <div class="modal-actions"><button class="btn primary" id="bc-create">\u0625\u0646\u0634\u0627\u0621</button>
      <button class="btn" id="m-close">\u0625\u0644\u063A\u0627\u0621</button></div>`);
      $("#m-close").onclick = closeModal;
      $("#bc-create").onclick = async () => {
        const name = $("#bc-name").value.trim();
        if (!name) return toast("\u0627\u0643\u062A\u0628 \u0627\u0633\u0645 \u0627\u0644\u0642\u0627\u0626\u0645\u0629");
        const names = $("#bc-members").value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        const { data: found } = names.length ? await sb.from("profiles").select("id,username").in("username", names) : { data: [] };
        if (!(found == null ? void 0 : found.length)) return toast("\u0644\u0645 \u064A\u0648\u062C\u062F \u0623\u064A \u0645\u0633\u062A\u062E\u062F\u0645 \u0645\u0646 \u0627\u0644\u0623\u0633\u0645\u0627\u0621");
        const { data: list, error } = await sb.from("broadcast_lists").insert({ user_id: me.id, name }).select().single();
        if (error) return toast("\u062A\u0639\u0630\u0631: " + error.message);
        await sb.from("broadcast_list_items").insert(
          found.map((p) => ({ list_id: list.id, member_id: p.id }))
        );
        const missing = names.filter((n) => !found.some((p) => p.username === n));
        toast(missing.length ? "\u0623\u064F\u0646\u0634\u0626\u062A\u060C \u0644\u0645 \u064A\u0648\u062C\u062F: " + missing.join(", ") : "\u0623\u064F\u0646\u0634\u0626\u062A \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0628\u062B");
        broadcastModal();
      };
    };
    document.querySelectorAll("[data-bc-del]").forEach((b) => b.onclick = async () => {
      if (!confirm("\u062D\u0630\u0641 \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0628\u062B\u061F")) return;
      await sb.from("broadcast_lists").delete().eq("id", b.dataset.bcDel);
      broadcastModal();
    });
    document.querySelectorAll("[data-bc-send]").forEach((b) => b.onclick = () => {
      const list = lists.find((l) => l.id === b.dataset.bcSend);
      const mem = items.filter((i) => i.list_id === list.id);
      openModal(`<h3>\u0625\u0631\u0633\u0627\u0644 \u0625\u0644\u0649 \xAB${esc(list.name)}\xBB</h3>
      <label>\u0627\u0644\u0631\u0633\u0627\u0644\u0629 <textarea id="bc-body" rows="4" placeholder="\u0631\u0633\u0627\u0644\u062A\u0643 \u0644\u0643\u0644 \u0645\u0633\u062A\u0644\u0645 \u0641\u064A \u0645\u062D\u0627\u062F\u062B\u062A\u0647 \u0627\u0644\u062E\u0627\u0635\u0629"></textarea></label>
      <div class="modal-actions"><button class="btn primary" id="bc-do-send">\u0625\u0631\u0633\u0627\u0644 \u0644\u0644\u062C\u0645\u064A\u0639 (${mem.length})</button>
      <button class="btn" id="m-close">\u0625\u0644\u063A\u0627\u0621</button></div>`);
      $("#m-close").onclick = closeModal;
      $("#bc-do-send").onclick = async () => {
        const body = $("#bc-body").value.trim();
        if (!body) return toast("\u0627\u0643\u062A\u0628 \u0627\u0644\u0631\u0633\u0627\u0644\u0629");
        closeModal();
        toast("\u062C\u0627\u0631\u064D \u0627\u0644\u0625\u0631\u0633\u0627\u0644\u2026");
        let ok = 0;
        for (const i of mem) {
          const chatId = await ensureDmChat(i.member_id);
          if (!chatId) continue;
          const chat = { id: chatId };
          await getProfiles([i.member_id]);
          let enc;
          try {
            enc = await buildDmTextPayload(profilesCache.get(i.member_id), body);
          } catch (e) {
            continue;
          }
          const { error } = await sb.from("messages").insert({
            chat_id: chat.id,
            sender_id: me.id,
            kind: "text",
            ...enc
          });
          if (!error) ok++;
        }
        await loadChats();
        toast(`\u0623\u064F\u0631\u0633\u0644\u062A \u0625\u0644\u0649 ${ok} \u0645\u0646 ${mem.length}`);
      };
    });
  }
  var isPrivateProfile = (p) => {
    var _a4;
    return ((_a4 = p == null ? void 0 : p.privacy) == null ? void 0 : _a4.account) === "private";
  };
  async function followStateOf(userId) {
    if (!me || userId === me.id) return "self";
    const { data } = await sb.from("follows").select("status").eq("follower_id", me.id).eq("followee_id", userId).maybeSingle();
    return (data == null ? void 0 : data.status) || "none";
  }
  async function toggleFollowUser(userId, knownState) {
    const state = knownState || await followStateOf(userId);
    if (state === "accepted" || state === "pending") {
      const { error: error2 } = await sb.from("follows").delete().eq("follower_id", me.id).eq("followee_id", userId);
      if (error2) {
        toast("\u062A\u0639\u0630\u0651\u0631: " + friendlyErr(error2));
        return state;
      }
      toast(state === "pending" ? "\u0623\u064F\u0644\u063A\u064A \u0637\u0644\u0628 \u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629" : "\u0623\u0644\u063A\u064A\u062A \u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629");
      return "none";
    }
    await getProfiles([userId]);
    const target = profilesCache.get(userId);
    const next = isPrivateProfile(target) ? "pending" : "accepted";
    const { error } = await sb.from("follows").insert({ follower_id: me.id, followee_id: userId, status: next });
    if (error) {
      toast("\u062A\u0639\u0630\u0651\u0631\u062A \u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629: " + friendlyErr(error));
      return state;
    }
    toast(next === "pending" ? "\u0623\u064F\u0631\u0633\u0644 \u0637\u0644\u0628 \u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629 \u{1F512}" : "\u062A\u062A\u0627\u0628\u0639 \u0627\u0644\u0622\u0646 \u2713");
    return next;
  }
  var followBtnLabel = (state) => state === "accepted" ? "\u0623\u062A\u0627\u0628\u0639 \u2713" : state === "pending" ? "\u0637\u0644\u0628 \u0645\u064F\u0631\u0633\u0644" : "\u0645\u062A\u0627\u0628\u0639\u0629";
  async function searchUsers(q, limit = 20) {
    const term = q.trim().toLowerCase().replace(/^@/, "");
    if (term.length < 2) return [];
    const like = "%" + term.replace(/[%_\\]/g, "\\$&") + "%";
    const [{ data: byUser }, { data: byName }] = await Promise.all([
      sb.from("profiles").select("*").ilike("username", like).limit(limit),
      sb.from("profiles").select("*").ilike("display_name", like).limit(limit)
    ]);
    const seen = /* @__PURE__ */ new Map();
    [...byUser || [], ...byName || []].forEach((p) => {
      if (!seen.has(p.id)) {
        seen.set(p.id, p);
        profilesCache.set(p.id, p);
      }
    });
    const rank = (p) => {
      const u = (p.username || "").toLowerCase();
      const n = (p.display_name || "").toLowerCase();
      if (u === term) return 0;
      if (u.startsWith(term)) return 1;
      if (n.startsWith(term)) return 2;
      if (u.includes(term)) return 3;
      return 4;
    };
    return [...seen.values()].sort((a, b) => rank(a) - rank(b) || (a.username || "").localeCompare(b.username || "")).slice(0, limit);
  }
  function userRowHtml(p, state) {
    return `<div class="chat-row" data-user-row="${p.id}" role="button" tabindex="0">
    ${avatarHtml(p)}
    <span class="row-main"><b>${esc(p.display_name || p.username)}${isPrivateProfile(p) ? " \u{1F512}" : ""}</b>
    <small dir="ltr">@${esc(p.username)}</small></span>
    ${p.id === me.id ? `<small style="color:var(--muted)">\u0623\u0646\u062A</small>` : `<button class="u-follow-chip ${state === "accepted" ? "on" : state === "pending" ? "pending" : ""}"
           data-follow-user="${p.id}" data-follow-state="${state}">${followBtnLabel(state)}</button>`}
  </div>`;
  }
  function wireUserRows(box) {
    box.querySelectorAll("[data-user-row]").forEach((row) => {
      row.onclick = (e) => {
        if (e.target.closest("[data-follow-user]")) return;
        openUserProfile(row.dataset.userRow);
      };
    });
    box.querySelectorAll("[data-follow-user]").forEach((b) => {
      b.onclick = async (e) => {
        e.stopPropagation();
        b.disabled = true;
        const next = await toggleFollowUser(b.dataset.followUser, b.dataset.followState);
        b.dataset.followState = next;
        b.textContent = followBtnLabel(next);
        b.className = "u-follow-chip" + (next === "accepted" ? " on" : next === "pending" ? " pending" : "");
        b.disabled = false;
      };
    });
  }
  async function openUserProfile(userId) {
    var _a4;
    await getProfiles([userId]);
    let p = profilesCache.get(userId);
    if (!p) {
      const { data } = await sb.from("profiles").select("*").eq("id", userId).maybeSingle();
      p = data;
      if (p) profilesCache.set(p.id, p);
    }
    if (!p) return toast("\u0644\u0645 \u064A\u0648\u062C\u062F \u0647\u0630\u0627 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645");
    const mine = userId === me.id;
    const priv = isPrivateProfile(p);
    openModal(`<div class="pf-page">
    <div class="pf-head">${avatarHtml(p)}
      <h3>${esc(p.display_name || p.username)}</h3>
      <span class="pf-username" dir="ltr">@${esc(p.username)}</span>
      ${priv ? `<span class="pf-private-badge">\u{1F512} \u062D\u0633\u0627\u0628 \u062E\u0627\u0635</span>` : ""}
      ${p.about && ((_a4 = p.privacy) == null ? void 0 : _a4.about) !== "nobody" ? `<p class="pf-about">${esc(p.about)}</p>` : ""}
    </div>
    <div class="pf-stats" id="pf-stats"><span>\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0645\u064A\u0644\u2026</span></div>
    <div class="pf-actions" id="pf-actions"></div>
    <div id="pf-requests"></div>
    <div id="pf-body"><div class="empty">\u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0631\u064A\u0644\u0627\u062A\u2026</div></div>
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>
  </div>`);
    $("#m-close").onclick = closeModal;
    const [state, followers, following, reelsRes, blockedRes] = await Promise.all([
      followStateOf(userId),
      sb.from("follows").select("follower_id", { count: "exact", head: true }).eq("followee_id", userId).eq("status", "accepted"),
      sb.from("follows").select("followee_id", { count: "exact", head: true }).eq("follower_id", userId).eq("status", "accepted"),
      sb.from("reels").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(60),
      mine ? Promise.resolve({ data: null }) : sb.from("blocks").select("blocked_id").eq("blocker_id", me.id).eq("blocked_id", userId).maybeSingle()
    ]);
    const statsEl = $("#pf-stats"), actionsEl = $("#pf-actions"), bodyEl = $("#pf-body");
    if (!statsEl) return;
    const rows = reelsRes.data || [];
    const canSeeContent = mine || !priv || state === "accepted";
    statsEl.innerHTML = `
    <button data-pf-list="reels"><b>${rows.length}</b>\u0631\u064A\u0644</button>
    <button data-pf-list="followers"><b>${followers.count || 0}</b>\u0645\u062A\u0627\u0628\u0650\u0639</button>
    <button data-pf-list="following"><b>${following.count || 0}</b>\u064A\u062A\u0627\u0628\u0639</button>`;
    const blocked = !!blockedRes.data;
    actionsEl.innerHTML = mine ? `<button class="btn primary" id="pf-edit">\u270F\uFE0F \u062A\u0639\u062F\u064A\u0644 \u0645\u0644\u0641\u064A</button>
       <button class="btn" id="pf-share">\u{1F517} \u0645\u0634\u0627\u0631\u0643\u0629 \u062D\u0633\u0627\u0628\u064A</button>` : blocked ? `<button class="btn danger" id="pf-unblock">\u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u062D\u0638\u0631</button>` : `<button class="btn ${state === "none" ? "primary" : ""}" id="pf-follow">${followBtnLabel(state)}</button>
       <button class="btn" id="pf-message">\u{1F4AC} \u0645\u0631\u0627\u0633\u0644\u0629</button>`;
    if (mine) {
      $("#pf-edit").onclick = () => {
        closeModal();
        settingsView = "profile";
        switchPane("settings");
      };
      $("#pf-share").onclick = inviteFriend;
      loadFollowRequests($("#pf-requests"));
    } else if (blocked) {
      $("#pf-unblock").onclick = async () => {
        await sb.from("blocks").delete().eq("blocker_id", me.id).eq("blocked_id", userId);
        toast("\u0623\u064F\u0644\u063A\u064A \u0627\u0644\u062D\u0638\u0631");
        openUserProfile(userId);
      };
    } else {
      $("#pf-follow").onclick = async () => {
        await toggleFollowUser(userId, state);
        openUserProfile(userId);
      };
      $("#pf-message").onclick = () => {
        closeModal();
        startDm(userId);
      };
    }
    statsEl.querySelectorAll("[data-pf-list]").forEach((b) => b.onclick = () => {
      if (b.dataset.pfList === "reels") return;
      if (!canSeeContent) return toast("\u{1F512} \u0642\u0627\u0626\u0645\u0629 \u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628 \u0627\u0644\u062E\u0627\u0635 \u0644\u0644\u0645\u062A\u0627\u0628\u0650\u0639\u064A\u0646 \u0627\u0644\u0645\u0642\u0628\u0648\u0644\u064A\u0646 \u0641\u0642\u0637");
      followListModal(userId, b.dataset.pfList);
    });
    if (!canSeeContent) {
      bodyEl.innerHTML = `<div class="pf-locked"><span class="big">\u{1F512}</span>
      \u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628 \u062E\u0627\u0635<br>\u062A\u0627\u0628\u0639 @${esc(p.username)} \u0644\u062A\u0631\u0649 \u0631\u064A\u0644\u0627\u062A\u0647 \u0628\u0639\u062F \u0642\u0628\u0648\u0644 \u0637\u0644\u0628\u0643</div>`;
      return;
    }
    bodyEl.innerHTML = rows.length ? `<div class="pf-grid">${rows.map((r) => `
        <button data-pf-reel="${r.id}">
          ${r.cover_url ? `<img src="${esc(r.cover_url)}" alt="" loading="lazy">` : `<video src="${esc(r.media_url)}" muted playsinline preload="metadata"></video>`}
          <small>\u{1F441} ${r.view_count || 0}</small>
        </button>`).join("")}</div>` : `<div class="empty">\u0644\u0627 \u0631\u064A\u0644\u0627\u062A \u0628\u0639\u062F</div>`;
    bodyEl.querySelectorAll("[data-pf-reel]").forEach((b) => b.onclick = () => {
      const r = rows.find((x) => x.id === b.dataset.pfReel);
      if (!r) return;
      openModal(`<video src="${esc(r.media_url)}" controls autoplay playsinline
        style="width:100%;max-height:70dvh;border-radius:14px;background:#000"></video>
      ${r.caption ? `<p style="line-height:1.8">${esc(r.caption)}</p>` : ""}
      <div class="modal-actions">
        <button class="btn" id="pf-reel-back">\u0631\u062C\u0648\u0639 \u0644\u0644\u0645\u0644\u0641</button>
        <button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
      $("#m-close").onclick = closeModal;
      $("#pf-reel-back").onclick = () => openUserProfile(userId);
    });
  }
  async function followListModal(userId, kind) {
    const col = kind === "followers" ? "followee_id" : "follower_id";
    const other = kind === "followers" ? "follower_id" : "followee_id";
    const { data } = await sb.from("follows").select(other).eq(col, userId).eq("status", "accepted").limit(200);
    const ids = (data || []).map((r) => r[other]);
    await getProfiles(ids);
    const states = /* @__PURE__ */ new Map();
    if (ids.length) {
      const { data: mine } = await sb.from("follows").select("followee_id,status").eq("follower_id", me.id).in("followee_id", ids);
      (mine || []).forEach((r) => states.set(r.followee_id, r.status));
    }
    openModal(`<h3>${kind === "followers" ? "\u0627\u0644\u0645\u062A\u0627\u0628\u0650\u0639\u0648\u0646" : "\u064A\u062A\u0627\u0628\u0639"} (${ids.length})</h3>
    <div id="pf-list">${ids.map((id) => {
      const p = profilesCache.get(id);
      return p ? userRowHtml(p, states.get(id) || "none") : "";
    }).join("") || `<div class="empty">\u0644\u0627 \u0623\u062D\u062F \u0628\u0639\u062F</div>`}</div>
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    wireUserRows($("#pf-list"));
  }
  async function loadFollowRequests(box) {
    if (!box) return;
    const { data } = await sb.from("follows").select("*").eq("followee_id", me.id).eq("status", "pending").order("created_at", { ascending: false });
    const reqs = data || [];
    if (!reqs.length) {
      box.innerHTML = "";
      return;
    }
    await getProfiles(reqs.map((r) => r.follower_id));
    box.innerHTML = `<div class="strip-title">\u0637\u0644\u0628\u0627\u062A \u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629 (${reqs.length})</div>
    <div style="padding:0 16px">${reqs.map((r) => {
      const p = profilesCache.get(r.follower_id);
      return `<div class="req-row">${avatarHtml(p)}
        <span class="row-main"><b>${esc((p == null ? void 0 : p.display_name) || (p == null ? void 0 : p.username) || "")}</b>
        <small dir="ltr">@${esc((p == null ? void 0 : p.username) || "")}</small></span>
        <button class="btn primary" data-req-accept="${r.follower_id}">\u0642\u0628\u0648\u0644</button>
        <button class="btn danger" data-req-reject="${r.follower_id}">\u0631\u0641\u0636</button></div>`;
    }).join("")}</div>`;
    box.querySelectorAll("[data-req-accept]").forEach((b) => b.onclick = async () => {
      const { error } = await sb.from("follows").update({ status: "accepted" }).eq("follower_id", b.dataset.reqAccept).eq("followee_id", me.id);
      toast(error ? "\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u0642\u0628\u0648\u0644: " + friendlyErr(error) : "\u0642\u064F\u0628\u0644 \u0637\u0644\u0628 \u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629 \u2713");
      openUserProfile(me.id);
    });
    box.querySelectorAll("[data-req-reject]").forEach((b) => b.onclick = async () => {
      const { error } = await sb.from("follows").delete().eq("follower_id", b.dataset.reqReject).eq("followee_id", me.id);
      toast(error ? "\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u0631\u0641\u0636: " + friendlyErr(error) : "\u0631\u064F\u0641\u0636 \u0627\u0644\u0637\u0644\u0628");
      openUserProfile(me.id);
    });
  }
  async function discoverPeople(limit = 12) {
    const [{ data: people }, { data: mine }, { data: followers }] = await Promise.all([
      sb.from("profiles").select("*").neq("id", me.id).order("created_at", { ascending: false }).limit(60),
      sb.from("follows").select("followee_id,status").eq("follower_id", me.id),
      sb.from("follows").select("follower_id").eq("followee_id", me.id).eq("status", "accepted")
    ]);
    const followed = new Set((mine || []).map((r) => r.followee_id));
    const followsMe = new Set((followers || []).map((r) => r.follower_id));
    let blocked = /* @__PURE__ */ new Set();
    try {
      const { data } = await sb.from("blocks").select("blocked_id").eq("blocker_id", me.id);
      blocked = new Set((data || []).map((r) => r.blocked_id));
    } catch (e) {
    }
    const dismissed = new Set(JSON.parse(localStorage.getItem("hadrah-discover-dismissed") || "[]"));
    return (people || []).filter((p) => !followed.has(p.id) && !blocked.has(p.id) && !dismissed.has(p.id)).sort((a, b) => (followsMe.has(b.id) ? 1 : 0) - (followsMe.has(a.id) ? 1 : 0)).slice(0, limit).map((p) => {
      profilesCache.set(p.id, p);
      return { p, followsMe: followsMe.has(p.id) };
    });
  }
  function discoverCardsHtml(list) {
    if (!list.length) return `<div class="empty">\u0644\u0627 \u0627\u0642\u062A\u0631\u0627\u062D\u0627\u062A \u062C\u062F\u064A\u062F\u0629 \u0627\u0644\u0622\u0646 \u2014 \u0627\u0628\u062D\u062B \u0628\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0645\u0646 \u0632\u0631 \u{1F50D} \u0623\u0633\u0641\u0644 \u0627\u0644\u0634\u0627\u0634\u0629</div>`;
    return `<div class="ig-discover">${list.map(({ p, followsMe }) => `
    <div class="ig-card" data-card="${p.id}">
      <button class="ig-card-x" data-dismiss="${p.id}" title="\u0625\u062E\u0641\u0627\u0621 \u0627\u0644\u0627\u0642\u062A\u0631\u0627\u062D" aria-label="\u0625\u062E\u0641\u0627\u0621 \u0627\u0644\u0627\u0642\u062A\u0631\u0627\u062D">\u2715</button>
      <button class="ig-card-main" data-open-user="${p.id}">
        ${avatarHtml(p)}
        <b>${esc(p.display_name || p.username)}${isPrivateProfile(p) ? " \u{1F512}" : ""}</b>
        <small dir="ltr">@${esc(p.username)}</small>
        <small class="ig-card-hint">${followsMe ? "\u064A\u062A\u0627\u0628\u0639\u0643" : "\u0645\u0642\u062A\u0631\u062D \u0644\u0643"}</small>
      </button>
      <button class="ig-follow-btn" data-follow-user="${p.id}" data-follow-state="none">\u0645\u062A\u0627\u0628\u0639\u0629</button>
    </div>`).join("")}</div>`;
  }
  function wireDiscover(box) {
    if (!box) return;
    box.querySelectorAll("[data-open-user]").forEach((b) => b.onclick = () => openUserProfile(b.dataset.openUser));
    box.querySelectorAll("[data-dismiss]").forEach((b) => b.onclick = () => {
      const dismissed = new Set(JSON.parse(localStorage.getItem("hadrah-discover-dismissed") || "[]"));
      dismissed.add(b.dataset.dismiss);
      localStorage.setItem("hadrah-discover-dismissed", JSON.stringify([...dismissed].slice(-200)));
      const card = box.querySelector(`[data-card="${b.dataset.dismiss}"]`);
      if (card) card.remove();
    });
    box.querySelectorAll("[data-follow-user]").forEach((b) => {
      b.onclick = async () => {
        b.disabled = true;
        const next = await toggleFollowUser(b.dataset.followUser, b.dataset.followState);
        b.dataset.followState = next;
        b.textContent = followBtnLabel(next);
        b.classList.toggle("on", next !== "none");
        b.disabled = false;
      };
    });
  }
  async function renderOwnProfile(body) {
    body.innerHTML = `
    <div class="topbar ig-topbar">
      <button id="set-back" style="font-size:1.2rem">\u2192</button>
      <div class="brand"><span dir="ltr">@${esc(me.username)}</span>${isPrivateProfile(me) ? " \u{1F512}" : ""}</div>
      <button id="ig-share-top" title="\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062E\u0635\u064A" aria-label="\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062E\u0635\u064A">\u{1F517}</button>
    </div>
    <div class="ig-profile">
      <div class="ig-head-row">
        <button class="ig-avatar-wrap" id="ig-note" title="\u0645\u0644\u0627\u062D\u0638\u062A\u064A">
          <span class="ig-note-bubble" id="ig-note-bubble">\u0634\u0627\u0631\u0643 \u0645\u0644\u0627\u062D\u0638\u0629\u2026</span>
          ${avatarHtml(me)}
        </button>
        <div class="ig-stats" id="ig-stats">
          <span><b>\u2026</b>\u0645\u0646\u0634\u0648\u0631</span><span><b>\u2026</b>\u0645\u062A\u0627\u0628\u0650\u0639</span><span><b>\u2026</b>\u0623\u062A\u0627\u0628\u0639</span>
        </div>
      </div>
      <div class="ig-bio">
        <b>${esc(me.display_name || me.username)}</b>
        ${me.about ? `<p>${esc(me.about)}</p>` : ""}
      </div>
      <div class="ig-actions">
        <button class="btn" id="ig-edit">\u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062E\u0635\u064A</button>
        <button class="btn" id="ig-share">\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0634\u062E\u0635\u064A</button>
        <button class="btn ig-add-friend" id="ig-find" title="\u0628\u062D\u062B \u0627\u0644\u0623\u0635\u062F\u0642\u0627\u0621" aria-label="\u0628\u062D\u062B \u0627\u0644\u0623\u0635\u062F\u0642\u0627\u0621">\u{1F50D}</button>
      </div>
      <div id="ig-requests"></div>
      <div class="ig-section-head"><b>\u0627\u0633\u062A\u0643\u0634\u0627\u0641 \u0627\u0644\u0623\u0634\u062E\u0627\u0635</b>
        <button id="ig-discover-all">\u0639\u0631\u0636 \u0627\u0644\u0643\u0644</button></div>
      <div id="ig-discover"><div class="empty">\u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0627\u0642\u062A\u0631\u0627\u062D\u0627\u062A\u2026</div></div>
      <div class="ig-tabs"><span class="on" title="\u0627\u0644\u0631\u064A\u0644\u0627\u062A">\u{1F3AC}</span></div>
      <div id="ig-grid"><div class="empty">\u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u0631\u064A\u0644\u0627\u062A\u064A\u2026</div></div>
    </div>`;
    bindBack();
    $("#ig-edit").onclick = () => {
      settingsView = "profile-edit";
      renderSettings();
    };
    $("#ig-share").onclick = inviteFriend;
    $("#ig-share-top").onclick = inviteFriend;
    $("#ig-find").onclick = () => openFriendSearch();
    $("#ig-discover-all").onclick = () => openFriendSearch();
    let myNote = null;
    $("#ig-note").onclick = () => noteModal(myNote);
    loadFollowRequests($("#ig-requests"));
    const [followers, following, reelsRes, noteRes, suggestions] = await Promise.all([
      sb.from("follows").select("follower_id", { count: "exact", head: true }).eq("followee_id", me.id).eq("status", "accepted"),
      sb.from("follows").select("followee_id", { count: "exact", head: true }).eq("follower_id", me.id).eq("status", "accepted"),
      sb.from("reels").select("*").eq("user_id", me.id).order("created_at", { ascending: false }).limit(60),
      sb.from("notes").select("*").eq("user_id", me.id).order("created_at", { ascending: false }).limit(1),
      discoverPeople()
    ]);
    if (settingsView !== "profile" || !$("#ig-stats")) return;
    myNote = (noteRes.data || [])[0] || null;
    if (myNote == null ? void 0 : myNote.body) $("#ig-note-bubble").textContent = myNote.body;
    else if (myNote == null ? void 0 : myNote.song_title) $("#ig-note-bubble").textContent = "\u{1F3B5} " + myNote.song_title;
    const rows = reelsRes.data || [];
    $("#ig-stats").innerHTML = `
    <button data-ig-list="reels"><b>${rows.length}</b>\u0645\u0646\u0634\u0648\u0631</button>
    <button data-ig-list="followers"><b>${followers.count || 0}</b>\u0645\u062A\u0627\u0628\u0650\u0639</button>
    <button data-ig-list="following"><b>${following.count || 0}</b>\u0623\u062A\u0627\u0628\u0639</button>`;
    document.querySelectorAll("[data-ig-list]").forEach((b) => b.onclick = () => {
      if (b.dataset.igList !== "reels") followListModal(me.id, b.dataset.igList);
    });
    const discoverBox = $("#ig-discover");
    discoverBox.innerHTML = discoverCardsHtml(suggestions);
    wireDiscover(discoverBox);
    const grid = $("#ig-grid");
    grid.innerHTML = rows.length ? `<div class="pf-grid">${rows.map((r) => `
        <button data-ig-reel="${r.id}">
          ${r.cover_url ? `<img src="${esc(r.cover_url)}" alt="" loading="lazy">` : `<video src="${esc(r.media_url)}" muted playsinline preload="metadata"></video>`}
          <small>\u{1F441} ${r.view_count || 0}</small>
        </button>`).join("")}</div>` : `<div class="empty">\u0644\u0627 \u0645\u0646\u0634\u0648\u0631\u0627\u062A \u0628\u0639\u062F \u2014 \u0627\u0646\u0634\u0631 \u0623\u0648\u0644 \u0631\u064A\u0644 \u0645\u0646 \u062A\u0628\u0648\u064A\u0628 \u0627\u0644\u0631\u064A\u0644\u0627\u062A \u{1F3AC}</div>`;
    grid.querySelectorAll("[data-ig-reel]").forEach((b) => b.onclick = () => {
      const r = rows.find((x) => x.id === b.dataset.igReel);
      if (!r) return;
      openModal(`<video src="${esc(r.media_url)}" controls autoplay playsinline
        style="width:100%;max-height:70dvh;border-radius:14px;background:#000"></video>
      ${r.caption ? `<p style="line-height:1.8">${esc(r.caption)}</p>` : ""}
      <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
      $("#m-close").onclick = closeModal;
    });
  }
  async function openFriendSearch() {
    openModal(`<h3>\u{1F50D} \u0628\u062D\u062B \u0627\u0644\u0623\u0635\u062F\u0642\u0627\u0621</h3>
    <label>\u0627\u0628\u062D\u062B \u0628\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0623\u0648 \u0627\u0644\u0627\u0633\u0645
      <input type="text" id="friend-search" dir="ltr" placeholder="username" autocomplete="off">
    </label>
    <div id="friend-results"><div class="empty">\u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0627\u0642\u062A\u0631\u0627\u062D\u0627\u062A\u2026</div></div>
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    const input = $("#friend-search");
    input.focus();
    const suggestions = await discoverPeople();
    const box0 = $("#friend-results");
    if (box0 && !input.value.trim()) {
      box0.innerHTML = `<div class="strip-title" style="padding-inline:0">\u0627\u0633\u062A\u0643\u0634\u0627\u0641 \u0627\u0644\u0623\u0634\u062E\u0627\u0635</div>` + discoverCardsHtml(suggestions);
      wireDiscover(box0);
    }
    let searchSeq2 = 0;
    input.addEventListener("input", async () => {
      const q = input.value.trim();
      const seq = ++searchSeq2;
      const box = $("#friend-results");
      if (!box) return;
      if (q.replace(/^@/, "").length < 2) {
        box.innerHTML = `<div class="strip-title" style="padding-inline:0">\u0627\u0633\u062A\u0643\u0634\u0627\u0641 \u0627\u0644\u0623\u0634\u062E\u0627\u0635</div>` + discoverCardsHtml(suggestions);
        wireDiscover(box);
        return;
      }
      const people = await searchUsers(q);
      if (seq !== searchSeq2 || !$("#friend-results")) return;
      const states = /* @__PURE__ */ new Map();
      if (people.length) {
        const { data: mine } = await sb.from("follows").select("followee_id,status").eq("follower_id", me.id).in("followee_id", people.map((p) => p.id));
        (mine || []).forEach((r) => states.set(r.followee_id, r.status));
      }
      box.innerHTML = people.map((p) => userRowHtml(p, states.get(p.id) || "none")).join("") || `<div class="empty">\u0644\u0627 \u0645\u0633\u062A\u062E\u062F\u0645 \u0628\u0647\u0630\u0627 \u0627\u0644\u0627\u0633\u0645 \u0628\u0639\u062F \u2014 \u062C\u0631\u0651\u0628 \u062C\u0632\u0621\u0627\u064B \u0645\u0646 \u0627\u0644\u0627\u0633\u0645</div>`;
      wireUserRows(box);
    });
  }
  var SEARCH_FILTERS = [
    ["all", "\u0627\u0644\u0643\u0644"],
    ["unread", "\u063A\u064A\u0631 \u0645\u0642\u0631\u0648\u0621\u0629"],
    ["image", "\u0635\u0648\u0631"],
    ["video", "\u0641\u064A\u062F\u064A\u0648"],
    ["links", "\u0631\u0648\u0627\u0628\u0637"],
    ["gif", "GIF"],
    ["voice", "\u0635\u0648\u062A\u064A\u0629"],
    ["file", "\u0645\u0633\u062A\u0646\u062F\u0627\u062A"],
    ["sticker", "\u0645\u0644\u0635\u0642\u0627\u062A"],
    ["poll", "\u0627\u0633\u062A\u0637\u0644\u0627\u0639\u0627\u062A"],
    ["event", "\u0645\u0646\u0627\u0633\u0628\u0627\u062A"]
  ];
  var searchFilter = "all";
  function openSearchOverlay() {
    const cs = $("#chat-search");
    if (cs) cs.blur();
    const ov = $("#search-overlay");
    ov.classList.remove("hidden");
    const recent = JSON.parse(localStorage.getItem("hadrah-recent-search") || "[]");
    ov.innerHTML = `
    <div class="s-head"><button id="search-back" style="font-size:1.25rem">\u2192</button>
      <input id="search-input" placeholder="\u0627\u0633\u0623\u0644 \u0645\u0633\u0627\u0639\u062F \u0647\u062F\u0631\u0647 \u0623\u0648 \u0627\u0628\u062D\u062B" autocomplete="off"></div>
    <div class="s-chips">${SEARCH_FILTERS.map(([f, label]) => `<button class="chip ${searchFilter === f ? "active" : ""}" data-sfilter="${f}">${label}</button>`).join("")}</div>
    <div id="search-results">
      ${recent.length ? `<div class="strip-title" style="padding-inline:0">\u0639\u0645\u0644\u064A\u0627\u062A \u0628\u062D\u062B \u0623\u062E\u064A\u0631\u0629
        <button id="search-clear" style="color:var(--danger);font-weight:700">\u0645\u0633\u062D \u0627\u0644\u0643\u0644</button></div>
        ${recent.map((r) => `<button class="pick-row" data-recent="${esc(r)}">\u{1F550} ${esc(r)}</button>`).join("")}` : ""}
    </div>`;
    const input = $("#search-input");
    input.focus();
    $("#search-back").onclick = closeSearchOverlay;
    const clear = $("#search-clear");
    if (clear) clear.onclick = () => {
      localStorage.removeItem("hadrah-recent-search");
      openSearchOverlay();
    };
    ov.querySelectorAll("[data-recent]").forEach((b) => b.onclick = () => {
      input.value = b.dataset.recent;
      runSearch(input.value);
    });
    ov.querySelectorAll("[data-sfilter]").forEach((b) => b.onclick = () => {
      searchFilter = b.dataset.sfilter;
      ov.querySelectorAll("[data-sfilter]").forEach((c) => c.classList.toggle("active", c === b));
      runSearch(input.value);
    });
    let debounce;
    input.addEventListener("input", () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => runSearch(input.value), 300);
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && input.value.trim()) saveRecentSearch(input.value.trim());
    });
  }
  function closeSearchOverlay() {
    $("#search-overlay").classList.add("hidden");
    $("#search-overlay").innerHTML = "";
    searchQuery = "";
    const cs = $("#chat-search");
    if (cs) cs.value = "";
    renderChatList();
  }
  function saveRecentSearch(q) {
    let recent = JSON.parse(localStorage.getItem("hadrah-recent-search") || "[]");
    recent = [q, ...recent.filter((r) => r !== q)].slice(0, 10);
    localStorage.setItem("hadrah-recent-search", JSON.stringify(recent));
  }
  var searchSeq = 0;
  var LINK_RE = /https?:\/\/[^\s<>"']+/gi;
  var extractLinks = (text) => [...String(text || "").matchAll(LINK_RE)].map((m) => m[0]);
  function searchMatches(m, q, filter2) {
    var _a4, _b;
    const text = msgText(m);
    if (filter2 === "links" && !extractLinks(text).length) return false;
    if (["image", "video", "gif", "voice", "file", "sticker", "poll", "event"].includes(filter2) && m.kind !== filter2) return false;
    if (!q) return true;
    const hay = (text + " " + (m.file_name || "") + " " + (((_a4 = m.meta) == null ? void 0 : _a4.question) || "") + " " + (((_b = m.meta) == null ? void 0 : _b.title) || "")).toLowerCase();
    return hay.includes(q.toLowerCase());
  }
  async function runSearch(raw) {
    const q = raw.trim();
    const box = $("#search-results");
    if (!box) return;
    if (!q && searchFilter === "all") {
      openSearchOverlay();
      return;
    }
    const seq = ++searchSeq;
    box.innerHTML = `<div class="empty">\u062C\u0627\u0631\u064D \u0627\u0644\u0628\u062D\u062B \u0641\u064A \u0643\u0644 \u0645\u062D\u0627\u062F\u062B\u0627\u062A\u0643\u2026</div>`;
    const metaRow = q ? `<button class="chat-row meta" id="search-meta">
      <span class="avatar meta-avatar">\u2728</span>
      <span class="row-main"><b>\u0627\u0633\u0623\u0644 \u0645\u0633\u0627\u0639\u062F \u0647\u062F\u0631\u0647 \u2728</b><small>${esc(q)}</small></span>
      <span class="badge-free">\u{1F4CC}</span></button>` : "";
    let peopleHtml = "";
    if (q.replace(/^@/, "").length >= 2 && searchFilter === "all") {
      const people = await searchUsers(q, 8);
      if (seq !== searchSeq) return;
      if (people.length) {
        const states = /* @__PURE__ */ new Map();
        const { data: mine } = await sb.from("follows").select("followee_id,status").eq("follower_id", me.id).in("followee_id", people.map((p) => p.id));
        (mine || []).forEach((r) => states.set(r.followee_id, r.status));
        peopleHtml = `<div class="strip-title" style="padding-inline:0">\u0627\u0644\u0623\u0634\u062E\u0627\u0635</div>
        <div id="search-people">${people.map((p) => userRowHtml(p, states.get(p.id) || "none")).join("")}</div>`;
      }
    }
    const chatHits = chats.filter((e) => (!q || chatTitle(e).toLowerCase().includes(q.toLowerCase())) && (searchFilter !== "unread" || e.unread > 0));
    let msgHits = [];
    const myChatIds = chats.map((c) => c.chat.id);
    if (myChatIds.length) {
      const kindFilter = ["image", "video", "gif", "voice", "file", "sticker", "poll", "event"].includes(searchFilter) ? searchFilter : null;
      const queries = [];
      let query = sb.from("messages").select("*").in("chat_id", myChatIds).order("created_at", { ascending: false }).limit(kindFilter || searchFilter === "links" ? 200 : 80);
      if (kindFilter) query = query.eq("kind", kindFilter);
      if (searchFilter === "links") query = query.ilike("body", "%http%");
      if (q && !kindFilter && searchFilter !== "links")
        query = query.ilike("body", "%" + q.replace(/[%_\\]/g, "\\$&") + "%");
      queries.push(query);
      if (q || searchFilter === "links")
        queries.push(sb.from("messages").select("*").in("chat_id", myChatIds).order("created_at", { ascending: false }).limit(300));
      const results = await Promise.all(queries);
      if (seq !== searchSeq) return;
      const byId = /* @__PURE__ */ new Map();
      results.forEach(({ data }) => (data || []).forEach((m) => byId.set(m.id, m)));
      msgHits = [...byId.values()];
      await decryptMessages(msgHits);
      msgHits = msgHits.filter((m) => searchMatches(m, q, searchFilter));
      if (searchFilter === "unread") {
        const unreadIds = new Set(chats.filter((e) => e.unread > 0).map((e) => e.chat.id));
        msgHits = msgHits.filter((m) => unreadIds.has(m.chat_id));
      }
      msgHits.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      msgHits = msgHits.slice(0, 200);
      await getProfiles(msgHits.map((m) => m.sender_id));
    }
    if (seq !== searchSeq) return;
    const chatName = (m) => {
      const entry = chats.find((c) => c.chat.id === m.chat_id);
      return entry ? chatTitle(entry) : "";
    };
    const senderName = (m) => {
      const p = profilesCache.get(m.sender_id);
      return m.sender_id === me.id ? "\u0623\u0646\u062A" : (p == null ? void 0 : p.display_name) || (p == null ? void 0 : p.username) || "";
    };
    const rowMeta = (m) => `${esc(chatName(m))} \xB7 ${esc(senderName(m))} \xB7 ${fmtDay(m.created_at)}`;
    let resultsHtml = "";
    if (searchFilter === "image" && msgHits.length) {
      resultsHtml = `<div class="s-photo-grid">${msgHits.filter((m) => m.media_url).map((m) => `
      <button data-search-msg="${m.id}" data-search-chatid="${m.chat_id}"
        title="${esc(chatName(m))}">
        <img src="${esc(m.media_url)}" alt="\u0635\u0648\u0631\u0629" loading="lazy">
        <small>${esc(chatName(m))} \xB7 ${fmtDay(m.created_at)}</small>
      </button>`).join("")}</div>`;
    } else {
      resultsHtml = msgHits.map((m) => {
        if (searchFilter === "links") {
          const links = extractLinks(msgText(m));
          return links.map((url) => {
            let host = url;
            try {
              host = new URL(url).hostname;
            } catch (e) {
            }
            return `<div class="chat-row" data-search-msg="${m.id}" data-search-chatid="${m.chat_id}" role="button" tabindex="0">
            <span class="s-doc-ic">\u{1F517}</span>
            <span class="row-main"><b dir="ltr" style="text-align:right">${esc(host)}</b>
            <small dir="ltr" style="text-align:right">${esc(url)}</small>
            <small>${rowMeta(m)}</small></span>
            <a class="s-open" href="${esc(url)}" target="_blank" rel="noopener noreferrer"
              data-open-link title="\u0641\u062A\u062D \u0627\u0644\u0631\u0627\u0628\u0637">\u2197</a></div>`;
          }).join("");
        }
        if (m.kind === "image" && m.media_url)
          return `<button class="chat-row" data-search-msg="${m.id}" data-search-chatid="${m.chat_id}">
          <img class="s-thumb" src="${esc(m.media_url)}" alt="\u0635\u0648\u0631\u0629" loading="lazy">
          <span class="row-main"><b>${esc(msgText(m) || "\u{1F4F7} \u0635\u0648\u0631\u0629")}</b>
          <small>${rowMeta(m)}</small></span></button>`;
        if (m.kind === "file")
          return `<div class="chat-row" data-search-msg="${m.id}" data-search-chatid="${m.chat_id}" role="button" tabindex="0">
          <span class="s-doc-ic">\u{1F4CE}</span>
          <span class="row-main"><b>${esc(m.file_name || "\u0645\u0644\u0641")}</b>
          <small>${m.file_size ? fmtSize(m.file_size) + " \xB7 " : ""}${rowMeta(m)}</small></span>
          ${m.media_url ? `<a class="s-open" href="${esc(m.media_url)}" target="_blank"
            rel="noopener noreferrer" data-open-link title="\u0641\u062A\u062D \u0627\u0644\u0645\u0633\u062A\u0646\u062F">\u2B07</a>` : ""}</div>`;
        const sender = profilesCache.get(m.sender_id);
        return `<button class="chat-row" data-search-msg="${m.id}" data-search-chatid="${m.chat_id}">
        ${avatarHtml(sender)}<span class="row-main"><b>${esc(previewText(m))}</b>
        <small>${rowMeta(m)}</small></span></button>`;
      }).join("");
    }
    const filterLabel = (SEARCH_FILTERS.find(([f]) => f === searchFilter) || [])[1] || "";
    box.innerHTML = metaRow + peopleHtml + (chatHits.length && (searchFilter === "all" || searchFilter === "unread") ? `<div class="strip-title" style="padding-inline:0">\u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0627\u062A</div>` + chatHits.map((e) => `
        <button class="chat-row" data-search-chat="${e.chat.id}">${chatAvatar(e)}
        <span class="row-main"><b>${esc(chatTitle(e))}</b><small>${esc(previewText(e.last))}</small></span></button>`).join("") : "") + `<div class="strip-title" style="padding-inline:0">${searchFilter === "all" ? "\u0627\u0644\u0631\u0633\u0627\u0626\u0644" : filterLabel}
      (${msgHits.length})</div><div class="s-note">\u{1F512} \u0646\u0635\u0648\u0635 \u0648\u0631\u0648\u0627\u0628\u0637 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0627\u062A \u0627\u0644\u0645\u0634\u0641\u0651\u0631\u0629 \u0637\u0631\u0641\u0627\u064B \u0644\u0637\u0631\u0641 \u062A\u064F\u0628\u062D\u062B
      <b>\u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0643 \u0641\u0642\u0637</b> \u0628\u0639\u062F \u0641\u0643\u0651\u0647\u0627 \u0645\u062D\u0644\u064A\u0627\u064B (\u0623\u062D\u062F\u062B \u0663\u0660\u0660 \u0631\u0633\u0627\u0644\u0629) \u0648\u0644\u0627 \u062A\u0635\u0644 \u0627\u0644\u062E\u0627\u062F\u0645 \u0623\u0628\u062F\u0627\u064B.
      \u0627\u0644\u0635\u0648\u0631 \u0648\u0627\u0644\u0645\u0633\u062A\u0646\u062F\u0627\u062A \u0648\u0627\u0644\u0631\u0648\u0627\u0628\u0637 \u063A\u064A\u0631 \u0627\u0644\u0645\u0634\u0641\u0651\u0631\u0629 \u062A\u064F\u0628\u062D\u062B \u0639\u0628\u0631 \u0643\u0644 \u0645\u062D\u0627\u062F\u062B\u0627\u062A\u0643.</div>` + (resultsHtml || `<div class="empty">\u0644\u0627 \u0646\u062A\u0627\u0626\u062C${q ? " \u0639\u0646 \xAB" + esc(q) + "\xBB" : ""} \u0641\u064A ${esc(filterLabel)}</div>`);
    const meta = $("#search-meta");
    if (meta) meta.onclick = () => {
      saveRecentSearch(q);
      closeSearchOverlay();
      openAssistant(q, true);
    };
    const peopleBox = $("#search-people");
    if (peopleBox) wireUserRows(peopleBox);
    box.querySelectorAll("[data-search-chat]").forEach((b) => b.onclick = () => {
      if (q) saveRecentSearch(q);
      closeSearchOverlay();
      openChat(b.dataset.searchChat);
    });
    box.querySelectorAll("[data-search-msg]").forEach((b) => b.onclick = (e) => {
      if (e.target.closest("[data-open-link]")) return;
      if (q) saveRecentSearch(q);
      closeSearchOverlay();
      openChat(b.dataset.searchChatid, b.dataset.searchMsg);
    });
  }
  var APP_LOCK_KEY = "hadrah-app-lock";
  function appLockCfg() {
    try {
      return JSON.parse(localStorage.getItem(APP_LOCK_KEY) || "null");
    } catch (e) {
      return null;
    }
  }
  function saveAppLockCfg(cfg) {
    if (cfg) localStorage.setItem(APP_LOCK_KEY, JSON.stringify(cfg));
    else localStorage.removeItem(APP_LOCK_KEY);
  }
  async function pinHash(pin, salt) {
    if (!(crypto == null ? void 0 : crypto.subtle)) throw new Error("no-subtle");
    const buf = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(salt + ":" + pin)
    );
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  function newSalt() {
    const a = new Uint8Array(16);
    crypto.getRandomValues(a);
    return [...a].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  function biometricAvailable() {
    try {
      return !!(window.HadrahBiometric && window.HadrahBiometric.isAvailable());
    } catch (e) {
      return false;
    }
  }
  var appLocked = false;
  var lockHiddenAt = 0;
  var lockFails = 0;
  var lockCooldownUntil = 0;
  function lockMsg(t) {
    const el = $("#lock-msg");
    if (el) el.textContent = t || "";
  }
  window.__hadrahBiometricResult = (ok, msg) => {
    if (!appLocked) return;
    if (ok) unlockApp();
    else if (msg) lockMsg(msg);
  };
  function showAppLock(autoBiometric = true) {
    const cfg = appLockCfg();
    if (!cfg) return;
    appLocked = true;
    let ov = $("#app-lock");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "app-lock";
      ov.innerHTML = `<div class="lock-card">
      <div class="lock-icon">\u0647</div>
      <h2>\u0647\u062F\u0631\u0647 \u0645\u0642\u0641\u0644</h2>
      <p>\u0623\u062F\u062E\u0644 \u0631\u0645\u0632 \u0627\u0644\u0642\u0641\u0644 \u0644\u0641\u062A\u062D \u0627\u0644\u062A\u0637\u0628\u064A\u0642</p>
      <input id="lock-pin" type="password" inputmode="numeric" autocomplete="off"
        maxlength="8" placeholder="\u2022\u2022\u2022\u2022" dir="ltr" aria-label="\u0631\u0645\u0632 \u0627\u0644\u0642\u0641\u0644">
      <div id="lock-msg" role="alert"></div>
      <button class="btn primary" id="lock-open" style="width:100%">\u0641\u062A\u062D</button>
      <button class="btn hidden" id="lock-bio" style="width:100%;margin-top:10px">\u{1F446} \u0627\u0644\u0641\u062A\u062D \u0628\u0627\u0644\u0628\u0635\u0645\u0629</button>
      <small>\u0646\u0633\u064A\u062A \u0627\u0644\u0631\u0645\u0632\u061F \u0627\u0645\u0633\u062D \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0645\u0646 \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0647\u0627\u062A\u0641 \u062B\u0645 \u0633\u062C\u0651\u0644 \u062F\u062E\u0648\u0644\u0643 \u0628\u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u062D\u0633\u0627\u0628\u0643.</small>
    </div>`;
      document.body.appendChild(ov);
      $("#lock-open").onclick = tryUnlockPin;
      $("#lock-pin").addEventListener("keydown", (e) => {
        if (e.key === "Enter") tryUnlockPin();
      });
      $("#lock-bio").onclick = () => {
        try {
          window.HadrahBiometric.authenticate();
        } catch (e) {
          lockMsg("\u062A\u0639\u0630\u0651\u0631\u062A \u0627\u0644\u0628\u0635\u0645\u0629 \u2014 \u0623\u062F\u062E\u0644 \u0627\u0644\u0631\u0645\u0632");
        }
      };
    }
    ov.classList.remove("hidden");
    const pin = $("#lock-pin");
    pin.value = "";
    lockMsg("");
    const bio = $("#lock-bio");
    const useBio = !!(cfg.biometric && biometricAvailable());
    bio.classList.toggle("hidden", !useBio);
    setTimeout(() => {
      try {
        pin.focus();
      } catch (e) {
      }
    }, 60);
    if (useBio && autoBiometric)
      setTimeout(() => {
        if (appLocked) bio.click();
      }, 400);
  }
  function unlockApp() {
    appLocked = false;
    lockFails = 0;
    lockCooldownUntil = 0;
    const ov = $("#app-lock");
    if (ov) ov.classList.add("hidden");
  }
  async function tryUnlockPin() {
    const cfg = appLockCfg();
    if (!cfg) return unlockApp();
    const wait = Math.ceil((lockCooldownUntil - Date.now()) / 1e3);
    if (wait > 0) return lockMsg(`\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0643\u062B\u064A\u0631\u0629 \u2014 \u0627\u0646\u062A\u0638\u0631 ${wait} \u062B\u0627\u0646\u064A\u0629`);
    const pin = $("#lock-pin").value.trim();
    if (!/^\d{4,8}$/.test(pin)) return lockMsg("\u0627\u0644\u0631\u0645\u0632 \u0645\u0646 4 \u0625\u0644\u0649 8 \u0623\u0631\u0642\u0627\u0645");
    let hash;
    try {
      hash = await pinHash(pin, cfg.salt);
    } catch (e) {
      return lockMsg("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062A\u062D\u0642\u0642 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632");
    }
    if (hash === cfg.hash) return unlockApp();
    lockFails++;
    $("#lock-pin").value = "";
    if (lockFails >= 5) {
      lockCooldownUntil = Date.now() + 3e4;
      lockFails = 0;
      lockMsg("\u0631\u0645\u0632 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D \u2014 \u062A\u0648\u0642\u0651\u0641 30 \u062B\u0627\u0646\u064A\u0629 \u0628\u0639\u062F 5 \u0645\u062D\u0627\u0648\u0644\u0627\u062A");
    } else lockMsg(`\u0631\u0645\u0632 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D (${lockFails}/5)`);
  }
  function initAppLock() {
    if (appLockCfg()) showAppLock();
    document.addEventListener("visibilitychange", () => {
      const cfg = appLockCfg();
      if (!cfg || appLocked) return;
      if (document.hidden) lockHiddenAt = Date.now();
      else if (lockHiddenAt && Date.now() - lockHiddenAt >= (cfg.timeoutMin || 0) * 6e4)
        showAppLock();
    });
  }
  function renderAppLockSettings(body) {
    const cfg = appLockCfg();
    const bioAvail = biometricAvailable();
    const timeouts = [
      [0, "\u0641\u0648\u0631\u0627\u064B \u0639\u0646\u062F \u0645\u063A\u0627\u062F\u0631\u0629 \u0627\u0644\u062A\u0637\u0628\u064A\u0642"],
      [1, "\u0628\u0639\u062F \u062F\u0642\u064A\u0642\u0629"],
      [5, "\u0628\u0639\u062F 5 \u062F\u0642\u0627\u0626\u0642"],
      [15, "\u0628\u0639\u062F 15 \u062F\u0642\u064A\u0642\u0629"],
      [30, "\u0628\u0639\u062F 30 \u062F\u0642\u064A\u0642\u0629"]
    ];
    const timeoutSel = `<label style="display:flex;flex-direction:column;gap:6px;font-weight:700;margin-bottom:12px">\u0627\u0644\u0642\u0641\u0644 \u0627\u0644\u062A\u0644\u0642\u0627\u0626\u064A
    <select id="al-timeout" style="background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:12px;color:var(--text)">
    ${timeouts.map(([v, t]) => `<option value="${v}"${cfg && cfg.timeoutMin === v ? " selected" : ""}>${t}</option>`).join("")}
    </select></label>`;
    const bioRow = bioAvail ? `<label style="display:flex;gap:10px;align-items:center;font-weight:700;margin-bottom:12px">
        <input type="checkbox" id="al-bio" style="width:auto"${(cfg == null ? void 0 : cfg.biometric) ? " checked" : ""}>
        \u0627\u0644\u0641\u062A\u062D \u0628\u0627\u0644\u0628\u0635\u0645\u0629 / \u0627\u0644\u0648\u062C\u0647</label>` : `<small style="color:var(--muted);display:block;margin-bottom:12px">\u{1F446} \u0627\u0644\u0628\u0635\u0645\u0629 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629 \u0647\u0646\u0627: \u062A\u062D\u062A\u0627\u062C \u062A\u0637\u0628\u064A\u0642 \u0627\u0644\u0623\u0646\u062F\u0631\u0648\u064A\u062F \u0648\u0628\u0635\u0645\u0629 \u0645\u0633\u062C\u0651\u0644\u0629 \u0641\u064A \u0627\u0644\u0647\u0627\u062A\u0641. \u0627\u0644\u0631\u0645\u0632 \u064A\u0639\u0645\u0644 \u0648\u062D\u062F\u0647.</small>`;
    const pinField = (id, label) => `<label style="display:flex;flex-direction:column;gap:6px;font-weight:700;margin-bottom:12px">${label}
    <input type="password" id="${id}" inputmode="numeric" maxlength="8" dir="ltr" autocomplete="off"
      style="background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:12px;color:var(--text)"></label>`;
    body.innerHTML = subHead("\u0642\u0641\u0644 \u0627\u0644\u062A\u0637\u0628\u064A\u0642") + `<div style="padding:0 16px">
    <small style="color:var(--muted);line-height:1.9;display:block;margin-bottom:14px">
      \u{1F510} \u0627\u0644\u0642\u0641\u0644 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632 \u0641\u0642\u0637: \u0627\u0644\u0631\u0645\u0632 \u064A\u064F\u062D\u0641\u0638 \u0645\u062C\u0632\u0651\u0623\u064B \u0648\u0644\u0627 \u064A\u063A\u0627\u062F\u0631 \u0647\u0627\u062A\u0641\u0643\u060C
      \u0648\u0647\u0648 \u064A\u0645\u0646\u0639 \u0641\u062A\u062D \u0627\u0644\u0648\u0627\u062C\u0647\u0629 \u0648\u0644\u0627 \u064A\u0634\u0641\u0651\u0631 \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0646\u0641\u0633\u0647\u0627.</small>
    ${cfg ? `
      ${pinField("al-cur", "\u0627\u0644\u0631\u0645\u0632 \u0627\u0644\u062D\u0627\u0644\u064A")}
      ${pinField("al-new", "\u0631\u0645\u0632 \u062C\u062F\u064A\u062F (\u0627\u062A\u0631\u0643\u0647 \u0641\u0627\u0631\u063A\u0627\u064B \u0644\u0644\u0625\u0628\u0642\u0627\u0621)")}
      ${pinField("al-new2", "\u062A\u0623\u0643\u064A\u062F \u0627\u0644\u0631\u0645\u0632 \u0627\u0644\u062C\u062F\u064A\u062F")}
      ${timeoutSel}${bioRow}
      <button class="btn primary" id="al-save" style="width:100%;margin-bottom:10px">\u062D\u0641\u0638</button>
      <button class="btn" id="al-now" style="width:100%;margin-bottom:10px">\u{1F512} \u0627\u0642\u0641\u0644 \u0627\u0644\u0622\u0646</button>
      <button class="btn danger" id="al-remove" style="width:100%">\u0625\u0632\u0627\u0644\u0629 \u0627\u0644\u0642\u0641\u0644</button>` : `
      ${pinField("al-new", "\u0631\u0645\u0632 \u0627\u0644\u0642\u0641\u0644 (4\u20138 \u0623\u0631\u0642\u0627\u0645)")}
      ${pinField("al-new2", "\u062A\u0623\u0643\u064A\u062F \u0627\u0644\u0631\u0645\u0632")}
      ${timeoutSel}${bioRow}
      <button class="btn primary" id="al-save" style="width:100%">\u062A\u0641\u0639\u064A\u0644 \u0627\u0644\u0642\u0641\u0644</button>`}
  </div>`;
    bindBack();
    const readCommon = () => ({
      timeoutMin: +$("#al-timeout").value,
      biometric: !!($("#al-bio") && $("#al-bio").checked)
    });
    $("#al-save").onclick = async () => {
      const pin = $("#al-new").value.trim(), pin2 = $("#al-new2").value.trim();
      try {
        if (cfg) {
          const cur = $("#al-cur").value.trim();
          if (await pinHash(cur, cfg.salt) !== cfg.hash)
            return toast("\u0627\u0644\u0631\u0645\u0632 \u0627\u0644\u062D\u0627\u0644\u064A \u063A\u064A\u0631 \u0635\u062D\u064A\u062D");
          if (pin) {
            if (!/^\d{4,8}$/.test(pin)) return toast("\u0627\u0644\u0631\u0645\u0632 \u0645\u0646 4 \u0625\u0644\u0649 8 \u0623\u0631\u0642\u0627\u0645");
            if (pin !== pin2) return toast("\u0627\u0644\u0631\u0645\u0632\u0627\u0646 \u063A\u064A\u0631 \u0645\u062A\u0637\u0627\u0628\u0642\u064A\u0646");
            const salt = newSalt();
            saveAppLockCfg({ salt, hash: await pinHash(pin, salt), ...readCommon() });
          } else saveAppLockCfg({ ...cfg, ...readCommon() });
          toast("\u062D\u064F\u0641\u0638\u062A \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0642\u0641\u0644");
        } else {
          if (!/^\d{4,8}$/.test(pin)) return toast("\u0627\u0644\u0631\u0645\u0632 \u0645\u0646 4 \u0625\u0644\u0649 8 \u0623\u0631\u0642\u0627\u0645");
          if (pin !== pin2) return toast("\u0627\u0644\u0631\u0645\u0632\u0627\u0646 \u063A\u064A\u0631 \u0645\u062A\u0637\u0627\u0628\u0642\u064A\u0646");
          const salt = newSalt();
          saveAppLockCfg({ salt, hash: await pinHash(pin, salt), ...readCommon() });
          toast("\u0641\u064F\u0639\u0651\u0644 \u0642\u0641\u0644 \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u{1F510}");
        }
        renderSettings();
      } catch (e) {
        toast("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062D\u0641\u0638 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632");
      }
    };
    const now = $("#al-now");
    if (now) now.onclick = () => showAppLock(false);
    const rem = $("#al-remove");
    if (rem) rem.onclick = async () => {
      try {
        const cur = $("#al-cur").value.trim();
        if (await pinHash(cur, cfg.salt) !== cfg.hash)
          return toast("\u0623\u062F\u062E\u0644 \u0627\u0644\u0631\u0645\u0632 \u0627\u0644\u062D\u0627\u0644\u064A \u0627\u0644\u0635\u062D\u064A\u062D \u0623\u0648\u0644\u0627\u064B");
        saveAppLockCfg(null);
        toast("\u0623\u064F\u0632\u064A\u0644 \u0642\u0641\u0644 \u0627\u0644\u062A\u0637\u0628\u064A\u0642");
        renderSettings();
      } catch (e) {
        toast("\u062A\u0639\u0630\u0651\u0631\u062A \u0627\u0644\u0625\u0632\u0627\u0644\u0629");
      }
    };
  }
  var STICKER_MAX_BYTES = 2 * 1024 * 1024;
  var STICKER_TYPES = ["image/gif", "image/webp", "image/png", "image/jpeg"];
  var stickerById = /* @__PURE__ */ new Map();
  async function uploadStickersToPack(packId, files) {
    let ok = 0, bad = 0;
    for (const file of files) {
      if (!STICKER_TYPES.includes(file.type) || file.size > STICKER_MAX_BYTES) {
        bad++;
        continue;
      }
      const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
      const path = `${me.id}/stickers/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
      const url = await uploadObject(file, path, { trackActive: false });
      if (!url) {
        bad++;
        continue;
      }
      const { error } = await sb.from("stickers").insert({
        pack_id: packId,
        owner_id: me.id,
        media_url: url,
        file_name: file.name,
        file_size: file.size,
        mime: file.type
      });
      if (error) bad++;
      else ok++;
    }
    return { ok, bad };
  }
  async function stickerModal() {
    if (!currentChat) return;
    openModal(`<h3>\u{1F3F7}\uFE0F \u0627\u0644\u0645\u0644\u0635\u0642\u0627\u062A</h3><div class="empty">\u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u062D\u0632\u0645\u0643\u2026</div>`);
    const { data: packs, error } = await sb.from("sticker_packs").select("*, stickers(*)").order("created_at", { ascending: false });
    if (error) {
      openModal(`<h3>\u{1F3F7}\uFE0F \u0627\u0644\u0645\u0644\u0635\u0642\u0627\u062A</h3>
      <p style="line-height:1.9">\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u062D\u0632\u0645: ${esc(error.message)}</p>
      <div class="emoji-grid">${EMOJIS.map((e) => `<button data-sticker-emoji="${e}">${e}</button>`).join("")}</div>
      <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
      $("#m-close").onclick = closeModal;
      wireEmojiStickers();
      return;
    }
    stickerById = /* @__PURE__ */ new Map();
    (packs || []).forEach((p) => (p.stickers || []).forEach((s) => stickerById.set(s.id, s)));
    const packHtml = (packs || []).map((p) => {
      const mine = p.owner_id === me.id;
      const items = (p.stickers || []).slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      return `<div class="sticker-pack">
      <div class="sticker-pack-head"><b>${esc(p.name)}</b>
        <small>${p.is_public ? "\u{1F30D} \u0639\u0627\u0645\u0629" : "\u{1F512} \u062E\u0627\u0635\u0629"}${mine ? "" : " \xB7 \u0645\u0646 \u0645\u0633\u062A\u062E\u062F\u0645 \u0622\u062E\u0631"}</small>
        ${mine ? `<span class="sp-actions">
          <button data-pack-add="${p.id}" title="\u0625\u0636\u0627\u0641\u0629 \u0635\u0648\u0631">\u2795</button>
          <button data-pack-public="${p.id}" title="${p.is_public ? "\u062C\u0639\u0644\u0647\u0627 \u062E\u0627\u0635\u0629" : "\u062C\u0639\u0644\u0647\u0627 \u0639\u0627\u0645\u0629"}">${p.is_public ? "\u{1F512}" : "\u{1F30D}"}</button>
          <button data-pack-del="${p.id}" title="\u062D\u0630\u0641 \u0627\u0644\u062D\u0632\u0645\u0629">\u{1F5D1}\uFE0F</button></span>` : ""}
      </div>
      <div class="sticker-grid">
        ${items.length ? items.map((s) => `<span class="sticker-cell">
            <button data-send-sticker="${s.id}" title="\u0625\u0631\u0633\u0627\u0644">
              <img src="${esc(s.media_url)}" alt="\u0645\u0644\u0635\u0642" loading="lazy"></button>
            ${mine ? `<button class="sticker-del" data-del-sticker="${s.id}" title="\u062D\u0630\u0641 \u0627\u0644\u0645\u0644\u0635\u0642">\u2715</button>` : ""}
          </span>`).join("") : `<small style="color:var(--muted)">\u0644\u0627 \u0645\u0644\u0635\u0642\u0627\u062A \u0628\u0639\u062F \u2014 \u0623\u0636\u0641 \u0635\u0648\u0631\u0627\u064B \u0628\u0632\u0631 \u2795</small>`}
      </div></div>`;
    }).join("");
    openModal(`<h3>\u{1F3F7}\uFE0F \u0627\u0644\u0645\u0644\u0635\u0642\u0627\u062A</h3>
    <div class="sticker-create">
      <input type="text" id="sp-name" placeholder="\u0627\u0633\u0645 \u062D\u0632\u0645\u0629 \u062C\u062F\u064A\u062F\u0629 (\u0645\u062B\u0627\u0644: \u0645\u0644\u0635\u0642\u0627\u062A\u064A)" maxlength="60">
      <label class="btn" style="text-align:center">\u{1F5BC}\uFE0F \u0627\u062E\u062A\u0631 \u0635\u0648\u0631\u0627\u064B (GIF/WebP \u0645\u062A\u062D\u0631\u0643\u0629 \u0623\u0648 PNG/JPG\u060C \u062D\u062A\u0649 2MB \u0644\u0644\u0635\u0648\u0631\u0629)
        <input type="file" id="sp-files" accept="image/gif,image/webp,image/png,image/jpeg" multiple hidden></label>
      <small id="sp-files-label" style="color:var(--muted)"></small>
      <label style="display:flex;gap:8px;align-items:center;font-weight:700">
        <input type="checkbox" id="sp-public" style="width:auto"> \u062D\u0632\u0645\u0629 \u0639\u0627\u0645\u0629 \u2014 \u064A\u0633\u062A\u0637\u064A\u0639 \u063A\u064A\u0631\u064A \u0627\u0633\u062A\u062E\u062F\u0627\u0645\u0647\u0627</label>
      <button class="btn primary" id="sp-create">\u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u062D\u0632\u0645\u0629 \u0648\u0631\u0641\u0639 \u0627\u0644\u0635\u0648\u0631</button>
      <input type="file" id="sp-add-files" accept="image/gif,image/webp,image/png,image/jpeg" multiple hidden>
    </div>
    ${packHtml || `<div class="empty">\u0644\u0627 \u062D\u0632\u0645 \u0628\u0639\u062F \u2014 \u0623\u0646\u0634\u0626 \u0623\u0648\u0644 \u062D\u0632\u0645\u0629 \u0645\u0646 \u0635\u0648\u0631\u0643 \u0623\u0639\u0644\u0627\u0647</div>`}
    <h4 style="margin:14px 0 8px">\u0645\u0644\u0635\u0642\u0627\u062A \u0625\u064A\u0645\u0648\u062C\u064A \u0633\u0631\u064A\u0639\u0629</h4>
    <div class="emoji-grid">${EMOJIS.map((e) => `<button data-sticker-emoji="${e}">${e}</button>`).join("")}</div>
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    wireEmojiStickers();
    $("#sp-files").onchange = (e) => {
      $("#sp-files-label").textContent = e.target.files.length ? `\u0627\u062E\u062A\u0631\u062A ${e.target.files.length} \u0635\u0648\u0631\u0629` : "";
    };
    $("#sp-create").onclick = async () => {
      const name = $("#sp-name").value.trim();
      const files = [...$("#sp-files").files];
      if (!name) return toast("\u0633\u0645\u0650\u0651 \u0627\u0644\u062D\u0632\u0645\u0629 \u0623\u0648\u0644\u0627\u064B");
      if (!files.length) return toast("\u0627\u062E\u062A\u0631 \u0635\u0648\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644");
      const btn = $("#sp-create");
      btn.disabled = true;
      btn.textContent = "\u062C\u0627\u0631\u064D \u0627\u0644\u0631\u0641\u0639\u2026";
      const { data: pack, error: e1 } = await sb.from("sticker_packs").insert({ owner_id: me.id, name, is_public: $("#sp-public").checked }).select().single();
      if (e1) {
        btn.disabled = false;
        return toast("\u062A\u0639\u0630\u0651\u0631 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u062D\u0632\u0645\u0629: " + e1.message);
      }
      const r = await uploadStickersToPack(pack.id, files);
      toast(r.ok ? `\u0623\u064F\u0636\u064A\u0641 ${r.ok} \u0645\u0644\u0635\u0642\u0627\u064B${r.bad ? ` \u0648\u062A\u0639\u0630\u0651\u0631 ${r.bad} (\u0646\u0648\u0639/\u062D\u062C\u0645/\u0627\u062A\u0635\u0627\u0644)` : ""} \u{1F3F7}\uFE0F` : "\u0644\u0645 \u064A\u064F\u0631\u0641\u0639 \u0623\u064A \u0645\u0644\u0635\u0642 \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0646\u0648\u0639 \u0648\u0627\u0644\u062D\u062C\u0645 \u0648\u0627\u0644\u0627\u062A\u0635\u0627\u0644");
      stickerModal();
    };
    let addPackId = null;
    document.querySelectorAll("[data-pack-add]").forEach((b) => b.onclick = () => {
      addPackId = b.dataset.packAdd;
      $("#sp-add-files").click();
    });
    $("#sp-add-files").onchange = async (e) => {
      const files = [...e.target.files];
      e.target.value = "";
      if (!files.length || !addPackId) return;
      toast("\u062C\u0627\u0631\u064D \u0631\u0641\u0639 \u0627\u0644\u0645\u0644\u0635\u0642\u0627\u062A\u2026");
      const r = await uploadStickersToPack(addPackId, files);
      toast(r.ok ? `\u0623\u064F\u0636\u064A\u0641 ${r.ok} \u0645\u0644\u0635\u0642\u0627\u064B${r.bad ? ` \u0648\u062A\u0639\u0630\u0651\u0631 ${r.bad}` : ""}` : "\u0644\u0645 \u064A\u064F\u0631\u0641\u0639 \u0634\u064A\u0621");
      stickerModal();
    };
    document.querySelectorAll("[data-send-sticker]").forEach((b) => b.onclick = async () => {
      const s = stickerById.get(b.dataset.sendSticker);
      if (!s) return;
      closeModal();
      await sendMessage({
        kind: "sticker",
        body: "",
        media_url: s.media_url,
        file_name: s.file_name || "sticker",
        file_size: s.file_size || null,
        meta: { mime: s.mime || "", animated: s.mime === "image/gif" || s.mime === "image/webp" }
      });
    });
    document.querySelectorAll("[data-del-sticker]").forEach((b) => b.onclick = async () => {
      const { error: error2 } = await sb.from("stickers").delete().eq("id", b.dataset.delSticker);
      if (error2) return toast("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062D\u0630\u0641: " + error2.message);
      stickerModal();
    });
    document.querySelectorAll("[data-pack-public]").forEach((b) => b.onclick = async () => {
      const p = (packs || []).find((x) => x.id === b.dataset.packPublic);
      const { error: error2 } = await sb.from("sticker_packs").update({ is_public: !p.is_public }).eq("id", p.id);
      if (error2) return toast("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062A\u063A\u064A\u064A\u0631: " + error2.message);
      toast(p.is_public ? "\u0635\u0627\u0631\u062A \u0627\u0644\u062D\u0632\u0645\u0629 \u062E\u0627\u0635\u0629 \u{1F512}" : "\u0635\u0627\u0631\u062A \u0627\u0644\u062D\u0632\u0645\u0629 \u0639\u0627\u0645\u0629 \u{1F30D}");
      stickerModal();
    });
    document.querySelectorAll("[data-pack-del]").forEach((b) => b.onclick = async () => {
      if (!confirm("\u062D\u0630\u0641 \u0627\u0644\u062D\u0632\u0645\u0629 \u0648\u0643\u0644 \u0645\u0644\u0635\u0642\u0627\u062A\u0647\u0627\u061F")) return;
      const { error: error2 } = await sb.from("sticker_packs").delete().eq("id", b.dataset.packDel);
      if (error2) return toast("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062D\u0630\u0641: " + error2.message);
      stickerModal();
    });
  }
  function wireEmojiStickers() {
    document.querySelectorAll("[data-sticker-emoji]").forEach((b) => b.onclick = async () => {
      closeModal();
      await sendMessage({ kind: "sticker", body: b.dataset.stickerEmoji });
    });
  }
  function inviteLink() {
    return HADRAH_DOWNLOAD_URL + "?u=" + encodeURIComponent(me.username);
  }
  function validUsername(u) {
    return /^[a-z0-9_]{3,24}$/.test(u || "");
  }
  function captureInviteFromUrl() {
    try {
      const q = new URLSearchParams(location.search).get("u");
      const h = decodeURIComponent(location.hash || "");
      const m = h.match(/^#@([a-z0-9_]{3,24})$/) || h.match(/^#u\/([a-z0-9_]{3,24})$/);
      const u = (q || m && m[1] || "").toLowerCase();
      if (validUsername(u)) {
        localStorage.setItem("hadrah-pending-invite", u);
        history.replaceState(null, "", location.pathname);
      }
    } catch (e) {
    }
  }
  window.__hadrahInvite = (u) => {
    u = String(u || "").toLowerCase();
    if (!validUsername(u)) return;
    localStorage.setItem("hadrah-pending-invite", u);
    if (me) consumeInvite();
  };
  async function consumeInvite() {
    const u = localStorage.getItem("hadrah-pending-invite");
    if (!u || !me) return;
    localStorage.removeItem("hadrah-pending-invite");
    if (!validUsername(u) || u === me.username) return;
    const { data } = await sb.from("profiles").select("*").eq("username", u).maybeSingle();
    if (!data) return toast(`\u0648\u0635\u0644\u062A\u0643 \u062F\u0639\u0648\u0629 \u0645\u0646 @${u} \u0644\u0643\u0646 \u0644\u0645 \u0646\u062C\u062F \u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628`);
    openModal(`<div style="text-align:center">
      ${avatarHtml(data)}
      <h3 style="margin:10px 0 4px">${esc(data.display_name || data.username)}</h3>
      <div class="username" dir="ltr">@${esc(data.username)}</div>
      <p style="line-height:1.9;margin-top:8px">\u062F\u0639\u0627\u0643 \u0625\u0644\u0649 \u0647\u062F\u0631\u0647 \u2014 \u062A\u0628\u062F\u0623 \u0645\u062D\u0627\u062F\u062B\u0629 \u0645\u0639\u0647\u061F</p></div>
    <div class="modal-actions">
      <button class="btn" id="inv-no">\u0644\u064A\u0633 \u0627\u0644\u0622\u0646</button>
      <button class="btn primary" id="inv-yes">\u{1F4AC} \u0628\u062F\u0621 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629</button></div>`);
    $("#inv-no").onclick = closeModal;
    $("#inv-yes").onclick = () => startDm(data.id);
  }
  function inviteFriend() {
    const link = inviteLink();
    const text = `\u062A\u0639\u0627\u0644 \u0646\u0647\u062F\u0631 \u0641\u064A \u0647\u062F\u0631\u0647! \u0623\u0646\u0627 @${me.username} \u2014 \u062D\u0645\u0651\u0644 \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0648\u0643\u0644\u0651\u0645\u0646\u064A \u0645\u0646 \u0631\u0627\u0628\u0637\u064A: ${link}`;
    openModal(`<h3>\u{1F517} \u0631\u0627\u0628\u0637 \u062F\u0639\u0648\u062A\u0643 \u0627\u0644\u0634\u062E\u0635\u064A</h3>
    <p style="line-height:1.9">\u0645\u0646 \u064A\u0641\u062A\u062D \u0631\u0627\u0628\u0637\u0643 \u064A\u0631\u0649 \u0627\u0633\u0645\u0643 \u0648\u0632\u0631 \u062A\u062D\u0645\u064A\u0644 \u0647\u062F\u0631\u0647\u060C
      \u0648\u0628\u0639\u062F \u0627\u0644\u062A\u062B\u0628\u064A\u062A \u064A\u0641\u062A\u062D \u0627\u0644\u0631\u0627\u0628\u0637 \u0645\u062C\u062F\u062F\u0627\u064B \u0641\u064A\u0635\u0644 \u0625\u0644\u0649 \u0645\u062D\u0627\u062F\u062B\u062A\u0643 \u0645\u0628\u0627\u0634\u0631\u0629.</p>
    <input type="text" id="inv-link" readonly dir="ltr" value="${esc(link)}"
      style="width:100%;background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:12px;color:var(--text);font-size:.82rem">
    <div class="modal-actions">
      <button class="btn" id="inv-copy">\u{1F4CB} \u0646\u0633\u062E \u0627\u0644\u0631\u0627\u0628\u0637</button>
      <button class="btn primary" id="inv-share">\u{1F4E4} \u0645\u0634\u0627\u0631\u0643\u0629</button></div>
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
    $("#m-close").onclick = closeModal;
    $("#inv-copy").onclick = () => copyText(link, "\u0646\u064F\u0633\u062E \u0631\u0627\u0628\u0637 \u062F\u0639\u0648\u062A\u0643 \u{1F517}");
    $("#inv-share").onclick = async () => {
      if (navigator.share) {
        try {
          await navigator.share({ title: "\u0647\u062F\u0631\u0647", text, url: link });
          return;
        } catch (e) {
        }
      }
      copyText(text, "\u0646\u064F\u0633\u062E\u062A \u0627\u0644\u062F\u0639\u0648\u0629");
    };
  }
  function dndCfg() {
    const d = me && me.settings && me.settings.dnd || {};
    return {
      enabled: !!d.enabled,
      start: d.start || "22:00",
      end: d.end || "07:00",
      days: Array.isArray(d.days) && d.days.length ? d.days : [0, 1, 2, 3, 4, 5, 6],
      keywords: Array.isArray(d.keywords) ? d.keywords : [],
      people: Array.isArray(d.people) ? d.people : [],
      tz: d.tz || ""
    };
  }
  var dndMins = (t) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || ""));
    return m ? +m[1] * 60 + +m[2] : null;
  };
  function dndActiveAt(cfg, date) {
    if (!cfg.enabled) return false;
    const st = dndMins(cfg.start), en = dndMins(cfg.end);
    if (st == null || en == null) return false;
    const now = date.getHours() * 60 + date.getMinutes();
    const day = date.getDay(), prev = (day + 6) % 7;
    if (st === en) return cfg.days.includes(day);
    if (st < en) return cfg.days.includes(day) && now >= st && now < en;
    return cfg.days.includes(day) && now >= st || cfg.days.includes(prev) && now < en;
  }
  function dndSilences(senderId, text) {
    const cfg = dndCfg();
    if (!dndActiveAt(cfg, /* @__PURE__ */ new Date())) return false;
    if (senderId && cfg.people.includes(senderId)) return false;
    const body = String(text || "").toLowerCase();
    if (cfg.keywords.some((k) => k && body.includes(String(k).toLowerCase())))
      return false;
    return true;
  }
  window.__hadrahDndSilences = (senderId) => {
    try {
      return dndSilences(senderId, "");
    } catch (e) {
      return false;
    }
  };
  var DND_DAY_NAMES = ["\u0627\u0644\u0623\u062D\u062F", "\u0627\u0644\u0627\u062B\u0646\u064A\u0646", "\u0627\u0644\u062B\u0644\u0627\u062B\u0627\u0621", "\u0627\u0644\u0623\u0631\u0628\u0639\u0627\u0621", "\u0627\u0644\u062E\u0645\u064A\u0633", "\u0627\u0644\u062C\u0645\u0639\u0629", "\u0627\u0644\u0633\u0628\u062A"];
  function dndSettingsHtml() {
    const cfg = dndCfg();
    const active = dndActiveAt(cfg, /* @__PURE__ */ new Date());
    const partners = chats.filter((e) => e.chat.type === "dm" && e.partner);
    const vt = !!(me.settings && me.settings.voice_transcript);
    return `<div style="padding:0 16px 20px">
    <h3 style="margin:14px 0 4px">\u{1F319} \u0639\u062F\u0645 \u0627\u0644\u0625\u0632\u0639\u0627\u062C \u0627\u0644\u0645\u062C\u062F\u0648\u0644 ${active ? "\xB7 \u064A\u0639\u0645\u0644 \u0627\u0644\u0622\u0646" : ""}</h3>
    <p style="color:var(--muted);line-height:1.9;margin:4px 0 10px">
      \u0641\u064A \u0627\u0644\u0648\u0642\u062A \u0627\u0644\u0645\u062E\u062A\u0627\u0631 \u062A\u064F\u0643\u062A\u0645 \u0625\u0634\u0639\u0627\u0631\u0627\u062A \u0627\u0644\u062F\u0641\u0639 \u0648\u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A \u0627\u0644\u062F\u0627\u062E\u0644\u064A\u0629 \u0648\u0631\u0646\u064A\u0646
      \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A \u0627\u0644\u0648\u0627\u0631\u062F\u0629\u060C \u0625\u0644\u0627 \u0645\u0646 \u0623\u0634\u062E\u0627\u0635 \u0623\u0648 \u0643\u0644\u0645\u0627\u062A \u062A\u0633\u062A\u062B\u0646\u064A\u0647\u0627. \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u062A\u0635\u0644
      \u0648\u062A\u0638\u0647\u0631 \u0641\u064A \u0627\u0644\u0642\u0627\u0626\u0645\u0629 \u0643\u0627\u0644\u0639\u0627\u062F\u0629 \u2014 \u0627\u0644\u0635\u0645\u062A \u0644\u0644\u0625\u0634\u0639\u0627\u0631 \u0641\u0642\u0637.</p>
    <button class="set-row" id="dnd-toggle"><span class="ic">\u{1F319}</span>
      <span class="row-main"><b>\u062A\u0641\u0639\u064A\u0644 \u0639\u062F\u0645 \u0627\u0644\u0625\u0632\u0639\u0627\u062C</b></span>${switchHtml(cfg.enabled)}</button>
    <div style="display:flex;gap:10px;margin:12px 0">
      <label style="flex:1">\u0645\u0646<input type="time" id="dnd-start" value="${esc(cfg.start)}"
        style="width:100%;background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:11px;color:var(--text)"></label>
      <label style="flex:1">\u0625\u0644\u0649<input type="time" id="dnd-end" value="${esc(cfg.end)}"
        style="width:100%;background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:11px;color:var(--text)"></label>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">
      ${DND_DAY_NAMES.map((n, i) => `<button class="chip ${cfg.days.includes(i) ? "active" : ""}" data-dnd-day="${i}">${n}</button>`).join("")}
    </div>
    <label style="display:block;margin-bottom:12px">\u0643\u0644\u0645\u0627\u062A \u0645\u0633\u062A\u062B\u0646\u0627\u0629 (\u062A\u0641\u0635\u0644\u0647\u0627 \u0641\u0627\u0635\u0644\u0629) \u2014 \u0631\u0633\u0627\u0644\u0629 \u0641\u064A\u0647\u0627 \u0625\u062D\u062F\u0627\u0647\u0627 \u062A\u064F\u0646\u0628\u0651\u0647\u0643 \u0631\u063A\u0645 \u0627\u0644\u0635\u0645\u062A
      <input type="text" id="dnd-keywords" value="${esc(cfg.keywords.join("\u060C "))}"
        placeholder="\u0639\u0627\u062C\u0644\u060C \u0637\u0627\u0631\u0626"
        style="width:100%;background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:11px;color:var(--text)"></label>
    ${partners.length ? `<div style="margin-bottom:12px"><b>\u0623\u0634\u062E\u0627\u0635 \u0645\u0633\u062A\u062B\u0646\u0648\u0646</b>
      ${partners.map((e) => `<label style="display:flex;gap:8px;align-items:center;padding:7px 0">
        <input type="checkbox" data-dnd-person="${e.partner.id}" ${cfg.people.includes(e.partner.id) ? "checked" : ""}>
        ${esc(e.partner.display_name || e.partner.username)}</label>`).join("")}</div>` : ""}
    <button class="btn primary" id="dnd-save" style="width:100%">\u062D\u0641\u0638 \u0639\u062F\u0645 \u0627\u0644\u0625\u0632\u0639\u0627\u062C</button>
    <p style="color:var(--muted);line-height:1.9;font-size:.88rem">
      \u0645\u0644\u0627\u062D\u0638\u0629 \u0635\u0627\u062F\u0642\u0629: \u0641\u064A \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0627\u062A \u0627\u0644\u0641\u0631\u062F\u064A\u0629 \u0627\u0644\u0645\u0634\u0641\u0651\u0631\u0629 \u0644\u0627 \u064A\u0631\u0649 \u0627\u0644\u062E\u0627\u062F\u0645 \u0646\u0635
      \u0627\u0644\u0631\u0633\u0627\u0644\u0629\u060C \u0641\u0627\u0644\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0633\u062A\u062B\u0646\u0627\u0629 \u062A\u0639\u0645\u0644 \u0644\u0644\u0625\u0634\u0639\u0627\u0631 \u062F\u0627\u062E\u0644 \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0628\u0639\u062F \u0641\u0643
      \u0627\u0644\u062A\u0634\u0641\u064A\u0631 \u0639\u0644\u0649 \u0647\u0627\u062A\u0641\u0643\u060C \u0648\u0644\u0627 \u062A\u0633\u062A\u0637\u064A\u0639 \u0627\u0633\u062A\u062B\u0646\u0627\u0621 \u0625\u0634\u0639\u0627\u0631 \u0627\u0644\u062F\u0641\u0639 \u0648\u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0645\u063A\u0644\u0642.
      \u0627\u0633\u062A\u062B\u0646\u0627\u0621 \u0627\u0644\u0623\u0634\u062E\u0627\u0635 \u064A\u0639\u0645\u0644 \u0641\u064A \u0627\u0644\u062D\u0627\u0644\u062A\u064A\u0646.</p>
    <h3 style="margin:18px 0 4px">\u{1F4DD} \u062A\u0641\u0631\u064A\u063A \u0631\u0633\u0627\u0626\u0644\u064A \u0627\u0644\u0635\u0648\u062A\u064A\u0629</h3>
    <button class="set-row" id="vt-toggle"><span class="ic">\u{1F4DD}</span>
      <span class="row-main"><b>\u062A\u0641\u0631\u064A\u063A \u0623\u062B\u0646\u0627\u0621 \u0627\u0644\u062A\u0633\u062C\u064A\u0644</b>
      <small>${window.SpeechRecognition || window.webkitSpeechRecognition ? "\u0645\u062A\u0627\u062D \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0645\u062A\u0635\u0641\u062D \u2014 \u0627\u0644\u0646\u0635 \u064A\u064F\u0631\u0641\u0642 \u0628\u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0648\u064A\u0631\u0627\u0647 \u0627\u0644\u0645\u0633\u062A\u0644\u0645\u0648\u0646" : "\u063A\u064A\u0631 \u0645\u062A\u0627\u062D \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632/\u0627\u0644\u0645\u062A\u0635\u0641\u062D (Web Speech \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F) \u2014 \u0644\u0646 \u064A\u064F\u0631\u0633\u0644 \u0635\u0648\u062A\u0643 \u0644\u0623\u064A \u062E\u062F\u0645\u0629 \u062E\u0627\u0631\u062C\u064A\u0629"}</small></span>
      ${switchHtml(vt)}</button>
  </div>`;
  }
  function wireDndSettings(body) {
    const cfg = dndCfg();
    let enabled = cfg.enabled;
    const days = new Set(cfg.days);
    const tgl = body.querySelector("#dnd-toggle");
    if (tgl) tgl.onclick = () => {
      var _a4;
      enabled = !enabled;
      (_a4 = tgl.querySelector(".switch")) == null ? void 0 : _a4.classList.toggle("on", enabled);
    };
    body.querySelectorAll("[data-dnd-day]").forEach((b) => b.onclick = () => {
      const d = +b.dataset.dndDay;
      days.has(d) ? days.delete(d) : days.add(d);
      b.classList.toggle("active", days.has(d));
    });
    const save = body.querySelector("#dnd-save");
    if (save) save.onclick = async () => {
      const keywords = body.querySelector("#dnd-keywords").value.split(/[,،]/).map((x) => x.trim()).filter(Boolean).slice(0, 20);
      const people = [...body.querySelectorAll("[data-dnd-person]:checked")].map((c) => c.dataset.dndPerson);
      const ok = await saveProfileJson("settings", { dnd: {
        enabled,
        start: body.querySelector("#dnd-start").value || "22:00",
        end: body.querySelector("#dnd-end").value || "07:00",
        days: [...days].sort(),
        keywords,
        people,
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone || ""
      } });
      if (ok) {
        toast(enabled ? "\u062D\u064F\u0641\u0638 \u0639\u062F\u0645 \u0627\u0644\u0625\u0632\u0639\u0627\u062C \u{1F319}" : "\u062D\u064F\u0641\u0638 \u2014 \u0639\u062F\u0645 \u0627\u0644\u0625\u0632\u0639\u0627\u062C \u0645\u0637\u0641\u0623");
        renderSettings();
      }
    };
    const vt = body.querySelector("#vt-toggle");
    if (vt) vt.onclick = async () => {
      const next = !(me.settings && me.settings.voice_transcript);
      if (next && !(window.SpeechRecognition || window.webkitSpeechRecognition))
        return toast("\u0627\u0644\u062A\u0641\u0631\u064A\u063A \u063A\u064A\u0631 \u0645\u062A\u0627\u062D \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632 \u2014 Web Speech \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F\u060C \u0648\u0644\u0646 \u0646\u0631\u0633\u0644 \u0635\u0648\u062A\u0643 \u0644\u062E\u062F\u0645\u0629 \u062E\u0627\u0631\u062C\u064A\u0629");
      if (next && !confirm(
        "\u062A\u0641\u0639\u064A\u0644 \u062A\u0641\u0631\u064A\u063A \u0631\u0633\u0627\u0626\u0644\u0643 \u0627\u0644\u0635\u0648\u062A\u064A\u0629 \u0623\u062B\u0646\u0627\u0621 \u0627\u0644\u062A\u0633\u062C\u064A\u0644\u061F\n\n\u064A\u0633\u062A\u062E\u062F\u0645 \u0645\u062A\u0635\u0641\u062D\u0643 \u062E\u062F\u0645\u0629 Web Speech \u0627\u0644\u062E\u0627\u0635\u0629 \u0628\u0647\u061B \u0628\u0639\u0636 \u0627\u0644\u0645\u062A\u0635\u0641\u062D\u0627\u062A \u062A\u0639\u0627\u0644\u062C \u0627\u0644\u0635\u0648\u062A \u0639\u0644\u0649 \u062E\u0648\u0627\u062F\u0645\u0647\u0627 \u0644\u0627 \u0639\u0644\u0649 \u0627\u0644\u062C\u0647\u0627\u0632\u060C \u0648\u0644\u0627 \u0646\u0633\u062A\u0637\u064A\u0639 \u0636\u0645\u0627\u0646 \u0627\u0644\u0639\u0643\u0633. \u0627\u0644\u0646\u0635 \u0627\u0644\u0646\u0627\u062A\u062C \u064A\u064F\u0631\u0641\u0642 \u0628\u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0648\u064A\u0631\u0627\u0647 \u0627\u0644\u0645\u0633\u062A\u0644\u0645\u0648\u0646 \u0648\u064A\u064F\u062D\u0641\u0638 \u0639\u0644\u0649 \u0627\u0644\u062E\u0627\u062F\u0645 (\u063A\u064A\u0631 \u0645\u0634\u0641\u0651\u0631 \u0637\u0631\u0641\u0627\u064B \u0644\u0637\u0631\u0641). \u0635\u0648\u062A \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0648\u0627\u0631\u062F\u0629 \u0644\u0627 \u064A\u064F\u0631\u0633\u0644 \u0644\u0623\u064A \u062E\u062F\u0645\u0629 \u0623\u0628\u062F\u0627\u064B."
      ))
        return;
      if (await saveProfileJson("settings", { voice_transcript: next }))
        renderSettings();
    };
  }
  function transcriptHtml(m) {
    const t = m.meta && m.meta.transcript;
    if (t) return `<div class="v-transcript-text">\u{1F4DD} ${esc(t)}</div>`;
    return `<button class="v-transcript-btn" data-transcribe="${m.id}">\u{1F4DD} \u062A\u0641\u0631\u064A\u063A \u0627\u0644\u0646\u0635</button>`;
  }
  function wireTranscripts(box) {
    box.querySelectorAll("[data-transcribe]").forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      const avail = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
      openModal(`<h3>\u{1F4DD} \u062A\u0641\u0631\u064A\u063A \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0627\u0644\u0635\u0648\u062A\u064A\u0629</h3>
      <p style="line-height:1.9;color:var(--muted)">
      ${avail ? "\u0647\u0630\u0647 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0648\u0635\u0644\u062A \u0628\u0644\u0627 \u0646\u0635 \u0645\u0641\u0631\u0651\u063A. \u062E\u062F\u0645\u0629 Web Speech \u0641\u064A \u0627\u0644\u0645\u062A\u0635\u0641\u062D \u062A\u0641\u0631\u0651\u063A \u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646 \u0627\u0644\u062D\u064A \u0641\u0642\u0637 \u0648\u0644\u0627 \u062A\u0633\u062A\u0637\u064A\u0639 \u062A\u0641\u0631\u064A\u063A \u0645\u0644\u0641 \u0635\u0648\u062A\u064A \u0648\u0627\u0631\u062F\u060C \u0648\u0628\u0639\u0636 \u0627\u0644\u0645\u062A\u0635\u0641\u062D\u0627\u062A \u062A\u0639\u0627\u0644\u062C\u0647\u0627 \u0639\u0644\u0649 \u062E\u0648\u0627\u062F\u0645\u0647\u0627." : "\u0627\u0644\u062A\u0641\u0631\u064A\u063A \u063A\u064A\u0631 \u0645\u062A\u0627\u062D \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632: \u062E\u062F\u0645\u0629 Web Speech \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F\u0629 \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0645\u062A\u0635\u0641\u062D/\u0627\u0644\u062A\u0637\u0628\u064A\u0642."}
      <br><br>\u0644\u0646 \u0646\u0631\u0633\u0644 \u0647\u0630\u0627 \u0627\u0644\u0635\u0648\u062A \u0625\u0644\u0649 \u0623\u064A \u062E\u062F\u0645\u0629 \u062E\u0627\u0631\u062C\u064A\u0629 \u0644\u0644\u062A\u0641\u0631\u064A\u063A \u2014 \u062E\u0635\u0648\u0635\u0627\u064B \u0623\u0646
      \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0627\u062A \u0627\u0644\u0641\u0631\u062F\u064A\u0629 \u0645\u0634\u0641\u0651\u0631\u0629. \u0625\u0646 \u0641\u0639\u0651\u0644 \u0627\u0644\u0645\u0631\u0633\u0644 \xAB\u062A\u0641\u0631\u064A\u063A \u0623\u062B\u0646\u0627\u0621 \u0627\u0644\u062A\u0633\u062C\u064A\u0644\xBB \u0645\u0646
      \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A\u060C \u064A\u0635\u0644\u0643 \u0627\u0644\u0646\u0635 \u0645\u0631\u0641\u0642\u0627\u064B \u0628\u0627\u0644\u0641\u0642\u0627\u0639\u0629 \u0641\u064A \u0631\u0633\u0627\u0626\u0644\u0647 \u0627\u0644\u0642\u0627\u062F\u0645\u0629.</p>
      <div class="modal-actions"><button class="btn" id="m-close">\u0641\u0647\u0645\u062A</button></div>`);
      $("#m-close").onclick = closeModal;
    });
  }
  var _recRecognition = null;
  function startRecTranscription(s) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR || !(me && me.settings && me.settings.voice_transcript)) return;
    try {
      const r = new SR();
      r.lang = me.settings.language === "en" ? "en-US" : "ar";
      r.continuous = true;
      r.interimResults = false;
      s.transcript = "";
      r.onresult = (e) => {
        for (let i = e.resultIndex; i < e.results.length; i++)
          if (e.results[i].isFinal) s.transcript += e.results[i][0].transcript + " ";
      };
      r.onerror = () => {
      };
      r.start();
      _recRecognition = r;
    } catch (e) {
    }
  }
  function stopRecTranscription() {
    try {
      _recRecognition && _recRecognition.stop();
    } catch (e) {
    }
    _recRecognition = null;
  }
  var liveLocRows = /* @__PURE__ */ new Map();
  var liveLocFetchedAt = /* @__PURE__ */ new Map();
  var myLiveShare = null;
  async function refreshLiveLocations(chatId) {
    if (!sb || !chatId) return;
    const now = Date.now();
    if (now - (liveLocFetchedAt.get(chatId) || 0) < 4e3) return;
    liveLocFetchedAt.set(chatId, now);
    try {
      const { data } = await sb.from("live_locations").select("*").eq("chat_id", chatId).gt("expires_at", (/* @__PURE__ */ new Date()).toISOString());
      liveLocRows.set(chatId, data || []);
      await getProfiles((data || []).map((r) => r.user_id));
      document.querySelectorAll("[data-live-loc]").forEach((el) => {
        const m = currentMessages.find((x) => x.id === el.dataset.liveLoc);
        if (m && m.chat_id === chatId) {
          el.innerHTML = locationBubbleInner(m);
          wireLocationBubbles(el.parentElement || document);
        }
      });
    } catch (e) {
    }
  }
  function locationBubbleInner(m) {
    const rows = liveLocRows.get(m.chat_id) || [];
    const row = rows.find((r) => r.user_id === m.sender_id);
    const exp = m.meta && m.meta.expires_at;
    const ended = !row || exp && new Date(exp) <= /* @__PURE__ */ new Date();
    if (ended) return `<div class="loc-card"><b>\u{1F4CD} \u0645\u0648\u0642\u0639 \u0645\u0628\u0627\u0634\u0631</b>
    <small>\u0627\u0646\u062A\u0647\u062A \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0623\u0648 \u0623\u0648\u0642\u0641\u0647\u0627 \u0635\u0627\u062D\u0628\u0647\u0627 \u2014 \u0644\u0627 \u0645\u0648\u0642\u0639 \u062D\u064A \u0627\u0644\u0622\u0646.</small></div>`;
    const lat = Number(row.lat), lng = Number(row.lng);
    const acc = row.accuracy_m ? Math.round(row.accuracy_m) : null;
    const mine = m.sender_id === me.id;
    const who = profilesCache.get(m.sender_id);
    return `<div class="loc-card">
    <b>\u{1F4CD} \u0645\u0648\u0642\u0639 \u0645\u0628\u0627\u0634\u0631${mine ? " (\u0623\u0646\u062A)" : who ? " \u2014 " + esc(who.display_name || who.username || "") : ""}</b>
    <canvas class="loc-canvas" width="240" height="130" data-lat="${lat}" data-lng="${lng}" data-acc="${acc || 0}"></canvas>
    <small dir="ltr">${lat.toFixed(5)}, ${lng.toFixed(5)}${acc ? " \xB7 \xB1" + acc + "m" : ""}</small>
    <small>\u0622\u062E\u0631 \u062A\u062D\u062F\u064A\u062B ${fmtAgo(row.updated_at)} \xB7 \u064A\u0646\u062A\u0647\u064A ${fmtTime(row.expires_at)} \xB7
      \u0631\u0633\u0645 \u062A\u0642\u0631\u064A\u0628\u064A \u0628\u0644\u0627 \u062E\u0631\u0627\u0626\u0637 (\u0644\u0627 \u0628\u0644\u0627\u0637\u0627\u062A \u0648\u0644\u0627 \u062A\u062A\u0628\u0651\u0639 \u062E\u0627\u0631\u062C\u064A)</small>
    <span class="loc-actions">
      <a class="btn" target="_blank" rel="noopener"
        href="https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}">\u0641\u062A\u062D \u0641\u064A \u062E\u0631\u064A\u0637\u0629</a>
      <button class="btn" data-loc-copy="${lat},${lng}">\u0646\u0633\u062E \u0627\u0644\u0625\u062D\u062F\u0627\u062B\u064A\u0627\u062A</button>
      ${mine ? `<button class="btn danger" data-loc-stop="1">\u0625\u064A\u0642\u0627\u0641 \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629</button>` : ""}
    </span></div>`;
  }
  function locationBubbleHtml(m) {
    return `<div data-live-loc="${m.id}">${locationBubbleInner(m)}</div>`;
  }
  function drawLocCanvas(cv) {
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const w = cv.width, h = cv.height;
    ctx.fillStyle = "#10231c";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(18,196,139,.25)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    const acc = Number(cv.dataset.acc) || 0;
    const r = Math.max(10, Math.min(52, acc / 4));
    ctx.fillStyle = "rgba(18,196,139,.18)";
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, r, 0, 7);
    ctx.fill();
    ctx.fillStyle = accentHexOf(localStorage.getItem("hadrah-accent") || "emerald");
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 7, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#06281c";
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 3, 0, 7);
    ctx.fill();
  }
  function wireLocationBubbles(root) {
    (root || document).querySelectorAll(".loc-canvas:not([data-drawn])").forEach((cv) => {
      cv.dataset.drawn = "1";
      drawLocCanvas(cv);
    });
    (root || document).querySelectorAll("[data-loc-copy]").forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      copyText(b.dataset.locCopy, "\u0646\u064F\u0633\u062E\u062A \u0627\u0644\u0625\u062D\u062F\u0627\u062B\u064A\u0627\u062A \u{1F4CD}");
    });
    (root || document).querySelectorAll("[data-loc-stop]").forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      stopLiveShare(true);
    });
    if (currentChat && currentMessages.some((m) => m.kind === "location"))
      refreshLiveLocations(currentChat.chat.id);
  }
  async function pushLivePosition(pos) {
    if (!myLiveShare) return;
    const now = Date.now();
    if (now - myLiveShare.lastSent < 8e3) return;
    myLiveShare.lastSent = now;
    try {
      await sb.from("live_locations").upsert({
        chat_id: myLiveShare.chatId,
        user_id: me.id,
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy_m: pos.coords.accuracy || null,
        expires_at: myLiveShare.expiresAt,
        updated_at: (/* @__PURE__ */ new Date()).toISOString()
      }, { onConflict: "chat_id,user_id" });
      liveLocFetchedAt.delete(myLiveShare.chatId);
      refreshLiveLocations(myLiveShare.chatId);
    } catch (e) {
    }
  }
  async function stopLiveShare(announce) {
    const share = myLiveShare;
    myLiveShare = null;
    localStorage.removeItem("hadrah-live-share");
    if (!share) return;
    if (share.watchId != null && navigator.geolocation)
      navigator.geolocation.clearWatch(share.watchId);
    clearTimeout(share.timer);
    try {
      await sb.from("live_locations").delete().eq("chat_id", share.chatId).eq("user_id", me.id);
    } catch (e) {
    }
    liveLocFetchedAt.delete(share.chatId);
    refreshLiveLocations(share.chatId);
    if (announce) toast("\u0623\u064F\u0648\u0642\u0641\u062A \u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0645\u0648\u0642\u0639 \u{1F4CD}");
  }
  function beginLiveWatch(chatId, expiresAt2) {
    myLiveShare = { chatId, expiresAt: expiresAt2, watchId: null, timer: null, lastSent: 0 };
    localStorage.setItem("hadrah-live-share", JSON.stringify({ chatId, expiresAt: expiresAt2 }));
    myLiveShare.watchId = navigator.geolocation.watchPosition(
      pushLivePosition,
      () => toast("\u062A\u0639\u0630\u0631 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0645\u0648\u0642\u0639 \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646 \u0625\u0630\u0646 \u0627\u0644\u0645\u0648\u0642\u0639 \u0648GPS"),
      { enableHighAccuracy: true, maximumAge: 1e4, timeout: 2e4 }
    );
    const ms = new Date(expiresAt2).getTime() - Date.now();
    myLiveShare.timer = setTimeout(() => stopLiveShare(true), Math.max(1e3, ms));
  }
  function resumeLiveShare() {
    try {
      const s = JSON.parse(localStorage.getItem("hadrah-live-share") || "null");
      if (s && new Date(s.expiresAt) > /* @__PURE__ */ new Date() && navigator.geolocation)
        beginLiveWatch(s.chatId, s.expiresAt);
      else localStorage.removeItem("hadrah-live-share");
    } catch (e) {
    }
  }
  function liveLocationModal() {
    if (!currentChat) return;
    if (myLiveShare && myLiveShare.chatId === currentChat.chat.id) {
      openModal(`<h3>\u{1F4CD} \u0645\u0648\u0642\u0639\u0643 \u0627\u0644\u0645\u0628\u0627\u0634\u0631 \u064A\u0639\u0645\u0644 \u0647\u0646\u0627</h3>
      <p style="line-height:1.9;color:var(--muted)">\u064A\u0646\u062A\u0647\u064A \u062A\u0644\u0642\u0627\u0626\u064A\u0627\u064B
      ${fmtTime(myLiveShare.expiresAt)}\u060C \u0623\u0648 \u0623\u0648\u0642\u0641\u0647 \u0627\u0644\u0622\u0646 \u0641\u064A\u064F\u062D\u0630\u0641 \u0641\u0648\u0631\u0627\u064B.</p>
      <div class="modal-actions">
        <button class="btn danger" id="loc-stop">\u0625\u064A\u0642\u0627\u0641 \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629</button>
        <button class="btn" id="m-close">\u0625\u063A\u0644\u0627\u0642</button></div>`);
      $("#m-close").onclick = closeModal;
      $("#loc-stop").onclick = async () => {
        closeModal();
        await stopLiveShare(true);
      };
      return;
    }
    openModal(`<h3>\u{1F4CD} \u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0645\u0648\u0642\u0639 \u0627\u0644\u0645\u0628\u0627\u0634\u0631</h3>
    <p style="line-height:1.9;color:var(--muted)">
      \u064A\u0631\u0649 \u0623\u0639\u0636\u0627\u0621 \u0647\u0630\u0647 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0641\u0642\u0637 \u0645\u0648\u0642\u0639\u0643 \u0627\u0644\u062D\u064A \u062D\u062A\u0649 \u062A\u0646\u062A\u0647\u064A \u0627\u0644\u0645\u062F\u0629 \u0623\u0648 \u062A\u0648\u0642\u0641\u0647\u0627.
      \u0644\u0627 \u064A\u064F\u062D\u0641\u0638 \u062A\u0627\u0631\u064A\u062E \u0644\u0645\u0648\u0627\u0642\u0639\u0643 (\u0635\u0641 \u0648\u0627\u062D\u062F \u064A\u064F\u0633\u062A\u0628\u062F\u0644 \u0648\u064A\u064F\u062D\u0630\u0641 \u0639\u0646\u062F \u0627\u0644\u0625\u064A\u0642\u0627\u0641).
      \u0628\u0635\u062F\u0642: \u0627\u0644\u0645\u0648\u0642\u0639 \u063A\u064A\u0631 \u0645\u0634\u0641\u0651\u0631 \u0637\u0631\u0641\u0627\u064B \u0644\u0637\u0631\u0641 \u2014 \u0627\u0644\u062E\u0627\u062F\u0645 \u064A\u0631\u0649 \u0627\u0644\u0625\u062D\u062F\u0627\u062B\u064A\u0627\u062A \u0623\u062B\u0646\u0627\u0621
      \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629. \u0648\u064A\u062D\u062A\u0627\u062C \u0628\u0642\u0627\u0621 \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u062D\u064A\u0627\u064B\u061B \u0625\u0646 \u0623\u063A\u0644\u0642\u0647 \u0627\u0644\u0646\u0638\u0627\u0645 \u062A\u0648\u0642\u0651\u0641 \u0627\u0644\u062A\u062D\u062F\u064A\u062B
      \u062D\u062A\u0649 \u062A\u0641\u062A\u062D\u0647\u060C \u0648\u062A\u0646\u062A\u0647\u064A \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0628\u0645\u0648\u0639\u062F\u0647\u0627 \u0639\u0644\u0649 \u0623\u064A \u062D\u0627\u0644.</p>
    <div class="attach-grid">
      <button data-loc-min="15"><span class="ic">\u23F1\uFE0F</span>\u0661\u0665 \u062F\u0642\u064A\u0642\u0629</button>
      <button data-loc-min="60"><span class="ic">\u{1F550}</span>\u0633\u0627\u0639\u0629</button>
      <button data-loc-min="480"><span class="ic">\u{1F557}</span>\u0668 \u0633\u0627\u0639\u0627\u062A</button>
    </div>
    <div class="modal-actions"><button class="btn" id="m-close">\u0625\u0644\u063A\u0627\u0621</button></div>`);
    $("#m-close").onclick = closeModal;
    document.querySelectorAll("[data-loc-min]").forEach((b) => b.onclick = () => {
      const mins = +b.dataset.locMin;
      closeModal();
      startLiveShare(mins);
    });
  }
  async function startLiveShare(mins) {
    if (!navigator.geolocation)
      return toast("\u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632/\u0627\u0644\u0645\u062A\u0635\u0641\u062D \u0644\u0627 \u064A\u062F\u0639\u0645 \u0627\u0644\u0645\u0648\u0642\u0639");
    const chatId = currentChat.chat.id;
    const expiresAt2 = new Date(Date.now() + mins * 6e4).toISOString();
    toast("\u062C\u0627\u0631\u064D \u062A\u062D\u062F\u064A\u062F \u0645\u0648\u0642\u0639\u0643\u2026");
    navigator.geolocation.getCurrentPosition(async (pos) => {
      beginLiveWatch(chatId, expiresAt2);
      myLiveShare.lastSent = 0;
      await pushLivePosition(pos);
      await sendMessage({
        kind: "location",
        body: "\u{1F4CD} \u0645\u0648\u0642\u0639 \u0645\u0628\u0627\u0634\u0631",
        meta: { expires_at: expiresAt2, duration_min: mins }
      });
      liveLocFetchedAt.delete(chatId);
      refreshLiveLocations(chatId);
      toast("\u0628\u062F\u0623\u062A \u0645\u0634\u0627\u0631\u0643\u0629 \u0645\u0648\u0642\u0639\u0643 \u0627\u0644\u0645\u0628\u0627\u0634\u0631 \u{1F4CD}");
    }, (err) => {
      toast(err && err.code === 1 ? "\u0625\u0630\u0646 \u0627\u0644\u0645\u0648\u0642\u0639 \u0645\u0631\u0641\u0648\u0636 \u2014 \u0641\u0639\u0651\u0644\u0647 \u0645\u0646 \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0647\u0627\u062A\u0641 \u2190 \u0627\u0644\u062A\u0637\u0628\u064A\u0642\u0627\u062A \u2190 \u0647\u062F\u0631\u0647 \u2190 \u0627\u0644\u0623\u0630\u0648\u0646\u0627\u062A \u2190 \u0627\u0644\u0645\u0648\u0642\u0639" : "\u062A\u0639\u0630\u0631 \u062A\u062D\u062F\u064A\u062F \u0627\u0644\u0645\u0648\u0642\u0639 \u2014 \u0641\u0639\u0651\u0644 GPS \u0648\u062D\u0627\u0648\u0644 \u0641\u064A \u0645\u0643\u0627\u0646 \u0645\u0641\u062A\u0648\u062D");
    }, { enableHighAccuracy: true, timeout: 2e4, maximumAge: 3e4 });
  }
  var OFF_CALL_RATE = 8e3;
  var offCall = null;
  function offCallSend(obj) {
    try {
      window.HadrahOffline.send(JSON.stringify({
        kind: "vcall",
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 9),
        ...obj
      }));
    } catch (e) {
    }
  }
  function renderOfflineCallPanel(myName) {
    const box = $("#off-call");
    if (!box) return;
    if (!offCall) {
      box.innerHTML = `<button class="btn primary" id="off-call-join" style="width:100%">
      \u{1F4DE} \u0645\u0643\u0627\u0644\u0645\u0629 \u0635\u0648\u062A\u064A\u0629 \u0641\u064A \u0627\u0644\u063A\u0631\u0641\u0629 (\u0628\u0644\u0627 \u0625\u0646\u062A\u0631\u0646\u062A)</button>
      <small style="color:var(--muted);display:block;margin-top:6px;line-height:1.8">
      \u0635\u0648\u062A \u062D\u064A \u0628\u064A\u0646 \u0623\u0639\u0636\u0627\u0621 \u0627\u0644\u063A\u0631\u0641\u0629 \u0639\u0628\u0631 \u0627\u0644\u0645\u0636\u064A\u0641 \u2014 \u062A\u0623\u062E\u064A\u0631 \u0646\u062D\u0648 \u062B\u0627\u0646\u064A\u0629\u060C \u0648\u0639\u0645\u0644\u064A\u0627\u064B
      \u062D\u062A\u0649 \u0664 \u0645\u0634\u0627\u0631\u0643\u064A\u0646. \u0627\u0644\u0645\u0636\u064A\u0641 \u064A\u0631\u062D\u0651\u0644 \u0627\u0644\u0635\u0648\u062A \u0648\u064A\u0633\u0645\u0639\u0647 \u0643\u0639\u0636\u0648.</small>`;
      $("#off-call-join").onclick = () => joinOfflineCall(myName);
      return;
    }
    const peers = [...offCall.peers.values()].filter((p) => Date.now() - p.at < 12e3);
    box.innerHTML = `<div style="border:1px solid var(--border,#333);border-radius:12px;padding:10px">
    <b>\u{1F4DE} \u0641\u064A \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u0642\u0631\u064A\u0628\u0629</b>
    <div style="color:var(--muted);font-size:13px;margin:6px 0">
      \u0623\u0646\u062A${offCall.muted ? " (\u0635\u0627\u0645\u062A \u{1F507})" : ""}${peers.length ? " \xB7 " + peers.map((p) => esc(p.name) + (p.muted ? " \u{1F507}" : "")).join("\u060C ") : " \xB7 \u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0627\u0646\u0636\u0645\u0627\u0645 \u0622\u062E\u0631\u064A\u0646 \u0645\u0646 \u0627\u0644\u063A\u0631\u0641\u0629\u2026"}</div>
    <div style="display:flex;gap:8px">
      <button class="btn" id="off-call-mute" style="flex:1">${offCall.muted ? "\u{1F50A} \u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u0643\u062A\u0645" : "\u{1F507} \u0643\u062A\u0645"}</button>
      <button class="btn danger" id="off-call-leave" style="flex:1">\u0645\u063A\u0627\u062F\u0631\u0629 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629</button>
    </div></div>`;
    $("#off-call-mute").onclick = () => {
      var _a4;
      offCall.muted = !offCall.muted;
      (_a4 = offCall.stream) == null ? void 0 : _a4.getAudioTracks().forEach((t) => {
        t.enabled = !offCall.muted;
      });
      offCallSend({ action: "presence", from: offCall.myName, muted: offCall.muted });
      renderOfflineCallPanel(offCall.myName);
    };
    $("#off-call-leave").onclick = () => stopOfflineCall(true);
  }
  async function joinOfflineCall(myName) {
    if (offCall) return;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      } });
    } catch (e) {
      return toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u0648\u0635\u0648\u0644 \u0644\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646 \u2014 \u0627\u0633\u0645\u062D \u0628\u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0629 \u0644\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u0642\u0631\u064A\u0628\u0629");
    }
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    await ctx.resume().catch(() => {
    });
    offCall = {
      myName,
      muted: false,
      stream,
      ctx,
      peers: /* @__PURE__ */ new Map(),
      playAt: /* @__PURE__ */ new Map(),
      heartbeat: null,
      proc: null,
      pending: []
    };
    const src = ctx.createMediaStreamSource(stream);
    const proc = ctx.createScriptProcessor(4096, 1, 1);
    offCall.proc = proc;
    const ratio = ctx.sampleRate / OFF_CALL_RATE;
    proc.onaudioprocess = (e) => {
      if (!offCall || offCall.muted) return;
      const input = e.inputBuffer.getChannelData(0);
      const n = Math.floor(input.length / ratio);
      const pcm = new Int16Array(n);
      for (let i = 0; i < n; i++) {
        let sum = 0;
        const from = Math.floor(i * ratio);
        const to = Math.min(input.length, Math.floor((i + 1) * ratio));
        for (let j = from; j < to; j++) sum += input[j];
        const v = Math.max(-1, Math.min(1, sum / Math.max(1, to - from)));
        pcm[i] = Math.round(v * 32767);
      }
      offCall.pending.push(pcm);
      const total = offCall.pending.reduce((a, c) => a + c.length, 0);
      if (total < OFF_CALL_RATE / 4) return;
      const all = new Int16Array(total);
      let off = 0;
      offCall.pending.forEach((c) => {
        all.set(c, off);
        off += c.length;
      });
      offCall.pending = [];
      const bytes = new Uint8Array(all.buffer);
      let bin = "";
      for (let i = 0; i < bytes.length; i += 32768)
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
      offCallSend({ action: "audio", from: offCall.myName, pcm: btoa(bin) });
    };
    src.connect(proc);
    proc.connect(ctx.destination);
    offCallSend({ action: "presence", from: myName, muted: false });
    offCall.heartbeat = setInterval(() => {
      if (!offCall) return;
      offCallSend({ action: "presence", from: offCall.myName, muted: offCall.muted });
      renderOfflineCallPanel(offCall.myName);
    }, 5e3);
    renderOfflineCallPanel(myName);
    toast("\u0627\u0646\u0636\u0645\u0645\u062A \u0644\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u0642\u0631\u064A\u0628\u0629 \u{1F4DE}");
  }
  function stopOfflineCall(announce) {
    var _a4, _b;
    if (!offCall) return;
    const name = offCall.myName;
    if (announce) offCallSend({ action: "leave", from: name });
    clearInterval(offCall.heartbeat);
    try {
      offCall.proc && offCall.proc.disconnect();
    } catch (e) {
    }
    (_a4 = offCall.stream) == null ? void 0 : _a4.getTracks().forEach((t) => t.stop());
    (_b = offCall.ctx) == null ? void 0 : _b.close().catch(() => {
    });
    offCall = null;
    renderOfflineCallPanel(name);
  }
  function handleOfflineCallMsg(m) {
    if (!m || !m.from) return;
    if (offCall && m.from === offCall.myName) return;
    if (m.action === "presence" || m.action === "audio") {
      if (!offCall) {
        const box = $("#off-call");
        if (box && !box.dataset.noted) {
          box.dataset.noted = "1";
          toast(`\u{1F4DE} ${m.from} \u0641\u064A \u0645\u0643\u0627\u0644\u0645\u0629 \u0635\u0648\u062A\u064A\u0629 \u0628\u0627\u0644\u063A\u0631\u0641\u0629 \u2014 \u0627\u0646\u0636\u0645 \u0645\u0646 \u0627\u0644\u0632\u0631`);
        }
        return;
      }
      const prev = offCall.peers.get(m.from) || {};
      offCall.peers.set(m.from, {
        name: m.from,
        at: Date.now(),
        muted: m.action === "presence" ? !!m.muted : prev.muted
      });
      if (m.action === "presence") renderOfflineCallPanel(offCall.myName);
    }
    if (m.action === "leave" && offCall) {
      offCall.peers.delete(m.from);
      offCall.playAt.delete(m.from);
      renderOfflineCallPanel(offCall.myName);
      return;
    }
    if (m.action !== "audio" || !offCall || !m.pcm) return;
    try {
      const bin = atob(m.pcm);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const pcm = new Int16Array(bytes.buffer, 0, Math.floor(bytes.length / 2));
      const buf = offCall.ctx.createBuffer(1, pcm.length, OFF_CALL_RATE);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < pcm.length; i++) ch[i] = pcm[i] / 32768;
      const srcNode = offCall.ctx.createBufferSource();
      srcNode.buffer = buf;
      srcNode.connect(offCall.ctx.destination);
      const now = offCall.ctx.currentTime;
      let at = offCall.playAt.get(m.from) || 0;
      if (at < now + 0.05 || at > now + 2.5) at = now + 0.35;
      srcNode.start(at);
      offCall.playAt.set(m.from, at + buf.duration);
    } catch (e) {
    }
  }
  window.H = {
    get sb() {
      return sb;
    },
    get me() {
      return me;
    },
    get chats() {
      return chats;
    },
    get currentChat() {
      return currentChat;
    },
    esc,
    toast,
    avatarHtml,
    openModal,
    closeModal,
    openChat,
    startDm,
    openUserProfile,
    getProfiles,
    profilesCache,
    switchPane,
    fmtDay,
    fmtTime,
    fmtSize,
    openAssistant,
    loadChats,
    chatTitle,
    previewText,
    buildDmTextPayloadForChat,
    cacheOfflineSnapshot,
    restoreOfflineSnapshot,
    cacheMediaUrls,
    cachedMediaUrl,
    hydrateCachedMedia,
    scheduleHydrateCachedMedia,
    isOfflineNow,
    renderOfflineBanner,
    setOfflineSyncFailed(v) {
      offlineSyncFailed = !!v;
      renderOfflineBanner();
    },
    onReady(cb) {
      if (window.__hadrahReady) cb();
      else window.addEventListener("hadrah:ready", cb, { once: true });
    }
  };
  (async function init() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(() => {
      });
    }
    if (!isConfigured()) {
      $("#setup-warning").classList.remove("hidden");
      return;
    }
    captureInviteFromUrl();
    initAppLock();
    sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    watchRecovery();
    let session = null;
    try {
      session = (await sb.auth.getSession()).data.session;
    } catch (e) {
    }
    if (!session && !recovering && navigator.onLine)
      session = await restoreNativeSession();
    if (session) persistNativeSession(session);
    const hasCachedIdentity = !!cachedMyProfile() && document.documentElement.classList.contains("has-session");
    if ((session || hasCachedIdentity) && !recovering) await enterApp();
    else if (!recovering) {
      document.documentElement.classList.remove("has-session");
      $("#view-main").classList.add("hidden");
      $("#view-auth").classList.remove("hidden");
    }
    checkForUpdate();
  })();
})();
