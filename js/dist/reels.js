(() => {
  // js/reels.js
  (function() {
    "use strict";
    function whenH(cb) {
      if (window.H && typeof window.H.onReady === "function") return cb(window.H);
      let tries = 0;
      const t = setInterval(() => {
        if (window.H && typeof window.H.onReady === "function") {
          clearInterval(t);
          cb(window.H);
        } else if (++tries > 150) clearInterval(t);
      }, 100);
    }
    whenH((H) => H.onReady(() => init(H)));
    const SOUNDS = [
      { title: "\u0646\u0633\u064A\u0645 \u0627\u0644\u0641\u062C\u0631", notes: [523, 587, 659, 784, 659, 587] },
      { title: "\u0647\u062F\u0631\u0647 \u0627\u0644\u0644\u064A\u0644", notes: [440, 523, 494, 440, 392, 440] },
      { title: "\u0645\u0642\u064A\u0644 \u0627\u0644\u0623\u0635\u062D\u0627\u0628", notes: [659, 659, 784, 880, 784, 659] },
      { title: "\u0637\u0631\u064A\u0642 \u0635\u0646\u0639\u0627\u0621", notes: [494, 587, 659, 587, 494, 440] },
      { title: "\u0642\u0647\u0648\u0629 \u0627\u0644\u0635\u0628\u0627\u062D", notes: [784, 659, 587, 659, 784, 880] },
      { title: "\u0646\u062C\u0648\u0645 \u062A\u0639\u0632", notes: [587, 659, 740, 659, 587, 494] }
    ];
    let audioCtx = null;
    function playSound(title) {
      const s = SOUNDS.find((x) => x.title === title) || SOUNDS[0];
      try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === "suspended") audioCtx.resume();
        const seq = s.notes.concat(s.notes);
        seq.forEach((f, i) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = "sine";
          o.frequency.value = f;
          const t0 = audioCtx.currentTime + i * 0.32;
          g.gain.setValueAtTime(1e-4, t0);
          g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.04);
          g.gain.exponentialRampToValueAtTime(1e-4, t0 + 0.3);
          o.connect(g).connect(audioCtx.destination);
          o.start(t0);
          o.stop(t0 + 0.32);
        });
      } catch (e) {
      }
    }
    function init(H) {
      const pane = document.getElementById("pane-reels");
      if (!pane || pane.dataset.rlReady) return;
      pane.dataset.rlReady = "1";
      const esc = H.esc;
      const lowData = () => localStorage.getItem("hadrah-lowdata") === "1";
      const MB = 1024 * 1024;
      let tab = "all";
      let reels = [];
      let likeCounts = /* @__PURE__ */ new Map();
      let commentCounts = /* @__PURE__ */ new Map();
      let myLikes = /* @__PURE__ */ new Set();
      let mySaves = /* @__PURE__ */ new Map();
      let following = /* @__PURE__ */ new Set();
      let followPending = /* @__PURE__ */ new Set();
      let hidden = /* @__PURE__ */ new Set();
      let blockedAuthors = /* @__PURE__ */ new Set();
      let countedViews = /* @__PURE__ */ new Set();
      let tagFilter = null;
      let collectionFilter = null;
      let collections = [];
      let muted = localStorage.getItem("hadrah-reels-muted") !== "0";
      let loaded = false;
      let loading = false;
      let currentId = null;
      let uploading = false;
      let viewTimer = null;
      injectStyle();
      pane.innerHTML = `
      <div class="rl-wrap">
        <div class="rl-feed" id="rl-feed" aria-label="\u0627\u0644\u0631\u064A\u0644\u0627\u062A"></div>
        <header class="rl-header">
          <div class="rl-head-row">
            <h2 class="rl-title">\u0627\u0644\u0631\u064A\u0644\u0627\u062A</h2>
            <button class="rl-upload-btn" id="rl-upload" type="button"
              aria-label="\u0646\u0634\u0631 \u0631\u064A\u0644 \u062C\u062F\u064A\u062F" title="\u0646\u0634\u0631 \u0631\u064A\u0644 \u062C\u062F\u064A\u062F">\uFF0B</button>
          </div>
          <nav class="rl-tabs" role="tablist" aria-label="\u062A\u0635\u0641\u064A\u0629 \u0627\u0644\u0631\u064A\u0644\u0627\u062A">
            <button type="button" role="tab" data-rl-tab="all" class="rl-tab rl-on">\u0627\u0644\u0643\u0644</button>
            <button type="button" role="tab" data-rl-tab="following" class="rl-tab">\u0623\u062A\u0627\u0628\u0639\u0647\u0645</button>
            <button type="button" role="tab" data-rl-tab="saved" class="rl-tab">\u0645\u062D\u0641\u0648\u0638\u0629</button>
          </nav>
          <div class="rl-filterbar" id="rl-filterbar"></div>
        </header>
        <input type="file" id="rl-file" accept="video/*" class="rl-hidden-file">
      </div>`;
      const feed = pane.querySelector("#rl-feed");
      const fileInput = pane.querySelector("#rl-file");
      const filterBar = pane.querySelector("#rl-filterbar");
      const reelById = (id) => reels.find((r) => r.id === id);
      const itemEl = (id) => feed.querySelector(`.rl-item[data-id="${CSS.escape(String(id))}"]`);
      const paneVisible = () => !pane.classList.contains("hidden") && pane.offsetParent !== null;
      const fmtCount = (n) => {
        n = Number(n) || 0;
        if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
        if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
        return String(n);
      };
      const extractTags = (text) => [...new Set((String(text || "").match(/#[\p{L}\p{N}_]+/gu) || []).map((t) => t.slice(1).toLowerCase()))];
      function richCaption(text) {
        return esc(text).replace(
          /#([\p{L}\p{N}_]+)/gu,
          '<button type="button" class="rl-tag" data-rl-tag="$1">#$1</button>'
        ).replace(
          /@([\p{L}\p{N}_.]+)/gu,
          '<button type="button" class="rl-tag" data-rl-mention="$1">@$1</button>'
        );
      }
      function pauseAll(exceptId) {
        feed.querySelectorAll("video.rl-video").forEach((v) => {
          var _a;
          if (exceptId && ((_a = v.closest(".rl-item")) == null ? void 0 : _a.dataset.id) === exceptId) return;
          if (!v.paused) v.pause();
        });
      }
      function playVideo(item) {
        const v = item == null ? void 0 : item.querySelector("video.rl-video");
        if (!v) return;
        v.muted = muted;
        const p = v.play();
        if (p && p.catch) p.catch(() => {
        });
      }
      function renderFilterBar() {
        var _a;
        let html = "";
        if (tagFilter)
          html += `<button type="button" class="rl-chip rl-chip-on" id="rl-clear-tag">
          #${esc(tagFilter)} \u2715</button>`;
        if (tab === "saved" && collections.length) {
          html += `<button type="button" class="rl-chip ${collectionFilter === null ? "rl-chip-on" : ""}"
          data-rl-collection="">\u0643\u0644 \u0627\u0644\u0645\u062D\u0641\u0648\u0638\u0629</button>` + collections.map((c) => `<button type="button"
            class="rl-chip ${collectionFilter === c ? "rl-chip-on" : ""}"
            data-rl-collection="${esc(c)}">\u{1F4C1} ${esc(c)}</button>`).join("");
        }
        filterBar.innerHTML = html;
        (_a = filterBar.querySelector("#rl-clear-tag")) == null ? void 0 : _a.addEventListener("click", () => {
          tagFilter = null;
          renderFilterBar();
          loadFeed();
        });
        filterBar.querySelectorAll("[data-rl-collection]").forEach((b) => b.addEventListener("click", () => {
          collectionFilter = b.dataset.rlCollection || null;
          renderFilterBar();
          loadFeed();
        }));
      }
      const feedCacheKey = () => "reels:" + tab + ":" + (tagFilter || "") + ":" + (collectionFilter || "");
      async function restoreCachedFeed() {
        var _a, _b;
        try {
          const snap = await ((_a = H.restoreOfflineSnapshot) == null ? void 0 : _a.call(H, feedCacheKey()));
          if (!(snap == null ? void 0 : snap.reels)) return false;
          reels = snap.reels;
          likeCounts = new Map(snap.likeCounts || []);
          commentCounts = new Map(snap.commentCounts || []);
          myLikes = new Set(snap.myLikes || []);
          mySaves = new Map(snap.mySaves || []);
          following = new Set(snap.following || []);
          followPending = new Set(snap.followPending || []);
          hidden = new Set(snap.hidden || []);
          blockedAuthors = new Set(snap.blockedAuthors || []);
          collections = snap.collections || [];
          await H.getProfiles(reels.map((r) => r.user_id));
          renderFilterBar();
          renderFeed();
          (_b = H.scheduleHydrateCachedMedia) == null ? void 0 : _b.call(H);
          return true;
        } catch (e) {
          return false;
        }
      }
      function cacheFeedSnapshot() {
        var _a, _b;
        (_a = H.cacheOfflineSnapshot) == null ? void 0 : _a.call(H, feedCacheKey(), {
          reels,
          likeCounts: [...likeCounts.entries()],
          commentCounts: [...commentCounts.entries()],
          myLikes: [...myLikes],
          mySaves: [...mySaves.entries()],
          following: [...following],
          followPending: [...followPending],
          hidden: [...hidden],
          blockedAuthors: [...blockedAuthors],
          collections
        });
        (_b = H.cacheMediaUrls) == null ? void 0 : _b.call(H, [
          ...reels.slice(0, 18).flatMap((r) => {
            var _a2;
            return [
              r.cover_url,
              (_a2 = H.profilesCache.get(r.user_id)) == null ? void 0 : _a2.avatar_url
            ];
          }),
          ...lowData() ? [] : reels.slice(0, 6).map((r) => r.media_url)
        ], 42);
      }
      async function loadFeed() {
        var _a, _b, _c, _d;
        if (loading) return;
        loading = true;
        const hadCached = await restoreCachedFeed();
        if (!hadCached)
          feed.innerHTML = `<div class="rl-state"><div class="rl-spinner"></div><p>\u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0631\u064A\u0644\u0627\u062A\u2026</p></div>`;
        try {
          const sb = H.sb, me = H.me;
          const [fol, hid, blk] = await Promise.all([
            sb.from("follows").select("followee_id,status").eq("follower_id", me.id),
            sb.from("reel_hidden").select("reel_id").eq("user_id", me.id),
            sb.from("blocks").select("blocked_id").eq("blocker_id", me.id)
          ]);
          if (!fol.error) {
            following = new Set((fol.data || []).filter((r) => r.status !== "pending").map((r) => r.followee_id));
            followPending = new Set((fol.data || []).filter((r) => r.status === "pending").map((r) => r.followee_id));
          }
          if (!hid.error) hidden = new Set((hid.data || []).map((r) => r.reel_id));
          if (!blk.error) blockedAuthors = new Set((blk.data || []).map((r) => r.blocked_id));
          let query = sb.from("reels").select("*").order("created_at", { ascending: false }).limit(60);
          if (tab === "following") {
            query = query.in("user_id", [...following, me.id]);
          } else if (tab === "saved") {
            const sv = await sb.from("reel_saves").select("reel_id,collection").eq("user_id", me.id);
            if (sv.error) throw sv.error;
            collections = [...new Set((sv.data || []).map((r) => r.collection).filter(Boolean))];
            renderFilterBar();
            let rows = sv.data || [];
            if (collectionFilter !== null)
              rows = rows.filter((r) => (r.collection || "") === collectionFilter);
            const ids = rows.map((r) => r.reel_id);
            if (!ids.length) {
              reels = [];
              renderFeed();
              cacheFeedSnapshot();
              return;
            }
            query = query.in("id", ids);
          }
          if (tagFilter)
            query = query.or(
              `hashtags.ilike.%${tagFilter}%,caption.ilike.%#${tagFilter}%`
            );
          const { data, error } = await query;
          if (error) throw error;
          reels = (data || []).filter((r) => r.user_id === me.id || tab === "saved" && !blockedAuthors.has(r.user_id) || !hidden.has(r.id) && !blockedAuthors.has(r.user_id));
          await loadCounts(reels.map((r) => r.id));
          await H.getProfiles(reels.map((r) => r.user_id));
          if (tab === "all" && !tagFilter) rankReels();
          renderFeed();
          cacheFeedSnapshot();
          (_a = H.setOfflineSyncFailed) == null ? void 0 : _a.call(H, false);
        } catch (e) {
          (_b = H.setOfflineSyncFailed) == null ? void 0 : _b.call(H, true);
          if (hadCached || reels.length) {
            renderFeed();
            (_c = H.scheduleHydrateCachedMedia) == null ? void 0 : _c.call(H);
            return;
          }
          feed.innerHTML = `
          <div class="rl-state">
            <p>\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0631\u064A\u0644\u0627\u062A${(e == null ? void 0 : e.message) ? ": " + esc(e.message) : ""}</p>
            <button type="button" class="rl-btn rl-btn-primary" id="rl-retry">\u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629</button>
          </div>`;
          (_d = feed.querySelector("#rl-retry")) == null ? void 0 : _d.addEventListener("click", loadFeed);
        } finally {
          loading = false;
          loaded = true;
        }
      }
      function rankReels() {
        const now = Date.now();
        const score = (r) => {
          const ageH = Math.max(0, (now - new Date(r.created_at).getTime()) / 36e5);
          const recency = 30 / (1 + ageH / 12);
          return (likeCounts.get(r.id) || 0) * 3 + (commentCounts.get(r.id) || 0) * 5 + (r.view_count || 0) * 0.1 + recency + (following.has(r.user_id) ? 8 : 0);
        };
        reels.sort((a, b) => score(b) - score(a));
      }
      async function loadCounts(ids) {
        likeCounts = new Map(ids.map((id) => [id, 0]));
        commentCounts = new Map(ids.map((id) => [id, 0]));
        myLikes = /* @__PURE__ */ new Set();
        mySaves = /* @__PURE__ */ new Map();
        if (!ids.length) return;
        const sb = H.sb, me = H.me;
        const [likes, comments, saves] = await Promise.all([
          sb.from("reel_likes").select("reel_id,user_id").in("reel_id", ids),
          sb.from("reel_comments").select("reel_id").in("reel_id", ids),
          sb.from("reel_saves").select("reel_id,collection").eq("user_id", me.id).in("reel_id", ids)
        ]);
        (likes.data || []).forEach((r) => {
          likeCounts.set(r.reel_id, (likeCounts.get(r.reel_id) || 0) + 1);
          if (r.user_id === me.id) myLikes.add(r.reel_id);
        });
        (comments.data || []).forEach((r) => commentCounts.set(r.reel_id, (commentCounts.get(r.reel_id) || 0) + 1));
        (saves.data || []).forEach((r) => mySaves.set(r.reel_id, r.collection || ""));
      }
      function emptyHtml() {
        if (tagFilter)
          return `<div class="rl-state"><div class="rl-state-ico">#</div>
          <p>\u0644\u0627 \u0631\u064A\u0644\u0627\u062A \u0628\u0647\u0627\u0634\u062A\u0627\u063A #${esc(tagFilter)} \u0628\u0639\u062F.</p></div>`;
        if (tab === "following")
          return `<div class="rl-state"><div class="rl-state-ico">\u{1F465}</div>
          <p>\u0644\u0627 \u0631\u064A\u0644\u0627\u062A \u0645\u0645\u0646 \u062A\u062A\u0627\u0628\u0639\u0647\u0645 \u0628\u0639\u062F.<br>\u062A\u0627\u0628\u0639 \u0623\u0634\u062E\u0627\u0635\u0627\u064B \u0645\u0646 \u062A\u0628\u0648\u064A\u0628 \xAB\u0627\u0644\u0643\u0644\xBB \u0644\u062A\u0638\u0647\u0631 \u0631\u064A\u0644\u0627\u062A\u0647\u0645 \u0647\u0646\u0627.</p></div>`;
        if (tab === "saved")
          return `<div class="rl-state"><div class="rl-state-ico">\u{1F516}</div>
          <p>\u0644\u0627 \u0631\u064A\u0644\u0627\u062A \u0645\u062D\u0641\u0648\u0638\u0629${collectionFilter ? " \u0641\u064A \u0647\u0630\u0647 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629" : ""} \u0628\u0639\u062F.<br>\u0627\u0636\u063A\u0637 \u{1F516} \u0639\u0644\u0649 \u0623\u064A \u0631\u064A\u0644 \u0644\u062D\u0641\u0638\u0647 \u0647\u0646\u0627.</p></div>`;
        return `<div class="rl-state"><div class="rl-state-ico">\u{1F3AC}</div>
        <p>\u0644\u0627 \u0631\u064A\u0644\u0627\u062A \u0628\u0639\u062F \u2014 \u0643\u0646 \u0623\u0648\u0644 \u0645\u0646 \u064A\u0646\u0634\u0631</p>
        <button type="button" class="rl-btn rl-btn-primary" data-rl-upload>\uFF0B \u0627\u0646\u0634\u0631 \u0631\u064A\u0644\u0627\u064B</button></div>`;
      }
      function itemHtml(r) {
        const me = H.me;
        const author = H.profilesCache.get(r.user_id) || {};
        const mine = r.user_id === me.id;
        const name = author.display_name || author.username || "\u0645\u0633\u062A\u062E\u062F\u0645 \u0647\u062F\u0631\u0647";
        const liked = myLikes.has(r.id);
        const saved = mySaves.has(r.id);
        const isFollowing = following.has(r.user_id);
        return `
      <article class="rl-item" data-id="${esc(r.id)}" data-author="${esc(r.user_id)}">
        <div class="rl-stage">
          <video class="rl-video" src="${esc(r.media_url)}" loop playsinline
            ${r.cover_url ? `poster="${esc(r.cover_url)}"` : ""}
            ${muted ? "muted" : ""} preload="${lowData() ? "none" : "metadata"}"></video>
          <div class="rl-play" aria-hidden="true"><span>\u25B6</span></div>
          <div class="rl-heart" aria-hidden="true">\u2764\uFE0F</div>
        </div>
        <div class="rl-shade"></div>
        <div class="rl-progress"><span data-rl-progress></span></div>

        <div class="rl-info">
          <div class="rl-author">
            <button type="button" class="rl-author-btn" data-rl-act="profile"
              aria-label="\u0645\u0644\u0641 \u0635\u0627\u062D\u0628 \u0627\u0644\u0631\u064A\u0644">${H.avatarHtml(author, "rl-av")}</button>
            <div class="rl-author-text">
              <button type="button" class="rl-author-name" data-rl-act="profile"><b>${esc(name)}</b></button>
              ${author.username ? `<small dir="ltr">@${esc(author.username)}</small>` : ""}
            </div>
            ${mine ? `<span class="rl-mine-badge">\u0631\u064A\u0644\u0643</span>` : `
              <button type="button" class="rl-follow ${isFollowing ? "rl-following" : ""}"
                data-rl-act="follow">${isFollowing ? "\u0623\u062A\u0627\u0628\u0639 \u2713" : followPending.has(r.user_id) ? "\u0637\u0644\u0628 \u0645\u064F\u0631\u0633\u0644" : "\u0645\u062A\u0627\u0628\u0639\u0629"}</button>`}
          </div>
          ${r.caption ? `<p class="rl-caption">${richCaption(r.caption)}</p>` : ""}
          ${r.sound_title ? `<button type="button" class="rl-sound" data-rl-act="sound">
            \u{1F3B5} ${esc(r.sound_title)} <small>(\u0635\u0648\u062A \u062A\u062C\u0631\u064A\u0628\u064A)</small></button>` : ""}
          <small class="rl-time">${esc(H.fmtDay(r.created_at))}</small>
        </div>

        <div class="rl-rail">
          <button type="button" class="rl-act ${liked ? "rl-liked" : ""}" data-rl-act="like"
            aria-label="\u0625\u0639\u062C\u0627\u0628"><span class="rl-act-ico">\u2764\uFE0F</span>
            <span class="rl-act-num" data-rl-like-num>${fmtCount(likeCounts.get(r.id) || 0)}</span></button>
          <button type="button" class="rl-act" data-rl-act="comments"
            aria-label="\u0627\u0644\u062A\u0639\u0644\u064A\u0642\u0627\u062A"><span class="rl-act-ico">\u{1F4AC}</span>
            <span class="rl-act-num" data-rl-comment-num>${fmtCount(commentCounts.get(r.id) || 0)}</span></button>
          <div class="rl-act rl-act-static" aria-label="\u0627\u0644\u0645\u0634\u0627\u0647\u062F\u0627\u062A">
            <span class="rl-act-ico">\u{1F441}</span>
            <span class="rl-act-num" data-rl-view-num>${fmtCount(r.view_count || 0)}</span></div>
          <button type="button" class="rl-act ${saved ? "rl-saved" : ""}" data-rl-act="save"
            aria-label="\u062D\u0641\u0638"><span class="rl-act-ico">\u{1F516}</span>
            <span class="rl-act-num">${saved ? "\u0645\u062D\u0641\u0648\u0638" : "\u062D\u0641\u0638"}</span></button>
          <button type="button" class="rl-act" data-rl-act="share"
            aria-label="\u0645\u0634\u0627\u0631\u0643\u0629"><span class="rl-act-ico">\u2197\uFE0F</span>
            <span class="rl-act-num">\u0645\u0634\u0627\u0631\u0643\u0629</span></button>
          ${mine ? "" : `
          <button type="button" class="rl-act" data-rl-act="dm"
            aria-label="\u0645\u0631\u0627\u0633\u0644\u0629 \u0635\u0627\u062D\u0628 \u0627\u0644\u0631\u064A\u0644"><span class="rl-act-ico">\u2709\uFE0F</span>
            <span class="rl-act-num">\u0631\u0627\u0633\u0644\u0647</span></button>`}
          <button type="button" class="rl-act" data-rl-act="mute"
            aria-label="\u0643\u062A\u0645 \u0623\u0648 \u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0635\u0648\u062A"><span class="rl-act-ico" data-rl-mute-ico>${muted ? "\u{1F507}" : "\u{1F50A}"}</span>
            <span class="rl-act-num">${muted ? "\u0635\u0627\u0645\u062A" : "\u0627\u0644\u0635\u0648\u062A"}</span></button>
          <button type="button" class="rl-act" data-rl-act="menu"
            aria-label="\u062E\u064A\u0627\u0631\u0627\u062A \u0627\u0644\u0631\u064A\u0644"><span class="rl-act-ico">\u22EE</span>
            <span class="rl-act-num">\u062E\u064A\u0627\u0631\u0627\u062A</span></button>
        </div>
      </article>`;
      }
      function renderFeed() {
        var _a;
        observer.disconnect();
        currentId = null;
        if (!reels.length) {
          feed.innerHTML = emptyHtml();
          return;
        }
        feed.innerHTML = reels.map(itemHtml).join("");
        feed.querySelectorAll(".rl-item").forEach((el) => {
          bindItem(el);
          observer.observe(el);
        });
        feed.scrollTop = 0;
        (_a = H.scheduleHydrateCachedMedia) == null ? void 0 : _a.call(H);
      }
      function refreshItem(id) {
        var _a;
        const el = itemEl(id);
        if (!el) return;
        const r = reelById(id);
        (_a = el.querySelector('[data-rl-act="like"]')) == null ? void 0 : _a.classList.toggle("rl-liked", myLikes.has(id));
        const ln = el.querySelector("[data-rl-like-num]");
        if (ln) ln.textContent = fmtCount(likeCounts.get(id) || 0);
        const cn = el.querySelector("[data-rl-comment-num]");
        if (cn) cn.textContent = fmtCount(commentCounts.get(id) || 0);
        const vn = el.querySelector("[data-rl-view-num]");
        if (vn && r) vn.textContent = fmtCount(r.view_count || 0);
        const saveBtn = el.querySelector('[data-rl-act="save"]');
        if (saveBtn) {
          saveBtn.classList.toggle("rl-saved", mySaves.has(id));
          saveBtn.querySelector(".rl-act-num").textContent = mySaves.has(id) ? "\u0645\u062D\u0641\u0648\u0638" : "\u062D\u0641\u0638";
        }
      }
      function refreshFollowButtons(authorId) {
        feed.querySelectorAll(`.rl-item[data-author="${CSS.escape(String(authorId))}"] .rl-follow`).forEach((b) => {
          const on = following.has(authorId);
          b.classList.toggle("rl-following", on);
          b.textContent = on ? "\u0623\u062A\u0627\u0628\u0639 \u2713" : followPending.has(authorId) ? "\u0637\u0644\u0628 \u0645\u064F\u0631\u0633\u0644" : "\u0645\u062A\u0627\u0628\u0639\u0629";
        });
      }
      function refreshMuteIcons() {
        feed.querySelectorAll("[data-rl-mute-ico]").forEach((s) => {
          var _a;
          s.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
          const num = (_a = s.closest(".rl-act")) == null ? void 0 : _a.querySelector(".rl-act-num");
          if (num) num.textContent = muted ? "\u0635\u0627\u0645\u062A" : "\u0627\u0644\u0635\u0648\u062A";
        });
        feed.querySelectorAll("video.rl-video").forEach((v) => {
          v.muted = muted;
        });
      }
      async function countView(id) {
        if (!navigator.onLine || countedViews.has(id)) return;
        countedViews.add(id);
        const r = reelById(id);
        try {
          const { data, error } = await H.sb.rpc("increment_reel_view", { p_reel: id });
          if (!error && r && typeof data === "number") {
            r.view_count = data;
            refreshItem(id);
          }
        } catch (e) {
        }
      }
      const observer = new IntersectionObserver((entries) => {
        var _a;
        for (const en of entries) {
          const id = en.target.dataset.id;
          if (en.isIntersecting && en.intersectionRatio >= 0.6) {
            currentId = id;
            pauseAll(id);
            if (paneVisible() && !document.hidden && !lowData()) playVideo(en.target);
            clearTimeout(viewTimer);
            viewTimer = setTimeout(() => {
              if (currentId === id && paneVisible()) countView(id);
            }, 1500);
            if (!lowData()) {
              const next = (_a = en.target.nextElementSibling) == null ? void 0 : _a.querySelector("video.rl-video");
              if (next && next.preload !== "auto") {
                next.preload = "auto";
                next.load();
              }
            }
          } else {
            const v = en.target.querySelector("video.rl-video");
            if (v && !v.paused) v.pause();
            if (currentId === id && !en.isIntersecting) currentId = null;
          }
        }
      }, { root: feed, threshold: [0, 0.6, 1] });
      function bindItem(el) {
        const id = el.dataset.id;
        const video = el.querySelector("video.rl-video");
        const stage = el.querySelector(".rl-stage");
        const bar = el.querySelector("[data-rl-progress]");
        video.addEventListener("play", () => el.classList.add("rl-playing"));
        video.addEventListener("pause", () => el.classList.remove("rl-playing"));
        video.addEventListener("timeupdate", () => {
          if (bar && video.duration > 0)
            bar.style.width = video.currentTime / video.duration * 100 + "%";
        });
        video.addEventListener("error", () => {
          if (!el.querySelector(".rl-video-err")) {
            const d = document.createElement("div");
            d.className = "rl-video-err";
            d.textContent = "\u062A\u0639\u0630\u0651\u0631 \u062A\u0634\u063A\u064A\u0644 \u0647\u0630\u0627 \u0627\u0644\u0641\u064A\u062F\u064A\u0648";
            stage.appendChild(d);
          }
        });
        let tapTimer = null;
        let longTimer = null;
        let longFired = false;
        stage.addEventListener("click", () => {
          if (longFired) {
            longFired = false;
            return;
          }
          if (tapTimer) {
            clearTimeout(tapTimer);
            tapTimer = null;
            burstHeart(el);
            if (!myLikes.has(id)) toggleLike(id);
            else if (video.paused) playVideo(el);
          } else {
            tapTimer = setTimeout(() => {
              tapTimer = null;
              if (video.paused) playVideo(el);
              else video.pause();
            }, 280);
          }
        });
        stage.addEventListener("pointerdown", () => {
          longTimer = setTimeout(() => {
            longFired = true;
            openReelMenu(id);
          }, 600);
        });
        ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => stage.addEventListener(ev, () => clearTimeout(longTimer)));
      }
      function burstHeart(el) {
        const h = el.querySelector(".rl-heart");
        if (!h) return;
        h.classList.remove("rl-burst");
        void h.offsetWidth;
        h.classList.add("rl-burst");
      }
      async function toggleLike(id) {
        const sb = H.sb, me = H.me;
        const was = myLikes.has(id);
        if (was) {
          myLikes.delete(id);
          likeCounts.set(id, Math.max(0, (likeCounts.get(id) || 1) - 1));
        } else {
          myLikes.add(id);
          likeCounts.set(id, (likeCounts.get(id) || 0) + 1);
        }
        refreshItem(id);
        const { error } = was ? await sb.from("reel_likes").delete().eq("reel_id", id).eq("user_id", me.id) : await sb.from("reel_likes").insert({ reel_id: id, user_id: me.id });
        if (error) {
          if (was) {
            myLikes.add(id);
            likeCounts.set(id, (likeCounts.get(id) || 0) + 1);
          } else {
            myLikes.delete(id);
            likeCounts.set(id, Math.max(0, (likeCounts.get(id) || 1) - 1));
          }
          refreshItem(id);
          H.toast("\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0625\u0639\u062C\u0627\u0628");
        }
      }
      async function setSave(id, collection) {
        const { error } = await H.sb.from("reel_saves").upsert({ reel_id: id, user_id: H.me.id, collection: collection || "" });
        if (error) {
          H.toast("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062D\u0641\u0638");
          return false;
        }
        mySaves.set(id, collection || "");
        if (collection && !collections.includes(collection)) collections.push(collection);
        refreshItem(id);
        renderFilterBar();
        return true;
      }
      async function toggleSave(id) {
        if (mySaves.has(id)) {
          const prev = mySaves.get(id);
          mySaves.delete(id);
          refreshItem(id);
          const { error } = await H.sb.from("reel_saves").delete().eq("reel_id", id).eq("user_id", H.me.id);
          if (error) {
            mySaves.set(id, prev);
            refreshItem(id);
            H.toast("\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u062D\u0641\u0638");
            return;
          }
          H.toast("\u0623\u064F\u0632\u064A\u0644 \u0645\u0646 \u0627\u0644\u0645\u062D\u0641\u0648\u0638\u0629");
          if (tab === "saved") removeReelFromFeed(id);
        } else if (await setSave(id, "")) {
          H.toast("\u062D\u064F\u0641\u0638 \u0641\u064A \xAB\u0645\u062D\u0641\u0648\u0638\u0629\xBB \u{1F516}");
        }
      }
      function saveToCollection(id) {
        H.openModal(`
        <h3 class="rl-modal-title">\u{1F4C1} \u062D\u0641\u0638 \u0641\u064A \u0645\u062C\u0645\u0648\u0639\u0629</h3>
        <div class="rl-modal-actions rl-modal-col">
          <button type="button" class="rl-btn" data-rl-col="">\u0627\u0644\u0645\u062D\u0641\u0648\u0638\u0629 \u0627\u0644\u0639\u0627\u0645\u0629</button>
          ${collections.map((c) => `<button type="button" class="rl-btn"
            data-rl-col="${esc(c)}">\u{1F4C1} ${esc(c)}</button>`).join("")}
        </div>
        <label class="rl-label">\u0645\u062C\u0645\u0648\u0639\u0629 \u062C\u062F\u064A\u062F\u0629
          <input type="text" id="rl-new-collection" maxlength="40" placeholder="\u0627\u0633\u0645 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629\u2026">
        </label>
        <div class="rl-modal-actions">
          <button type="button" class="rl-btn rl-btn-primary" id="rl-col-create">\u0625\u0646\u0634\u0627\u0621 \u0648\u062D\u0641\u0638</button>
          <button type="button" class="rl-btn" id="rl-modal-close">\u0625\u0644\u063A\u0627\u0621</button>
        </div>`);
        document.getElementById("rl-modal-close").onclick = () => H.closeModal();
        document.querySelectorAll("[data-rl-col]").forEach((b) => b.onclick = async () => {
          if (await setSave(id, b.dataset.rlCol)) {
            H.closeModal();
            H.toast("\u062D\u064F\u0641\u0638 \u{1F516}");
          }
        });
        document.getElementById("rl-col-create").onclick = async () => {
          const name = document.getElementById("rl-new-collection").value.trim();
          if (!name) return H.toast("\u0627\u0643\u062A\u0628 \u0627\u0633\u0645 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629");
          if (await setSave(id, name)) {
            H.closeModal();
            H.toast(`\u062D\u064F\u0641\u0638 \u0641\u064A \xAB${name}\xBB \u{1F4C1}`);
          }
        };
      }
      async function toggleFollow(authorId) {
        var _a;
        const sb = H.sb, me = H.me;
        const was = following.has(authorId) || followPending.has(authorId);
        if (was) {
          const { error: error2 } = await sb.from("follows").delete().eq("follower_id", me.id).eq("followee_id", authorId);
          if (error2) return H.toast("\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629");
          following.delete(authorId);
          followPending.delete(authorId);
          refreshFollowButtons(authorId);
          H.toast("\u0623\u0644\u063A\u064A\u062A \u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629");
          return;
        }
        await H.getProfiles([authorId]);
        const target = H.profilesCache.get(authorId);
        const priv = ((_a = target == null ? void 0 : target.privacy) == null ? void 0 : _a.account) === "private";
        const { error } = await sb.from("follows").insert({
          follower_id: me.id,
          followee_id: authorId,
          status: priv ? "pending" : "accepted"
        });
        if (error) return H.toast("\u062A\u0639\u0630\u0651\u0631\u062A \u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629");
        if (priv) followPending.add(authorId);
        else following.add(authorId);
        refreshFollowButtons(authorId);
        H.toast(priv ? "\u0623\u064F\u0631\u0633\u0644 \u0637\u0644\u0628 \u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629 \u{1F512}" : "\u062A\u062A\u0627\u0628\u0639 \u0627\u0644\u0622\u0646 \u2713");
      }
      function removeReelFromFeed(id) {
        reels = reels.filter((r) => r.id !== id);
        const el = itemEl(id);
        if (el) {
          observer.unobserve(el);
          el.remove();
        }
        if (!reels.length) feed.innerHTML = emptyHtml();
      }
      function shareReel(r) {
        const chats = H.chats || [];
        H.openModal(`
        <h3 class="rl-modal-title">\u2197\uFE0F \u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0631\u064A\u0644</h3>
        <div class="rl-modal-actions rl-modal-col">
          <button type="button" class="rl-btn" id="rl-share-ext">\u0645\u0634\u0627\u0631\u0643\u0629 \u062E\u0627\u0631\u062C \u0647\u062F\u0631\u0647 / \u0646\u0633\u062E \u0627\u0644\u0631\u0627\u0628\u0637</button>
        </div>
        <p class="rl-muted">\u0623\u0648 \u0623\u0631\u0633\u0644\u0647 \u0625\u0644\u0649 \u0645\u062D\u0627\u062F\u062B\u0629 \u0641\u064A \u0647\u062F\u0631\u0647:</p>
        <div class="rl-share-chats">
          ${chats.length ? chats.map((e) => `
            <button type="button" class="rl-share-row" data-rl-share-chat="${esc(e.chat.id)}">
              ${H.avatarHtml(e.partner || { name: e.chat.name, avatar_url: e.chat.avatar_url }, "rl-av-sm")}
              <span>${esc(H.chatTitle(e))}</span>
            </button>`).join("") : `<p class="rl-muted">\u0644\u0627 \u0645\u062D\u0627\u062F\u062B\u0627\u062A \u0628\u0639\u062F</p>`}
        </div>
        <div class="rl-modal-actions">
          <button type="button" class="rl-btn" id="rl-modal-close">\u0625\u063A\u0644\u0627\u0642</button>
        </div>`);
        document.getElementById("rl-modal-close").onclick = () => H.closeModal();
        document.getElementById("rl-share-ext").onclick = async () => {
          const text = r.caption ? `\u{1F3AC} ${r.caption} \u2014 \u0645\u0646 \u0647\u062F\u0631\u0647` : "\u{1F3AC} \u0631\u064A\u0644 \u0645\u0646 \u0647\u062F\u0631\u0647";
          if (navigator.share) {
            try {
              await navigator.share({ title: "\u0647\u062F\u0631\u0647 \u2014 \u0627\u0644\u0631\u064A\u0644\u0627\u062A", text, url: r.media_url });
            } catch (e) {
            }
            return;
          }
          try {
            await navigator.clipboard.writeText(r.media_url);
            H.toast("\u0646\u064F\u0633\u062E \u0631\u0627\u0628\u0637 \u0627\u0644\u0631\u064A\u0644 \u{1F517}");
          } catch (e) {
            H.toast("\u062A\u0639\u0630\u0651\u0631\u062A \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0645\u0646 \u0647\u0630\u0627 \u0627\u0644\u0645\u062A\u0635\u0641\u062D");
          }
        };
        document.querySelectorAll("[data-rl-share-chat]").forEach((b) => b.onclick = async () => {
          b.disabled = true;
          const body = `\u{1F3AC} \u0631\u064A\u0644 \u0645\u0646 \u0647\u062F\u0631\u0647${r.caption ? ": " + r.caption : ""}
${r.media_url}`;
          let enc;
          try {
            enc = await H.buildDmTextPayloadForChat(b.dataset.rlShareChat, body);
          } catch (e) {
            H.toast("\u062A\u0639\u0630\u0651\u0631 \u062A\u0634\u0641\u064A\u0631 \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u2014 \u0644\u0645 \u062A\u064F\u0631\u0633\u0644");
            b.disabled = false;
            return;
          }
          const { error } = await H.sb.from("messages").insert({
            chat_id: b.dataset.rlShareChat,
            sender_id: H.me.id,
            kind: "text",
            ...enc
          });
          if (error) {
            b.disabled = false;
            H.toast("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u0625\u0631\u0633\u0627\u0644");
            return;
          }
          H.closeModal();
          H.toast("\u0623\u064F\u0631\u0633\u0644 \u0627\u0644\u0631\u064A\u0644 \u0625\u0644\u0649 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u2713");
        });
      }
      function openReelMenu(id) {
        const r = reelById(id);
        if (!r) return;
        const mine = r.user_id === H.me.id;
        H.openModal(`
        <h3 class="rl-modal-title">\u062E\u064A\u0627\u0631\u0627\u062A \u0627\u0644\u0631\u064A\u0644</h3>
        <div class="rl-modal-actions rl-modal-col">
          <button type="button" class="rl-btn" id="rl-m-save-col">\u{1F4C1} \u062D\u0641\u0638 \u0641\u064A \u0645\u062C\u0645\u0648\u0639\u0629</button>
          <button type="button" class="rl-btn" id="rl-m-copy">\u{1F517} \u0646\u0633\u062E \u0627\u0644\u0631\u0627\u0628\u0637</button>
          ${mine ? `
          <button type="button" class="rl-btn" id="rl-m-edit">\u270F\uFE0F \u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0648\u0635\u0641</button>
          <button type="button" class="rl-btn rl-btn-danger" id="rl-m-delete">\u{1F5D1} \u062D\u0630\u0641 \u0627\u0644\u0631\u064A\u0644 \u0646\u0647\u0627\u0626\u064A\u0627\u064B</button>` : `
          <button type="button" class="rl-btn" id="rl-m-hide">\u{1F648} \u063A\u064A\u0631 \u0645\u0647\u062A\u0645 \u2014 \u0625\u062E\u0641\u0627\u0621 \u0645\u0646 \u062E\u0644\u0627\u0635\u062A\u064A</button>
          <button type="button" class="rl-btn" id="rl-m-report">\u{1F6A9} \u0625\u0628\u0644\u0627\u063A \u0639\u0646 \u0627\u0644\u0631\u064A\u0644</button>
          <button type="button" class="rl-btn rl-btn-danger" id="rl-m-block">\u{1F6AB} \u062D\u0638\u0631 \u0635\u0627\u062D\u0628 \u0627\u0644\u0631\u064A\u0644</button>`}
          <button type="button" class="rl-btn" id="rl-modal-close">\u0625\u0644\u063A\u0627\u0621</button>
        </div>`);
        const on = (sel, fn) => {
          const el = document.getElementById(sel);
          if (el) el.onclick = fn;
        };
        on("rl-modal-close", () => H.closeModal());
        on("rl-m-save-col", () => saveToCollection(id));
        on("rl-m-copy", async () => {
          try {
            await navigator.clipboard.writeText(r.media_url);
            H.toast("\u0646\u064F\u0633\u062E \u0631\u0627\u0628\u0637 \u0627\u0644\u0631\u064A\u0644 \u{1F517}");
          } catch (e) {
            H.toast("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u0646\u0633\u062E");
          }
          H.closeModal();
        });
        on("rl-m-edit", () => editCaption(r));
        on("rl-m-delete", () => confirmDelete(id));
        on("rl-m-hide", async () => {
          const { error } = await H.sb.from("reel_hidden").upsert({ user_id: H.me.id, reel_id: id });
          H.closeModal();
          if (error) return H.toast("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u0625\u062E\u0641\u0627\u0621");
          hidden.add(id);
          removeReelFromFeed(id);
          H.toast("\u0644\u0646 \u064A\u0638\u0647\u0631 \u0647\u0630\u0627 \u0627\u0644\u0631\u064A\u0644 \u0641\u064A \u062E\u0644\u0627\u0635\u062A\u0643 \u{1F648}");
        });
        on("rl-m-report", () => reportReel(r));
        on("rl-m-block", async () => {
          const { error } = await H.sb.from("blocks").upsert({ blocker_id: H.me.id, blocked_id: r.user_id });
          H.closeModal();
          if (error) return H.toast("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062D\u0638\u0631");
          blockedAuthors.add(r.user_id);
          reels.filter((x) => x.user_id === r.user_id).map((x) => x.id).forEach(removeReelFromFeed);
          H.toast("\u062D\u064F\u0638\u0631 \u0635\u0627\u062D\u0628 \u0627\u0644\u0631\u064A\u0644 \u{1F6AB}");
        });
      }
      function reportReel(r) {
        H.openModal(`
        <h3 class="rl-modal-title">\u{1F6A9} \u0625\u0628\u0644\u0627\u063A \u0639\u0646 \u0627\u0644\u0631\u064A\u0644</h3>
        <label class="rl-label">\u0633\u0628\u0628 \u0627\u0644\u0625\u0628\u0644\u0627\u063A
          <textarea id="rl-report-reason" rows="3" maxlength="300"
            placeholder="\u0627\u0643\u062A\u0628 \u0627\u0644\u0633\u0628\u0628 \u0628\u0627\u062E\u062A\u0635\u0627\u0631\u2026"></textarea>
        </label>
        <div class="rl-modal-actions">
          <button type="button" class="rl-btn rl-btn-danger" id="rl-report-send">\u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0625\u0628\u0644\u0627\u063A</button>
          <button type="button" class="rl-btn" id="rl-modal-close">\u0625\u0644\u063A\u0627\u0621</button>
        </div>`);
        document.getElementById("rl-modal-close").onclick = () => H.closeModal();
        document.getElementById("rl-report-send").onclick = async (e) => {
          e.target.disabled = true;
          const reason = document.getElementById("rl-report-reason").value.trim();
          const { error } = await H.sb.from("reports").insert({
            reporter_id: H.me.id,
            reported_id: r.user_id,
            reel_id: r.id,
            reason
          });
          if (error) {
            e.target.disabled = false;
            H.toast("\u062A\u0639\u0630\u0651\u0631 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0625\u0628\u0644\u0627\u063A");
            return;
          }
          H.closeModal();
          H.toast("\u0648\u0635\u0644 \u0625\u0628\u0644\u0627\u063A\u0643\u060C \u0634\u0643\u0631\u0627\u064B \u{1F6A9}");
        };
      }
      function editCaption(r) {
        H.openModal(`
        <h3 class="rl-modal-title">\u270F\uFE0F \u062A\u0639\u062F\u064A\u0644 \u0648\u0635\u0641 \u0627\u0644\u0631\u064A\u0644</h3>
        <label class="rl-label">\u0627\u0644\u0648\u0635\u0641 (\u064A\u062F\u0639\u0645 #\u0647\u0627\u0634\u062A\u0627\u063A \u0648 @\u0645\u0646\u0634\u0646)
          <textarea id="rl-edit-caption" rows="3" maxlength="300">${esc(r.caption || "")}</textarea>
        </label>
        <div class="rl-modal-actions">
          <button type="button" class="rl-btn rl-btn-primary" id="rl-edit-save">\u062D\u0641\u0638</button>
          <button type="button" class="rl-btn" id="rl-modal-close">\u0625\u0644\u063A\u0627\u0621</button>
        </div>`);
        document.getElementById("rl-modal-close").onclick = () => H.closeModal();
        document.getElementById("rl-edit-save").onclick = async (e) => {
          const caption = document.getElementById("rl-edit-caption").value.trim();
          e.target.disabled = true;
          const { error } = await H.sb.from("reels").update({ caption, hashtags: extractTags(caption).join(" ") }).eq("id", r.id).eq("user_id", H.me.id);
          if (error) {
            e.target.disabled = false;
            H.toast("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062D\u0641\u0638");
            return;
          }
          r.caption = caption;
          H.closeModal();
          const el = itemEl(r.id);
          if (el) {
            const info = el.querySelector(".rl-info");
            let cap = info.querySelector(".rl-caption");
            if (!cap && caption) {
              cap = document.createElement("p");
              cap.className = "rl-caption";
              info.querySelector(".rl-author").after(cap);
            }
            if (cap) cap.innerHTML = richCaption(caption);
          }
          H.toast("\u062D\u064F\u0641\u0638 \u0627\u0644\u0648\u0635\u0641 \u2713");
        };
      }
      function confirmDelete(id) {
        H.openModal(`
        <h3 class="rl-modal-title">\u062D\u0630\u0641 \u0627\u0644\u0631\u064A\u0644\u061F</h3>
        <p class="rl-muted">\u0633\u064A\u064F\u062D\u0630\u0641 \u0627\u0644\u0631\u064A\u0644 \u0648\u0625\u0639\u062C\u0627\u0628\u0627\u062A\u0647 \u0648\u062A\u0639\u0644\u064A\u0642\u0627\u062A\u0647 \u0646\u0647\u0627\u0626\u064A\u0627\u064B\u060C \u0648\u0644\u0627 \u064A\u0645\u0643\u0646 \u0627\u0644\u062A\u0631\u0627\u062C\u0639.</p>
        <div class="rl-modal-actions">
          <button type="button" class="rl-btn rl-btn-danger" id="rl-del-yes">\u0646\u0639\u0645\u060C \u0627\u062D\u0630\u0641</button>
          <button type="button" class="rl-btn" id="rl-modal-close">\u0625\u0644\u063A\u0627\u0621</button>
        </div>`);
        document.getElementById("rl-modal-close").onclick = () => H.closeModal();
        document.getElementById("rl-del-yes").onclick = async (e) => {
          e.target.disabled = true;
          const r = reelById(id);
          const { error } = await H.sb.from("reels").delete().eq("id", id).eq("user_id", H.me.id);
          if (error) {
            e.target.disabled = false;
            H.toast("\u062A\u0639\u0630\u0651\u0631 \u062D\u0630\u0641 \u0627\u0644\u0631\u064A\u0644");
            return;
          }
          try {
            const marker = "/reels/";
            for (const url of [r == null ? void 0 : r.media_url, r == null ? void 0 : r.cover_url]) {
              const idx = String(url || "").lastIndexOf(marker);
              if (idx >= 0) {
                const path = decodeURIComponent(url.slice(idx + marker.length));
                if (path.startsWith(H.me.id + "/"))
                  await H.sb.storage.from("reels").remove([path]);
              }
            }
          } catch (e2) {
          }
          H.closeModal();
          removeReelFromFeed(id);
          H.toast("\u062D\u064F\u0630\u0641 \u0627\u0644\u0631\u064A\u0644 \u{1F5D1}");
        };
      }
      async function openComments(id) {
        H.openModal(`
        <h3 class="rl-modal-title">\u{1F4AC} \u0627\u0644\u062A\u0639\u0644\u064A\u0642\u0627\u062A</h3>
        <div class="rl-comments" id="rl-comments"><p class="rl-muted">\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0645\u064A\u0644\u2026</p></div>
        <div class="rl-replying hidden" id="rl-replying"></div>
        <form class="rl-comment-form" id="rl-comment-form">
          <input type="text" id="rl-comment-input" maxlength="500"
            placeholder="\u0627\u0643\u062A\u0628 \u062A\u0639\u0644\u064A\u0642\u0627\u064B\u2026" autocomplete="off">
          <button type="submit" class="rl-btn rl-btn-primary" id="rl-comment-send">\u0625\u0631\u0633\u0627\u0644</button>
        </form>
        <div class="rl-modal-actions">
          <button type="button" class="rl-btn" id="rl-modal-close">\u0625\u063A\u0644\u0627\u0642</button>
        </div>`);
        document.getElementById("rl-modal-close").onclick = () => H.closeModal();
        const listEl = document.getElementById("rl-comments");
        let replyTo = null;
        const { data, error } = await H.sb.from("reel_comments").select("*").eq("reel_id", id).order("created_at", { ascending: true }).limit(300);
        if (!document.body.contains(listEl)) return;
        if (error) {
          listEl.innerHTML = `<p class="rl-muted">\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u062A\u0639\u0644\u064A\u0642\u0627\u062A</p>`;
          return;
        }
        let comments = data || [];
        commentCounts.set(id, comments.length);
        refreshItem(id);
        const likeMap = /* @__PURE__ */ new Map();
        if (comments.length) {
          const { data: cl } = await H.sb.from("reel_comment_likes").select("comment_id,user_id").in("comment_id", comments.map((c) => c.id));
          (cl || []).forEach((r) => {
            const cur = likeMap.get(r.comment_id) || { count: 0, mine: false };
            cur.count++;
            if (r.user_id === H.me.id) cur.mine = true;
            likeMap.set(r.comment_id, cur);
          });
        }
        await H.getProfiles(comments.map((c) => c.user_id));
        if (!document.body.contains(listEl)) return;
        const commentHtml = (c, isReply) => {
          const p = H.profilesCache.get(c.user_id) || {};
          const mine = c.user_id === H.me.id;
          const lk = likeMap.get(c.id) || { count: 0, mine: false };
          return `<div class="rl-comment ${isReply ? "rl-reply" : ""}" data-cid="${esc(c.id)}">
          ${H.avatarHtml(p, "rl-av-sm")}
          <div class="rl-comment-main">
            <b>${esc(p.display_name || p.username || "\u0645\u0633\u062A\u062E\u062F\u0645 \u0647\u062F\u0631\u0647")}</b>
            ${p.username ? `<small dir="ltr">@${esc(p.username)}</small>` : ""}
            <p>${richCaption(c.body)}</p>
            <div class="rl-comment-meta">
              <small class="rl-muted">${esc(H.fmtDay(c.created_at))}</small>
              <button type="button" class="rl-comment-act ${lk.mine ? "rl-on" : ""}"
                data-rl-clike="${esc(c.id)}">\u2764\uFE0F ${lk.count || ""}</button>
              ${isReply ? "" : `<button type="button" class="rl-comment-act"
                data-rl-creply="${esc(c.id)}">\u0631\u062F</button>`}
              ${mine ? `<button type="button" class="rl-comment-act"
                data-rl-del="${esc(c.id)}">\u062D\u0630\u0641</button>` : ""}
            </div>
          </div>
        </div>`;
        };
        const renderList = () => {
          if (!comments.length) {
            listEl.innerHTML = `<p class="rl-muted">\u0644\u0627 \u062A\u0639\u0644\u064A\u0642\u0627\u062A \u0628\u0639\u062F \u2014 \u0643\u0646 \u0623\u0648\u0644 \u0645\u0646 \u064A\u0639\u0644\u0651\u0642 \u{1F4AC}</p>`;
            return;
          }
          const tops = comments.filter((c) => !c.parent_id);
          const repliesOf = (pid) => comments.filter((c) => c.parent_id === pid);
          listEl.innerHTML = tops.map(
            (c) => commentHtml(c, false) + repliesOf(c.id).map((r) => commentHtml(r, true)).join("")
          ).join("");
        };
        renderList();
        listEl.scrollTop = listEl.scrollHeight;
        const setReplyTo = (target) => {
          replyTo = target;
          const bar = document.getElementById("rl-replying");
          if (!target) {
            bar.classList.add("hidden");
            bar.innerHTML = "";
            return;
          }
          bar.classList.remove("hidden");
          bar.innerHTML = `\u062A\u0631\u062F \u0639\u0644\u0649 <b>${esc(target.name)}</b>
          <button type="button" id="rl-reply-cancel">\u2715</button>`;
          document.getElementById("rl-reply-cancel").onclick = () => setReplyTo(null);
          document.getElementById("rl-comment-input").focus();
        };
        listEl.addEventListener("click", async (e) => {
          const tagBtn = e.target.closest("[data-rl-tag]");
          if (tagBtn) {
            H.closeModal();
            return openTag(tagBtn.dataset.rlTag);
          }
          const menBtn = e.target.closest("[data-rl-mention]");
          if (menBtn) return openMention(menBtn.dataset.rlMention);
          const likeBtn = e.target.closest("[data-rl-clike]");
          if (likeBtn) {
            const cid = likeBtn.dataset.rlClike;
            const cur = likeMap.get(cid) || { count: 0, mine: false };
            const was = cur.mine;
            cur.mine = !was;
            cur.count = Math.max(0, cur.count + (was ? -1 : 1));
            likeMap.set(cid, cur);
            renderList();
            const { error: likeErr } = was ? await H.sb.from("reel_comment_likes").delete().eq("comment_id", cid).eq("user_id", H.me.id) : await H.sb.from("reel_comment_likes").insert({ comment_id: cid, user_id: H.me.id });
            if (likeErr) {
              cur.mine = was;
              cur.count = Math.max(0, cur.count + (was ? 1 : -1));
              renderList();
            }
            return;
          }
          const replyBtn = e.target.closest("[data-rl-creply]");
          if (replyBtn) {
            const c = comments.find((x) => x.id === replyBtn.dataset.rlCreply);
            const p = H.profilesCache.get(c == null ? void 0 : c.user_id) || {};
            setReplyTo({ id: c.id, name: p.display_name || p.username || "\u0645\u0633\u062A\u062E\u062F\u0645" });
            return;
          }
          const delBtn = e.target.closest("[data-rl-del]");
          if (delBtn) {
            const cid = delBtn.dataset.rlDel;
            delBtn.disabled = true;
            const { error: delErr } = await H.sb.from("reel_comments").delete().eq("id", cid).eq("user_id", H.me.id);
            if (delErr) {
              delBtn.disabled = false;
              H.toast("\u062A\u0639\u0630\u0651\u0631 \u062D\u0630\u0641 \u0627\u0644\u062A\u0639\u0644\u064A\u0642");
              return;
            }
            comments = comments.filter((c) => c.id !== cid && c.parent_id !== cid);
            commentCounts.set(id, comments.length);
            refreshItem(id);
            renderList();
          }
        });
        document.getElementById("rl-comment-form").addEventListener("submit", async (e) => {
          e.preventDefault();
          const input = document.getElementById("rl-comment-input");
          const sendBtn = document.getElementById("rl-comment-send");
          const body = input.value.trim();
          if (!body) return;
          sendBtn.disabled = true;
          const { data: row, error: insErr } = await H.sb.from("reel_comments").insert({
            reel_id: id,
            user_id: H.me.id,
            body,
            parent_id: (replyTo == null ? void 0 : replyTo.id) || null
          }).select().single();
          sendBtn.disabled = false;
          if (insErr) {
            H.toast("\u062A\u0639\u0630\u0651\u0631 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u062A\u0639\u0644\u064A\u0642");
            return;
          }
          input.value = "";
          setReplyTo(null);
          comments.push(row);
          commentCounts.set(id, comments.length);
          refreshItem(id);
          renderList();
          listEl.scrollTop = listEl.scrollHeight;
        });
      }
      function openTag(tag) {
        tagFilter = String(tag || "").toLowerCase();
        tab = "all";
        pane.querySelectorAll("[data-rl-tab]").forEach((b) => b.classList.toggle("rl-on", b.dataset.rlTab === "all"));
        renderFilterBar();
        pauseAll();
        loadFeed();
      }
      async function openMention(username) {
        const { data } = await H.sb.from("profiles").select("*").eq("username", String(username).toLowerCase()).maybeSingle();
        if (!data) return H.toast("\u0644\u0645 \u064A\u0648\u062C\u062F \u0645\u0633\u062A\u062E\u062F\u0645 \u0628\u0647\u0630\u0627 \u0627\u0644\u0627\u0633\u0645");
        H.profilesCache.set(data.id, data);
        openProfile(data.id);
      }
      async function openProfile(userId) {
        await H.getProfiles([userId]);
        const p = H.profilesCache.get(userId) || {};
        const mine = userId === H.me.id;
        H.openModal(`
        <div class="rl-profile-head">
          ${H.avatarHtml(p, "rl-profile-av")}
          <h3 class="rl-modal-title">${esc(p.display_name || p.username || "\u0645\u0633\u062A\u062E\u062F\u0645 \u0647\u062F\u0631\u0647")}</h3>
          ${p.username ? `<small dir="ltr">@${esc(p.username)}</small>` : ""}
          <div class="rl-profile-stats" id="rl-profile-stats">
            <span>\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0645\u064A\u0644\u2026</span>
          </div>
          <div class="rl-modal-actions rl-profile-actions">
            ${mine ? "" : `
            <button type="button" class="rl-btn rl-btn-primary" id="rl-p-follow">
              ${following.has(userId) ? "\u0623\u062A\u0627\u0628\u0639 \u2713" : followPending.has(userId) ? "\u0637\u0644\u0628 \u0645\u064F\u0631\u0633\u0644" : "\u0645\u062A\u0627\u0628\u0639\u0629"}</button>
            <button type="button" class="rl-btn" id="rl-p-dm">\u2709\uFE0F \u0645\u0631\u0627\u0633\u0644\u0629</button>`}
            <button type="button" class="rl-btn" id="rl-modal-close">\u0625\u063A\u0644\u0627\u0642</button>
          </div>
        </div>
        <div class="rl-grid" id="rl-profile-grid"><p class="rl-muted">\u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0631\u064A\u0644\u0627\u062A\u2026</p></div>`);
        document.getElementById("rl-modal-close").onclick = () => H.closeModal();
        const folBtn = document.getElementById("rl-p-follow");
        if (folBtn) folBtn.onclick = async () => {
          await toggleFollow(userId);
          folBtn.textContent = following.has(userId) ? "\u0623\u062A\u0627\u0628\u0639 \u2713" : followPending.has(userId) ? "\u0637\u0644\u0628 \u0645\u064F\u0631\u0633\u0644" : "\u0645\u062A\u0627\u0628\u0639\u0629";
        };
        const dmBtn = document.getElementById("rl-p-dm");
        if (dmBtn) dmBtn.onclick = () => {
          H.closeModal();
          H.startDm(userId);
        };
        const sb = H.sb;
        const [followers, followingCount, userReels] = await Promise.all([
          sb.from("follows").select("follower_id", { count: "exact", head: true }).eq("followee_id", userId).eq("status", "accepted"),
          sb.from("follows").select("followee_id", { count: "exact", head: true }).eq("follower_id", userId).eq("status", "accepted"),
          sb.from("reels").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(60)
        ]);
        const statsEl = document.getElementById("rl-profile-stats");
        const gridEl = document.getElementById("rl-profile-grid");
        if (!statsEl || !gridEl) return;
        const rows = userReels.data || [];
        statsEl.innerHTML = `
        <span><b>${fmtCount(rows.length)}</b> \u0631\u064A\u0644</span>
        <span><b>${fmtCount(followers.count || 0)}</b> \u0645\u062A\u0627\u0628\u0650\u0639</span>
        <span><b>${fmtCount(followingCount.count || 0)}</b> \u064A\u062A\u0627\u0628\u0639</span>`;
        if (!rows.length) {
          gridEl.innerHTML = `<p class="rl-muted">\u0644\u0627 \u0631\u064A\u0644\u0627\u062A \u0628\u0639\u062F</p>`;
          return;
        }
        gridEl.innerHTML = rows.map((r) => `
        <button type="button" class="rl-grid-item" data-rl-grid="${esc(r.id)}">
          ${r.cover_url ? `<img src="${esc(r.cover_url)}" alt="" loading="lazy">` : `<video src="${esc(r.media_url)}" muted playsinline preload="metadata"></video>`}
          <span class="rl-grid-views">\u{1F441} ${fmtCount(r.view_count || 0)}</span>
        </button>`).join("");
        gridEl.querySelectorAll("[data-rl-grid]").forEach((b) => b.onclick = async () => {
          const r = rows.find((x) => x.id === b.dataset.rlGrid);
          if (!r) return;
          H.closeModal();
          tagFilter = null;
          renderFilterBar();
          reels = [r, ...rows.filter((x) => x.id !== r.id)];
          await loadCounts(reels.map((x) => x.id));
          renderFeed();
        });
      }
      function pickSource() {
        if (uploading) return H.toast("\u062C\u0627\u0631\u064D \u0631\u0641\u0639 \u0631\u064A\u0644 \u062D\u0627\u0644\u064A\u0627\u064B\u2026 \u0627\u0646\u062A\u0638\u0631 \u0642\u0644\u064A\u0644\u0627\u064B");
        H.openModal(`
        <h3 class="rl-modal-title">\u{1F3AC} \u0631\u064A\u0644 \u062C\u062F\u064A\u062F</h3>
        <div class="rl-modal-actions rl-modal-col">
          <button type="button" class="rl-btn rl-btn-primary" id="rl-src-camera">\u{1F3A5} \u062A\u0633\u062C\u064A\u0644 \u0628\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627</button>
          <button type="button" class="rl-btn" id="rl-src-file">\u{1F4C1} \u0631\u0641\u0639 \u0641\u064A\u062F\u064A\u0648 \u0645\u0646 \u0627\u0644\u062C\u0647\u0627\u0632</button>
          <button type="button" class="rl-btn" id="rl-modal-close">\u0625\u0644\u063A\u0627\u0621</button>
        </div>`);
        document.getElementById("rl-modal-close").onclick = () => H.closeModal();
        document.getElementById("rl-src-file").onclick = () => {
          H.closeModal();
          fileInput.value = "";
          fileInput.click();
        };
        document.getElementById("rl-src-camera").onclick = openCamera;
      }
      let camStream = null;
      function stopCamera() {
        if (camStream) {
          camStream.getTracks().forEach((t) => t.stop());
          camStream = null;
        }
      }
      async function openCamera() {
        var _a;
        if (!((_a = navigator.mediaDevices) == null ? void 0 : _a.getUserMedia) || typeof MediaRecorder === "undefined") {
          H.toast("\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D\u0629 \u0647\u0646\u0627 \u2014 \u0627\u0631\u0641\u0639 \u0641\u064A\u062F\u064A\u0648 \u0645\u0646 \u0627\u0644\u062C\u0647\u0627\u0632");
          return;
        }
        let facing = "user";
        let recorder = null;
        let chunks = [];
        let timer = null;
        let seconds = 0;
        H.openModal(`
        <h3 class="rl-modal-title">\u{1F3A5} \u062A\u0633\u062C\u064A\u0644 \u0631\u064A\u0644</h3>
        <div class="rl-cam-wrap">
          <video id="rl-cam" autoplay playsinline muted></video>
          <span class="rl-cam-timer" id="rl-cam-timer">0:00</span>
        </div>
        <p class="rl-muted" id="rl-cam-hint">\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u0642\u0635\u0649 \u0666\u0660 \u062B\u0627\u0646\u064A\u0629</p>
        <div class="rl-modal-actions">
          <button type="button" class="rl-btn rl-btn-danger" id="rl-cam-record">\u25CF \u0628\u062F\u0621 \u0627\u0644\u062A\u0633\u062C\u064A\u0644</button>
          <button type="button" class="rl-btn" id="rl-cam-flip">\u{1F504} \u0642\u0644\u0628 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627</button>
          <button type="button" class="rl-btn" id="rl-modal-close">\u0625\u0644\u063A\u0627\u0621</button>
        </div>`);
        const videoEl = document.getElementById("rl-cam");
        const timerEl = document.getElementById("rl-cam-timer");
        const recordBtn = document.getElementById("rl-cam-record");
        const cleanup = () => {
          clearInterval(timer);
          if (recorder && recorder.state !== "inactive") {
            recorder.onstop = null;
            try {
              recorder.stop();
            } catch (e) {
            }
          }
          stopCamera();
        };
        document.getElementById("rl-modal-close").onclick = () => {
          cleanup();
          H.closeModal();
        };
        async function startStream() {
          stopCamera();
          camStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: facing, width: { ideal: 720 }, height: { ideal: 1280 } },
            audio: true
          });
          videoEl.srcObject = camStream;
          videoEl.style.transform = facing === "user" ? "scaleX(-1)" : "";
        }
        try {
          await startStream();
        } catch (e) {
          cleanup();
          H.closeModal();
          H.toast(e.name === "NotAllowedError" || e.name === "SecurityError" ? "\u0644\u0645 \u064A\u064F\u0633\u0645\u062D \u0628\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0648\u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646 \u2014 \u0641\u0639\u0651\u0644 \u0627\u0644\u0625\u0630\u0646 \u0645\u0646 \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0647\u0627\u062A\u0641 \u2190 \u0627\u0644\u062A\u0637\u0628\u064A\u0642\u0627\u062A \u2190 \u0647\u062F\u0631\u0647 \u2190 \u0627\u0644\u0623\u0630\u0648\u0646\u0627\u062A\u060C \u0623\u0648 \u0627\u0631\u0641\u0639 \u0641\u064A\u062F\u064A\u0648" : `\u062A\u0639\u0630\u0651\u0631 \u0641\u062A\u062D \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 (${e.name || "\u062E\u0637\u0623"}) \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0625\u0630\u0646 \u0623\u0648 \u0627\u0631\u0641\u0639 \u0641\u064A\u062F\u064A\u0648`);
          return;
        }
        document.getElementById("rl-cam-flip").onclick = async () => {
          if (recorder && recorder.state === "recording")
            return H.toast("\u0623\u0648\u0642\u0641 \u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u0623\u0648\u0644\u0627\u064B");
          facing = facing === "user" ? "environment" : "user";
          try {
            await startStream();
          } catch (e) {
            H.toast("\u062A\u0639\u0630\u0651\u0631 \u0642\u0644\u0628 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627");
          }
        };
        recordBtn.onclick = () => {
          if (recorder && recorder.state === "recording") {
            recorder.stop();
            return;
          }
          chunks = [];
          const mime = ["video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m)) || "";
          recorder = new MediaRecorder(
            camStream,
            mime ? { mimeType: mime, videoBitsPerSecond: 25e5 } : void 0
          );
          recorder.ondataavailable = (e) => {
            if (e.data.size) chunks.push(e.data);
          };
          recorder.onstop = () => {
            clearInterval(timer);
            const type = recorder.mimeType || "video/webm";
            const ext = type.includes("mp4") ? "mp4" : "webm";
            const blob = new Blob(chunks, { type });
            stopCamera();
            if (!blob.size) {
              H.closeModal();
              H.toast("\u0644\u0645 \u064A\u064F\u0633\u062C\u064E\u0651\u0644 \u0634\u064A\u0621");
              return;
            }
            const file = new File(
              [blob],
              `hadrah-reel-${Date.now()}.${ext}`,
              { type }
            );
            openUploadModal(file);
          };
          recorder.start(250);
          seconds = 0;
          recordBtn.textContent = "\u25A0 \u0625\u064A\u0642\u0627\u0641 \u0627\u0644\u062A\u0633\u062C\u064A\u0644";
          timer = setInterval(() => {
            seconds++;
            timerEl.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
            if (seconds >= 60 && recorder.state === "recording") recorder.stop();
          }, 1e3);
        };
      }
      fileInput.addEventListener("change", () => {
        var _a;
        const file = (_a = fileInput.files) == null ? void 0 : _a[0];
        if (!file) return;
        if (file.type && !file.type.startsWith("video/"))
          return H.toast("\u0627\u062E\u062A\u0631 \u0645\u0644\u0641 \u0641\u064A\u062F\u064A\u0648 \u{1F3AC}");
        if (file.size > 200 * MB)
          return H.toast(`\u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0643\u0628\u064A\u0631 \u062C\u062F\u0627\u064B (${H.fmtSize(file.size)}) \u2014 \u0627\u0644\u062D\u062F \u0627\u0644\u0623\u0642\u0635\u0649 200MB`);
        openUploadModal(file);
      });
      function openUploadModal(file) {
        const big = file.size > 50 * MB;
        const objUrl = URL.createObjectURL(file);
        let chosenSound = null;
        H.openModal(`
        <h3 class="rl-modal-title">\u{1F3AC} \u0646\u0634\u0631 \u0631\u064A\u0644 \u062C\u062F\u064A\u062F</h3>
        <div class="rl-preview-wrap">
          <video id="rl-preview" src="${objUrl}" controls playsinline
            preload="metadata"></video>
        </div>
        <label class="rl-label">\u{1F5BC} \u063A\u0644\u0627\u0641 \u0627\u0644\u0631\u064A\u0644 \u2014 \u062D\u0631\u0651\u0643 \u0644\u062A\u062E\u062A\u0627\u0631 \u0625\u0637\u0627\u0631\u0627\u064B
          <input type="range" id="rl-cover-at" min="0" max="100" value="5">
        </label>
        <p class="rl-muted">${esc(file.name)} \xB7 ${esc(H.fmtSize(file.size))}</p>
        ${big ? `<p class="rl-warn">\u26A0\uFE0F \u0627\u0644\u0645\u0644\u0641 \u0623\u0643\u0628\u0631 \u0645\u0646 50MB \u2014 \u0627\u0644\u062A\u062E\u0632\u064A\u0646 \u0627\u0644\u0645\u062C\u0627\u0646\u064A \u0642\u062F \u064A\u0631\u0641\u0636\u0647 \u0623\u0648 \u064A\u0628\u0637\u0626 \u0631\u0641\u0639\u0647 \u0643\u062B\u064A\u0631\u0627\u064B. \u0642\u0635\u0651\u0631 \u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0623\u0648 \u0642\u0644\u0651\u0644 \u062C\u0648\u062F\u062A\u0647 \u0625\u0646 \u0641\u0634\u0644.</p>` : ""}
        ${lowData() ? `<p class="rl-warn">\u{1F4F6} \u0648\u0636\u0639 \u062A\u0648\u0641\u064A\u0631 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0645\u0641\u0639\u0651\u0644 \u2014 \u0627\u0644\u0631\u0641\u0639 \u0633\u064A\u0633\u062A\u0647\u0644\u0643 \u0645\u0646 \u0628\u0627\u0642\u062A\u0643 \u062D\u0633\u0628 \u062D\u062C\u0645 \u0627\u0644\u0641\u064A\u062F\u064A\u0648.</p>` : ""}
        <label class="rl-label">\u0648\u0635\u0641 \u0627\u0644\u0631\u064A\u0644 (\u064A\u062F\u0639\u0645 #\u0647\u0627\u0634\u062A\u0627\u063A \u0648 @\u0645\u0646\u0634\u0646)
          <textarea id="rl-caption" rows="3" maxlength="300"
            placeholder="\u0627\u0643\u062A\u0628 \u0648\u0635\u0641\u0627\u064B \u0642\u0635\u064A\u0631\u0627\u064B\u2026 #\u0647\u062F\u0631\u0647"></textarea>
        </label>
        <div class="rl-label">\u{1F3B5} \u0635\u0648\u062A \u062A\u062C\u0631\u064A\u0628\u064A (\u0627\u062E\u062A\u064A\u0627\u0631\u064A)
          <div class="rl-sound-list" id="rl-sound-list">
            ${SOUNDS.map((s) => `<div class="rl-sound-row">
              <button type="button" class="rl-sound-play" data-rl-sound-play="${esc(s.title)}">\u25B6</button>
              <span>${esc(s.title)}</span>
              <button type="button" class="rl-btn rl-btn-sm" data-rl-sound-pick="${esc(s.title)}">\u0627\u062E\u062A\u064A\u0627\u0631</button>
            </div>`).join("")}
          </div>
        </div>
        <div class="rl-upload-progress hidden" id="rl-upload-progress">
          <div class="rl-upload-bar"><span id="rl-upload-bar-fill"></span></div>
          <small id="rl-upload-pct">0%</small>
        </div>
        <div class="rl-modal-actions">
          <button type="button" class="rl-btn rl-btn-primary" id="rl-publish">\u0646\u0634\u0631 \u0627\u0644\u0631\u064A\u0644</button>
          <button type="button" class="rl-btn" id="rl-modal-close">\u0625\u0644\u063A\u0627\u0621</button>
        </div>`);
        const preview = document.getElementById("rl-preview");
        const coverRange = document.getElementById("rl-cover-at");
        coverRange.addEventListener("input", () => {
          if (preview.duration > 0) {
            preview.pause();
            preview.currentTime = preview.duration * coverRange.value / 100;
          }
        });
        document.getElementById("rl-modal-close").onclick = () => {
          URL.revokeObjectURL(objUrl);
          H.closeModal();
        };
        document.querySelectorAll("[data-rl-sound-play]").forEach((b) => b.onclick = () => playSound(b.dataset.rlSoundPlay));
        document.querySelectorAll("[data-rl-sound-pick]").forEach((b) => b.onclick = () => {
          chosenSound = chosenSound === b.dataset.rlSoundPick ? null : b.dataset.rlSoundPick;
          document.querySelectorAll("[data-rl-sound-pick]").forEach((x) => x.textContent = x.dataset.rlSoundPick === chosenSound ? "\u2713 \u0645\u062E\u062A\u0627\u0631" : "\u0627\u062E\u062A\u064A\u0627\u0631");
        });
        document.getElementById("rl-publish").onclick = async (e) => {
          const caption = document.getElementById("rl-caption").value.trim();
          e.target.disabled = true;
          e.target.textContent = "\u062C\u0627\u0631\u064D \u0627\u0644\u0631\u0641\u0639\u2026";
          const coverAt = preview.duration > 0 ? preview.duration * coverRange.value / 100 : 0.5;
          const ok = await uploadReel(file, caption, chosenSound, coverAt);
          URL.revokeObjectURL(objUrl);
          if (ok) H.closeModal();
          else {
            e.target.disabled = false;
            e.target.textContent = "\u0646\u0634\u0631 \u0627\u0644\u0631\u064A\u0644";
          }
        };
      }
      function captureCover(file, atSec) {
        return new Promise((resolve) => {
          const url = URL.createObjectURL(file);
          const v = document.createElement("video");
          v.muted = true;
          v.playsInline = true;
          v.preload = "auto";
          v.src = url;
          const done = (blob) => {
            URL.revokeObjectURL(url);
            resolve(blob);
          };
          const timer = setTimeout(() => done(null), 8e3);
          v.addEventListener("loadedmetadata", () => {
            v.currentTime = Math.min(atSec || 0.5, Math.max(0, v.duration - 0.1));
          });
          v.addEventListener("seeked", () => {
            try {
              const canvas = document.createElement("canvas");
              const scale = Math.min(1, 480 / (v.videoWidth || 480));
              canvas.width = Math.round((v.videoWidth || 480) * scale);
              canvas.height = Math.round((v.videoHeight || 854) * scale);
              canvas.getContext("2d").drawImage(v, 0, 0, canvas.width, canvas.height);
              clearTimeout(timer);
              canvas.toBlob((b) => done(b), "image/jpeg", 0.78);
            } catch (e) {
              clearTimeout(timer);
              done(null);
            }
          });
          v.addEventListener("error", () => {
            clearTimeout(timer);
            done(null);
          });
        });
      }
      async function uploadWithProgress(path, file, onPct) {
        const sb = H.sb;
        const base = sb.supabaseUrl;
        const anon = sb.supabaseKey;
        const { data: { session } } = await sb.auth.getSession();
        if (!base || !anon || !(session == null ? void 0 : session.access_token)) throw new Error("no-session");
        await new Promise((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open("POST", `${base}/storage/v1/object/reels/${path}`);
          xhr.setRequestHeader("apikey", anon);
          xhr.setRequestHeader("Authorization", `Bearer ${session.access_token}`);
          xhr.setRequestHeader("Content-Type", file.type || "video/mp4");
          xhr.setRequestHeader("x-upsert", "false");
          xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) onPct(Math.round(e.loaded / e.total * 100));
          };
          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) resolve();
            else reject(new Error("upload-" + xhr.status));
          };
          xhr.onerror = () => reject(new Error("upload-network"));
          xhr.send(file);
        });
      }
      async function uploadReel(file, caption, soundTitle, coverAt) {
        uploading = true;
        const sb = H.sb, me = H.me;
        const extRaw = (file.name.split(".").pop() || "mp4").toLowerCase();
        const ext = /^[a-z0-9]{2,5}$/.test(extRaw) ? extRaw : "mp4";
        const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const path = `${me.id}/${stamp}.${ext}`;
        const progressWrap = document.getElementById("rl-upload-progress");
        const barFill = document.getElementById("rl-upload-bar-fill");
        const pctEl = document.getElementById("rl-upload-pct");
        const onPct = (pct) => {
          progressWrap == null ? void 0 : progressWrap.classList.remove("hidden");
          if (barFill) barFill.style.width = pct + "%";
          if (pctEl) pctEl.textContent = pct + "%";
        };
        try {
          try {
            await uploadWithProgress(path, file, onPct);
          } catch (e) {
            onPct(0);
            if (pctEl) pctEl.textContent = "\u062C\u0627\u0631\u064D \u0627\u0644\u0631\u0641\u0639\u2026";
            const up = await sb.storage.from("reels").upload(path, file, {
              contentType: file.type || "video/mp4",
              upsert: false
            });
            if (up.error) throw up.error;
          }
          onPct(100);
          const mediaUrl = sb.storage.from("reels").getPublicUrl(path).data.publicUrl;
          let coverUrl = null;
          try {
            const coverBlob = await captureCover(file, coverAt);
            if (coverBlob) {
              const coverPath = `${me.id}/cover-${stamp}.jpg`;
              const cup = await sb.storage.from("reels").upload(coverPath, coverBlob, { contentType: "image/jpeg" });
              if (!cup.error)
                coverUrl = sb.storage.from("reels").getPublicUrl(coverPath).data.publicUrl;
            }
          } catch (e) {
          }
          const { error } = await sb.from("reels").insert({
            user_id: me.id,
            media_url: mediaUrl,
            caption,
            hashtags: extractTags(caption).join(" "),
            sound_title: soundTitle || null,
            cover_url: coverUrl
          });
          if (error) {
            try {
              await sb.storage.from("reels").remove([path]);
            } catch (e) {
            }
            throw error;
          }
          H.toast("\u0646\u064F\u0634\u0631 \u0631\u064A\u0644\u0643 \u{1F389}");
          tagFilter = null;
          renderFilterBar();
          setTab("all", true);
          return true;
        } catch (e) {
          H.toast("\u062A\u0639\u0630\u0651\u0631 \u0646\u0634\u0631 \u0627\u0644\u0631\u064A\u0644 \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0648\u062D\u062C\u0645 \u0627\u0644\u0641\u064A\u062F\u064A\u0648");
          return false;
        } finally {
          uploading = false;
        }
      }
      function setTab(name, forceReload) {
        if (tab === name && !forceReload) return;
        tab = name;
        if (name !== "saved") collectionFilter = null;
        pane.querySelectorAll("[data-rl-tab]").forEach((b) => b.classList.toggle("rl-on", b.dataset.rlTab === name));
        renderFilterBar();
        pauseAll();
        loadFeed();
      }
      pane.querySelector(".rl-tabs").addEventListener("click", (e) => {
        const b = e.target.closest("[data-rl-tab]");
        if (b) setTab(b.dataset.rlTab);
      });
      pane.querySelector("#rl-upload").addEventListener("click", pickSource);
      feed.addEventListener("click", (e) => {
        if (e.target.closest("[data-rl-upload]")) return pickSource();
        const tagBtn = e.target.closest("[data-rl-tag]");
        if (tagBtn) return openTag(tagBtn.dataset.rlTag);
        const menBtn = e.target.closest("[data-rl-mention]");
        if (menBtn) return openMention(menBtn.dataset.rlMention);
        const btn = e.target.closest("[data-rl-act]");
        if (!btn) return;
        const item = btn.closest(".rl-item");
        if (!item) return;
        const id = item.dataset.id;
        const r = reelById(id);
        switch (btn.dataset.rlAct) {
          case "like":
            toggleLike(id);
            break;
          case "save":
            toggleSave(id);
            break;
          case "comments":
            openComments(id);
            break;
          case "share":
            if (r) shareReel(r);
            break;
          case "follow":
            toggleFollow(item.dataset.author);
            break;
          case "dm":
            H.startDm(item.dataset.author);
            break;
          case "profile":
            openProfile(item.dataset.author);
            break;
          case "sound":
            if (r == null ? void 0 : r.sound_title) playSound(r.sound_title);
            break;
          case "menu":
            openReelMenu(id);
            break;
          case "mute":
            muted = !muted;
            localStorage.setItem("hadrah-reels-muted", muted ? "1" : "0");
            refreshMuteIcons();
            if (!muted && currentId === id) playVideo(item);
            break;
        }
      });
      new MutationObserver(() => {
        if (paneVisible()) {
          if (!loaded && !loading) loadFeed();
          else if (currentId && !lowData() && !document.hidden)
            playVideo(itemEl(currentId));
        } else {
          pauseAll();
        }
      }).observe(pane, { attributes: true, attributeFilter: ["class"] });
      window.addEventListener("hadrah:online", () => {
        loaded = false;
        if (paneVisible()) loadFeed();
      });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) pauseAll();
        else if (paneVisible() && currentId && !lowData())
          playVideo(itemEl(currentId));
      });
      try {
        H.sb.channel("hadrah-reels").on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "reels" },
          async (payload) => {
            const r = payload.new;
            if (!r || reelById(r.id) || itemEl(r.id)) return;
            if (hidden.has(r.id) || blockedAuthors.has(r.user_id)) return;
            const relevant = tab === "all" || tab === "following" && (following.has(r.user_id) || r.user_id === H.me.id);
            if (!relevant || !loaded) return;
            await H.getProfiles([r.user_id]);
            if (reelById(r.id)) return;
            reels.unshift(r);
            likeCounts.set(r.id, 0);
            commentCounts.set(r.id, 0);
            const state = feed.querySelector(".rl-state");
            if (state) feed.innerHTML = "";
            feed.insertAdjacentHTML("afterbegin", itemHtml(r));
            const el = itemEl(r.id);
            if (el) {
              bindItem(el);
              observer.observe(el);
            }
          }
        ).on(
          "postgres_changes",
          { event: "DELETE", schema: "public", table: "reels" },
          (payload) => {
            var _a;
            if (((_a = payload.old) == null ? void 0 : _a.id) && reelById(payload.old.id))
              removeReelFromFeed(payload.old.id);
          }
        ).on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "reel_comments" },
          (payload) => {
            const c = payload.new;
            if (!c || c.user_id === H.me.id || !reelById(c.reel_id)) return;
            commentCounts.set(c.reel_id, (commentCounts.get(c.reel_id) || 0) + 1);
            refreshItem(c.reel_id);
          }
        ).on(
          "postgres_changes",
          { event: "*", schema: "public", table: "reel_likes" },
          (payload) => {
            var _a;
            const row = ((_a = payload.new) == null ? void 0 : _a.reel_id) ? payload.new : payload.old;
            if (!(row == null ? void 0 : row.reel_id) || row.user_id === H.me.id || !reelById(row.reel_id))
              return;
            const delta = payload.eventType === "INSERT" ? 1 : -1;
            likeCounts.set(
              row.reel_id,
              Math.max(0, (likeCounts.get(row.reel_id) || 0) + delta)
            );
            refreshItem(row.reel_id);
          }
        ).subscribe();
      } catch (e) {
      }
      if (paneVisible()) loadFeed();
    }
    function injectStyle() {
      if (document.getElementById("rl-style")) return;
      const s = document.createElement("style");
      s.id = "rl-style";
      s.textContent = `
#pane-reels{padding:0!important;overflow:hidden;background:#121417}
.rl-wrap{position:relative;height:100%;background:#121417;color:#F5EFE3}
.rl-hidden-file{display:none}
.rl-feed{height:100%;overflow-y:auto;scroll-snap-type:y mandatory;
  scrollbar-width:none;-webkit-overflow-scrolling:touch}
.rl-feed::-webkit-scrollbar{display:none}
.rl-item{position:relative;height:100%;scroll-snap-align:start;
  scroll-snap-stop:always;background:#000;overflow:hidden}
.rl-stage{position:absolute;inset:0;cursor:pointer}
.rl-video{width:100%;height:100%;object-fit:cover;display:block;background:#000}
.rl-shade{position:absolute;inset-inline:0;bottom:0;height:45%;pointer-events:none;
  background:linear-gradient(to top,rgba(0,0,0,.78),transparent)}
.rl-play{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
  pointer-events:none;transition:opacity .18s}
.rl-play span{width:74px;height:74px;border-radius:50%;display:flex;align-items:center;
  justify-content:center;font-size:1.9rem;color:#F5EFE3;padding-inline-start:5px;
  background:rgba(18,20,23,.55);border:2px solid rgba(245,239,227,.65);
  backdrop-filter:blur(3px)}
.rl-item.rl-playing .rl-play{opacity:0}
.rl-heart{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
  font-size:6rem;opacity:0;pointer-events:none;
  filter:drop-shadow(0 6px 22px rgba(0,0,0,.55))}
.rl-heart.rl-burst{animation:rl-burst .75s ease-out}
@keyframes rl-burst{0%{opacity:0;transform:scale(.3)}
  25%{opacity:1;transform:scale(1.25)}55%{transform:scale(.95)}
  100%{opacity:0;transform:scale(1.1) translateY(-34px)}}
.rl-video-err{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
  color:#F5EFE3;background:rgba(18,20,23,.75);font-weight:700;padding:20px;text-align:center}

/* \u0627\u0644\u0631\u0623\u0633 */
.rl-header{position:absolute;top:0;inset-inline:0;z-index:6;padding:10px 14px 16px;
  background:linear-gradient(to bottom,rgba(0,0,0,.62),transparent);pointer-events:none}
.rl-header>*{pointer-events:auto}
.rl-head-row{display:flex;align-items:center;justify-content:space-between}
.rl-title{margin:0;font-size:1.25rem;color:#F5EFE3;
  text-shadow:0 2px 10px rgba(0,0,0,.6)}
.rl-upload-btn{width:40px;height:40px;border-radius:50%;border:none;cursor:pointer;
  background:var(--accent);color:var(--on-accent);font-size:1.35rem;font-weight:900;line-height:1;
  box-shadow:0 4px 16px rgba(18,196,139,.45)}
.rl-upload-btn:active{transform:scale(.93)}
.rl-tabs{display:flex;gap:6px;margin-top:10px}
.rl-tab{border:1px solid rgba(245,239,227,.35);cursor:pointer;border-radius:999px;
  padding:5px 15px;font:inherit;font-weight:700;font-size:.88rem;
  background:rgba(18,20,23,.45);color:#F5EFE3;backdrop-filter:blur(4px)}
.rl-tab.rl-on{background:#E3B341;border-color:#E3B341;color:#2a1f04}

/* \u0645\u0639\u0644\u0648\u0645\u0627\u062A \u0635\u0627\u062D\u0628 \u0627\u0644\u0631\u064A\u0644 */
.rl-info{position:absolute;bottom:calc(16px + env(safe-area-inset-bottom,0px));
  inset-inline-start:14px;z-index:5;
  max-width:calc(100% - 96px);color:#F5EFE3}
.rl-author{display:flex;align-items:center;gap:9px}
.rl-author .avatar{width:42px;height:42px;font-size:1rem;flex:none;
  border:2px solid var(--accent)}
.rl-author-text{display:flex;flex-direction:column;line-height:1.25;min-width:0}
.rl-author-text b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  text-shadow:0 1px 6px rgba(0,0,0,.7)}
.rl-author-text small{color:rgba(245,239,227,.85)}
.rl-follow{border:none;cursor:pointer;border-radius:999px;padding:6px 14px;
  font:inherit;font-weight:800;font-size:.82rem;background:var(--accent);color:var(--on-accent);flex:none}
.rl-follow.rl-following{background:rgba(245,239,227,.18);color:#F5EFE3;
  border:1px solid rgba(245,239,227,.5)}
.rl-mine-badge{border-radius:999px;padding:4px 11px;font-size:.78rem;font-weight:800;
  background:rgba(227,179,65,.2);color:#E3B341;border:1px solid rgba(227,179,65,.6)}
.rl-caption{margin:9px 0 3px;line-height:1.55;word-break:break-word;
  text-shadow:0 1px 6px rgba(0,0,0,.75);display:-webkit-box;
  -webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.rl-time{color:rgba(245,239,227,.75);font-size:.78rem}

/* \u0634\u0631\u064A\u0637 \u0627\u0644\u0625\u062C\u0631\u0627\u0621\u0627\u062A \u0627\u0644\u062C\u0627\u0646\u0628\u064A */
.rl-rail{position:absolute;bottom:calc(14px + env(safe-area-inset-bottom,0px));
  inset-inline-end:10px;z-index:6;
  display:flex;flex-direction:column;align-items:center;gap:12px}
.rl-act{background:none;border:none;cursor:pointer;color:#F5EFE3;padding:0;
  display:flex;flex-direction:column;align-items:center;gap:2px;font:inherit}
.rl-act-ico{width:45px;height:45px;border-radius:50%;display:flex;align-items:center;
  justify-content:center;font-size:1.3rem;background:rgba(18,20,23,.5);
  border:1px solid rgba(245,239,227,.25);backdrop-filter:blur(4px);
  transition:transform .15s}
.rl-act:active .rl-act-ico{transform:scale(.88)}
.rl-act-num{font-size:.72rem;font-weight:700;text-shadow:0 1px 5px rgba(0,0,0,.8)}
.rl-act.rl-liked .rl-act-ico{background:rgba(227,65,90,.35);border-color:#ff5c7a;
  box-shadow:0 0 0 2px rgba(255,92,122,.35)}
.rl-act.rl-saved .rl-act-ico{background:rgba(227,179,65,.32);border-color:#E3B341}

/* \u0627\u0644\u062D\u0627\u0644\u0627\u062A \u0627\u0644\u0641\u0627\u0631\u063A\u0629/\u0627\u0644\u062A\u062D\u0645\u064A\u0644 */
.rl-state{height:100%;display:flex;flex-direction:column;align-items:center;
  justify-content:center;gap:13px;text-align:center;padding:28px;line-height:1.9;
  color:#F5EFE3;background:#121417}
.rl-state p{margin:0;color:rgba(245,239,227,.85)}
.rl-state-ico{font-size:3rem}
.rl-spinner{width:42px;height:42px;border-radius:50%;
  border:4px solid rgba(18,196,139,.25);border-top-color:var(--accent);
  animation:rl-spin .8s linear infinite}
@keyframes rl-spin{to{transform:rotate(360deg)}}

/* \u0623\u0632\u0631\u0627\u0631 \u0648\u0646\u0648\u0627\u0641\u0630 */
.rl-btn{border:1px solid rgba(128,128,128,.45);cursor:pointer;border-radius:12px;
  padding:9px 18px;font:inherit;font-weight:800;background:transparent;color:inherit}
.rl-btn:disabled{opacity:.55;cursor:wait}
.rl-btn-primary{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.rl-btn-danger{background:#c0392b;border-color:#c0392b;color:#fff}
.rl-modal-title{margin-top:0}
.rl-muted{opacity:.72;line-height:1.7}
.rl-warn{background:rgba(227,179,65,.16);border:1px solid rgba(227,179,65,.65);
  border-radius:12px;padding:10px 13px;line-height:1.75}
.rl-label{display:block;font-weight:700;margin:12px 0}
.rl-label textarea{display:block;width:100%;box-sizing:border-box;margin-top:7px;
  border-radius:12px;padding:10px 12px;font:inherit;resize:vertical;
  border:1px solid rgba(128,128,128,.45);background:transparent;color:inherit}
.rl-modal-actions{display:flex;gap:9px;margin-top:15px;flex-wrap:wrap}
.rl-modal-col{flex-direction:column;align-items:stretch}

/* \u0627\u0644\u062A\u0639\u0644\u064A\u0642\u0627\u062A */
.rl-comments{max-height:46dvh;overflow-y:auto;display:flex;flex-direction:column;gap:13px;
  padding:4px 2px}
.rl-comment{display:flex;gap:9px;align-items:flex-start}
.rl-comment .avatar{width:34px;height:34px;font-size:.82rem;flex:none}
.rl-comment-main{flex:1;min-width:0;line-height:1.45}
.rl-comment-main small{opacity:.65;margin-inline-start:5px}
.rl-comment-main p{margin:2px 0;word-break:break-word}
.rl-comment-del{background:none;border:none;cursor:pointer;font-size:1rem;
  padding:4px;opacity:.75}
.rl-comment-form{display:flex;gap:8px;margin-top:14px}
.rl-comment-form input{flex:1;min-width:0;border-radius:999px;padding:10px 15px;
  font:inherit;border:1px solid rgba(128,128,128,.45);
  background:transparent;color:inherit}

/* \u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u0641\u0627\u062A\u062D: \u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u064A\u0628\u0642\u0649 \u0639\u0644\u0649 \u0623\u0633\u0648\u062F\u060C \u0648\u0627\u0644\u062D\u0627\u0644\u0627\u062A \u062A\u062A\u0644\u0627\u0621\u0645 \u0645\u0639 \u0627\u0644\u062E\u0644\u0641\u064A\u0629 */
html[data-theme="light"] #pane-reels,
html[data-theme="light"] .rl-wrap,
html[data-theme="light"] .rl-state{background:#F5EFE3;color:#17191d}
html[data-theme="light"] .rl-state p{color:rgba(23,25,29,.75)}

/* \u062A\u0637\u0648\u064A\u0631 \u0627\u0644\u0631\u064A\u0644\u0627\u062A 2026-12-20 */
.rl-filterbar{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
.rl-filterbar:empty{display:none}
.rl-chip{border:1px solid rgba(245,239,227,.35);cursor:pointer;border-radius:999px;
  padding:4px 13px;font:inherit;font-weight:700;font-size:.82rem;
  background:rgba(18,20,23,.45);color:#F5EFE3}
.rl-chip-on{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.rl-progress{position:absolute;bottom:0;inset-inline:0;height:3px;z-index:7;
  background:rgba(245,239,227,.18)}
.rl-progress span{display:block;height:100%;width:0;background:var(--accent)}
.rl-author-btn{background:none;border:none;padding:0;cursor:pointer}
.rl-author-name{background:none;border:none;padding:0;cursor:pointer;color:inherit;
  font:inherit;text-align:start}
.rl-tag{background:none;border:none;padding:0;cursor:pointer;font:inherit;
  color:#E3B341;font-weight:800}
.rl-sound{display:block;background:none;border:none;padding:0;cursor:pointer;
  font:inherit;color:#F5EFE3;font-weight:700;margin:2px 0;
  text-shadow:0 1px 6px rgba(0,0,0,.75)}
.rl-sound small{opacity:.75;font-weight:400}
.rl-act-static{cursor:default}
.rl-reply{margin-inline-start:42px}
.rl-comment-meta{display:flex;gap:14px;align-items:center;margin-top:2px}
.rl-comment-act{background:none;border:none;cursor:pointer;font:inherit;
  font-size:.82rem;font-weight:700;opacity:.75;padding:2px 0;color:inherit}
.rl-comment-act.rl-on{opacity:1;color:#ff5c7a}
.rl-replying{display:flex;gap:8px;align-items:center;margin-top:10px;
  font-size:.88rem;opacity:.85}
.rl-replying button{background:none;border:none;cursor:pointer;font:inherit;color:inherit}
.rl-replying.hidden{display:none}
.rl-share-chats{max-height:38dvh;overflow-y:auto;display:flex;flex-direction:column;gap:4px}
.rl-share-row{display:flex;gap:10px;align-items:center;width:100%;text-align:start;
  background:none;border:none;cursor:pointer;font:inherit;color:inherit;
  padding:8px 6px;border-radius:12px}
.rl-share-row:hover{background:rgba(128,128,128,.14)}
.rl-share-row .avatar{width:38px;height:38px;flex:none}
.rl-profile-head{text-align:center}
.rl-profile-head .avatar{width:84px;height:84px;font-size:1.8rem;margin:0 auto 8px}
.rl-profile-stats{display:flex;gap:22px;justify-content:center;margin:12px 0}
.rl-profile-stats span{display:flex;flex-direction:column}
.rl-profile-actions{justify-content:center}
.rl-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;margin-top:14px}
.rl-grid-item{position:relative;border:none;padding:0;cursor:pointer;
  aspect-ratio:3/4;background:#000;overflow:hidden;border-radius:6px}
.rl-grid-item img,.rl-grid-item video{width:100%;height:100%;object-fit:cover;display:block}
.rl-grid-views{position:absolute;bottom:5px;inset-inline-start:7px;color:#fff;
  font-size:.75rem;font-weight:800;text-shadow:0 1px 5px rgba(0,0,0,.85)}
.rl-cam-wrap{position:relative;border-radius:16px;overflow:hidden;background:#000}
.rl-cam-wrap video{width:100%;max-height:52dvh;object-fit:cover;display:block}
.rl-cam-timer{position:absolute;top:10px;inset-inline-end:12px;color:#fff;
  font-weight:800;background:rgba(0,0,0,.55);border-radius:999px;padding:3px 12px}
.rl-preview-wrap{border-radius:16px;overflow:hidden;background:#000;margin-bottom:10px}
.rl-preview-wrap video{width:100%;max-height:42dvh;object-fit:contain;display:block}
.rl-label input[type="text"],.rl-label input[type="range"]{display:block;width:100%;
  box-sizing:border-box;margin-top:7px}
.rl-label input[type="text"]{border-radius:12px;padding:10px 12px;font:inherit;
  border:1px solid rgba(128,128,128,.45);background:transparent;color:inherit}
.rl-sound-list{display:flex;flex-direction:column;gap:6px;margin-top:8px}
.rl-sound-row{display:flex;align-items:center;gap:10px}
.rl-sound-row span{flex:1}
.rl-sound-play{width:36px;height:36px;border-radius:50%;border:none;cursor:pointer;
  background:var(--accent);color:var(--on-accent);font-weight:900}
.rl-btn-sm{padding:5px 14px;font-size:.85rem}
.rl-upload-progress{margin-top:14px}
.rl-upload-progress.hidden{display:none}
.rl-upload-bar{height:8px;border-radius:999px;background:rgba(128,128,128,.3);
  overflow:hidden}
.rl-upload-bar span{display:block;height:100%;width:0;background:var(--accent);
  transition:width .2s}
`;
      document.head.appendChild(s);
    }
  })();
})();
