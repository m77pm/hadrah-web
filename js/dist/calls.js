(() => {
  // js/calls.js
  var ICE_SERVERS = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun.cloudflare.com:3478" }
  ];
  var RING_TIMEOUT_MS = 45e3;
  var INCOMING_TIMEOUT_MS = 5e4;
  var DISCONNECT_GRACE_MS = 8e3;
  var H = () => window.H || {};
  var sb = () => H().sb;
  var me = () => H().me;
  var esc = (s) => H().esc ? H().esc(s) : String(s != null ? s : "");
  var toast = (m) => {
    if (H().toast) H().toast(m);
  };
  var $ = (s, r = document) => r.querySelector(s);
  var arDigits = (s) => String(s).replace(/\d/g, (d) => "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669"[d]);
  function fmtDur(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    const mm = String(m).padStart(2, "0"), ss = String(s).padStart(2, "0");
    return arDigits(h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`);
  }
  var kindIcon = (k) => k === "video" ? "\u{1F3A5}" : "\u{1F4DE}";
  var kindLabel = (k) => k === "video" ? "\u0645\u0643\u0627\u0644\u0645\u0629 \u0645\u0631\u0626\u064A\u0629" : "\u0645\u0643\u0627\u0644\u0645\u0629 \u0635\u0648\u062A\u064A\u0629";
  var nameOf = (p, fallback = "\u0645\u0633\u062A\u062E\u062F\u0645 \u0647\u062F\u0631\u0647") => (p == null ? void 0 : p.display_name) || (p == null ? void 0 : p.username) || fallback;
  var cur = null;
  var inited = false;
  var peerChannels = /* @__PURE__ */ new Map();
  var pendingIce = /* @__PURE__ */ new Map();
  var personalCh = null;
  function injectStyles() {
    if ($("#cl-styles")) return;
    const st = document.createElement("style");
    st.id = "cl-styles";
    st.textContent = `
  .cl-head-btn{font-size:1.15rem;padding:8px;background:none;border:none;color:inherit;cursor:pointer}
  /* \u0634\u0627\u0634\u0629 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 */
  .cl-overlay{position:fixed;inset:0;z-index:55;background:#121417;color:#F5EFE3;
    display:flex;flex-direction:column;align-items:center;justify-content:center;
    font-family:"Cairo",system-ui,sans-serif;overflow:hidden}
  .cl-remote{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#121417}
  .cl-remote.cl-audio-only{width:2px;height:2px;opacity:0;pointer-events:none}
  .cl-local{position:absolute;bottom:118px;inset-inline-end:16px;width:104px;height:140px;
    object-fit:cover;border-radius:16px;border:2px solid var(--accent);background:#1c1f24;z-index:3}
  .cl-center{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;
    gap:10px;text-align:center;padding:20px}
  .cl-avatar .avatar{width:116px;height:116px;font-size:2.3rem;
    box-shadow:0 0 0 3px #121417,0 0 0 6px var(--accent)}
  .cl-name{font-size:1.55rem;font-weight:800;margin:6px 0 0}
  .cl-status{color:#E3B341;font-weight:700;min-height:1.5em}
  .cl-overlay.cl-video-live .cl-center{position:absolute;top:0;inset-inline:0;padding:16px;
    background:linear-gradient(rgba(18,20,23,.75),transparent)}
  .cl-overlay.cl-video-live .cl-avatar{display:none}
  .cl-overlay.cl-video-live .cl-name{font-size:1.15rem;margin:0}
  .cl-controls{position:absolute;bottom:34px;inset-inline:0;z-index:4;display:flex;
    justify-content:center;gap:18px;align-items:center}
  .cl-ctl{width:58px;height:58px;border-radius:50%;border:none;cursor:pointer;font-size:1.35rem;
    background:#262a31;color:#F5EFE3;display:flex;align-items:center;justify-content:center}
  .cl-ctl.cl-on{background:#E3B341;color:#121417}
  .cl-ctl.cl-off{opacity:.55}
  .cl-ctl.cl-end{background:#e5534b;color:#fff;width:66px;height:66px;font-size:1.5rem}
  .cl-ctl.cl-end span{display:inline-block;transform:rotate(135deg)}
  .cl-ctl.cl-accept{background:var(--accent);color:var(--on-accent);width:66px;height:66px;font-size:1.5rem;
    animation:cl-pulse 1.2s infinite}
  @keyframes cl-pulse{0%{box-shadow:0 0 0 0 rgba(18,196,139,.55)}
    70%{box-shadow:0 0 0 18px rgba(18,196,139,0)}100%{box-shadow:0 0 0 0 rgba(18,196,139,0)}}
  .cl-hidden{display:none!important}
  .cl-chat-btn{position:absolute;bottom:126px;inset-inline:0;margin:auto;width:max-content;z-index:4;
    background:#262a31;color:#F5EFE3;border:1px solid #3a4048;border-radius:999px;
    padding:10px 20px;font-weight:800;font-family:inherit;cursor:pointer}
  .cl-mini{position:fixed;top:10px;inset-inline:10px;z-index:56;background:#1c1f24;color:#F5EFE3;
    border:1px solid var(--accent);border-radius:16px;padding:10px 12px;display:flex;
    align-items:center;gap:10px;font-family:"Cairo",system-ui,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.45)}
  .cl-mini b{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .cl-mini button{border:none;border-radius:999px;padding:9px 14px;font-weight:800;cursor:pointer;font-family:inherit}
  .cl-mini .cl-mini-accept{background:var(--accent);color:var(--on-accent)}
  .cl-mini .cl-mini-decline{background:#e5534b;color:#fff}
  .cl-nav-badge{position:absolute;top:2px;inset-inline-end:calc(50% - 24px);min-width:18px;height:18px;
    padding:0 5px;border-radius:999px;background:#e5534b;color:#fff;font-size:.68rem;
    font-style:normal;font-weight:800;display:flex;align-items:center;justify-content:center}
  .cl-diag{color:#9aa3ad;font-size:.68rem;opacity:.85;max-width:92vw;word-break:break-all}
  .cl-play-audio{background:#E3B341;color:#121417;border:none;border-radius:14px;
    padding:12px 20px;font-weight:800;font-family:inherit;cursor:pointer;font-size:1rem}
  /* \u0633\u062C\u0644 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A */
  .cl-pane-head{display:flex;align-items:center;gap:10px;padding:12px 16px;
    border-bottom:1px solid var(--border,#2c3038);position:sticky;top:0;
    background:var(--bg,#121417);z-index:5}
  .cl-pane-head b{font-size:1.35rem;font-weight:800}
  .cl-new-btn{margin-inline-start:auto;background:var(--accent);color:var(--on-accent);border:none;
    border-radius:12px;padding:9px 16px;font-weight:800;cursor:pointer;font-family:inherit}
  .cl-row{display:flex;align-items:center;gap:12px;padding:11px 16px;cursor:pointer;
    border-bottom:1px solid var(--border,#2c3038)}
  .cl-row:hover{background:var(--surface,#1c1f24)}
  .cl-row-main{flex:1;min-width:0;display:flex;flex-direction:column}
  .cl-row-main b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .cl-row-main small{color:var(--muted,#9aa3ad);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .cl-missed{color:#e5534b!important;font-weight:700}
  .cl-row-side{display:flex;flex-direction:column;align-items:flex-end;gap:2px;
    color:var(--muted,#9aa3ad);font-size:.75rem}
  .cl-call-btns{display:flex;gap:4px}
  .cl-call-btns button{background:var(--surface2,#262a31);border:none;border-radius:10px;
    padding:7px 10px;font-size:1rem;cursor:pointer}
  .cl-empty{color:var(--muted,#9aa3ad);text-align:center;padding:34px 20px;line-height:1.9}
  .cl-pick-row{display:flex;align-items:center;gap:12px;width:100%;text-align:right;
    padding:10px 6px;background:none;border:none;border-bottom:1px solid var(--border,#2c3038);
    color:inherit;font-family:inherit}
  .cl-pick-row .cl-row-main{flex:1}
  .cl-pick-btns{display:flex;gap:6px}
  .cl-pick-btns button{background:var(--accent);border:none;border-radius:10px;padding:8px 12px;
    font-size:1.05rem;cursor:pointer}
  /* \u0645\u0643\u0627\u0644\u0645\u0629 \u062C\u0645\u0627\u0639\u064A\u0629: \u0634\u0628\u0643\u0629 \u0628\u0644\u0627\u0637\u0627\u062A */
  .cl-group{justify-content:flex-start}
  .cl-g-head{position:relative;z-index:2;text-align:center;padding:18px 16px 8px}
  .cl-g-grid{flex:1;width:100%;display:grid;gap:8px;padding:8px 12px 118px;
    align-content:center;overflow-y:auto}
  .cl-g-grid[data-count="1"]{grid-template-columns:1fr}
  .cl-g-grid[data-count="2"]{grid-template-columns:1fr 1fr}
  .cl-g-grid[data-count="3"],.cl-g-grid[data-count="4"]{grid-template-columns:1fr 1fr}
  .cl-g-grid[data-count="5"],.cl-g-grid[data-count="6"],
  .cl-g-grid[data-count="7"],.cl-g-grid[data-count="8"]{grid-template-columns:1fr 1fr 1fr}
  .cl-g-tile{position:relative;border-radius:16px;overflow:hidden;background:#1c1f24;
    aspect-ratio:3/4;max-height:52vh;border:2px solid transparent}
  .cl-g-grid[data-count="1"] .cl-g-tile{aspect-ratio:4/3}
  .cl-g-tile.cl-speaking{border-color:var(--accent);box-shadow:0 0 0 2px rgba(18,196,139,.5)}
  .cl-g-tile video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .cl-g-tile-ava{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
  .cl-g-tile-ava .avatar{width:84px;height:84px;font-size:1.8rem}
  .cl-g-tile-name{position:absolute;bottom:8px;inset-inline-start:10px;z-index:2;
    background:rgba(18,20,23,.72);padding:2px 10px;border-radius:999px;
    font-size:.82rem;font-weight:700}
  .cl-g-tile-mic{position:absolute;top:8px;inset-inline-end:10px;z-index:2;font-size:1rem}
  .cl-g-parts{position:absolute;bottom:112px;inset-inline:14px;z-index:5;
    background:#1c1f24;border:1px solid #2c3038;border-radius:16px;
    padding:14px 16px;max-height:46vh;overflow-y:auto}
  .cl-g-part{display:flex;align-items:center;gap:10px;padding:7px 0}
  .cl-g-part span{flex:1;font-weight:700}
  .cl-g-part small{color:#9aa3ad}
`;
    document.head.appendChild(st);
  }
  function peerChannel(peerId) {
    const cached = peerChannels.get(peerId);
    if (cached) return cached;
    const ch = sb().channel("calls-" + peerId);
    const entry = { ch, ready: null };
    entry.ready = new Promise((resolve, reject) => {
      const to = setTimeout(() => reject(new Error("signal-timeout")), 1e4);
      ch.subscribe((status) => {
        if (status === "SUBSCRIBED") {
          clearTimeout(to);
          resolve();
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          clearTimeout(to);
          reject(new Error(status));
        }
      });
    });
    entry.ready.catch(() => {
      if (peerChannels.get(peerId) === entry) peerChannels.delete(peerId);
      try {
        sb().removeChannel(ch);
      } catch (e) {
      }
    });
    peerChannels.set(peerId, entry);
    return entry;
  }
  async function signal(peerId, event, payload) {
    if (!peerId) return false;
    try {
      const { ch, ready } = peerChannel(peerId);
      await ready;
      await ch.send({ type: "broadcast", event, payload });
      return true;
    } catch (e) {
      console.warn("[calls] signal failed", event, e);
      return false;
    }
  }
  function setupPersonalChannel() {
    if (personalCh) {
      try {
        sb().removeChannel(personalCh);
      } catch (e) {
      }
      personalCh = null;
    }
    const ch = sb().channel("calls-" + me().id);
    personalCh = ch;
    ch.on("broadcast", { event: "offer" }, ({ payload }) => onOffer(payload)).on("broadcast", { event: "answer" }, ({ payload }) => onAnswer(payload)).on("broadcast", { event: "ice" }, ({ payload }) => onIce(payload)).on("broadcast", { event: "restart" }, ({ payload }) => onRestart(payload)).on("broadcast", { event: "restart-request" }, ({ payload }) => {
      const c = cur;
      if (c && !c.ended && (payload == null ? void 0 : payload.callId) === c.callId && c.direction === "out")
        iceRestart(c);
    }).on("broadcast", { event: "decline" }, ({ payload }) => onPeerEnd(payload, "decline")).on("broadcast", { event: "busy" }, ({ payload }) => onPeerEnd(payload, "busy")).on("broadcast", { event: "end" }, ({ payload }) => onPeerEnd(payload, "end")).on("broadcast", { event: "g-invite" }, ({ payload }) => gOnInvite(payload)).on("broadcast", { event: "g-join" }, ({ payload }) => gOnJoin(payload)).on("broadcast", { event: "g-offer" }, ({ payload }) => gOnOffer(payload)).on("broadcast", { event: "g-answer" }, ({ payload }) => gOnAnswer(payload)).on("broadcast", { event: "g-ice" }, ({ payload }) => gOnIce(payload)).on("broadcast", { event: "g-decline" }, ({ payload }) => gOnDecline(payload)).on("broadcast", { event: "g-leave" }, ({ payload }) => gOnLeave(payload)).on("broadcast", { event: "g-end" }, ({ payload }) => gOnEnd(payload)).subscribe((status) => {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        setTimeout(() => {
          if (personalCh === ch) setupPersonalChannel();
        }, 3e3);
      }
    });
  }
  async function acquireMedia(kind) {
    var _a2;
    if (!((_a2 = navigator.mediaDevices) == null ? void 0 : _a2.getUserMedia)) {
      toast("\u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A \u062A\u062D\u062A\u0627\u062C \u0627\u062A\u0635\u0627\u0644\u0627\u064B \u0622\u0645\u0646\u0627\u064B (HTTPS) \u0648\u0645\u062A\u0635\u0641\u062D\u0627\u064B \u064A\u062F\u0639\u0645\u0647\u0627");
      return null;
    }
    const audio = {
      echoCancellation: { ideal: true },
      noiseSuppression: { ideal: true },
      autoGainControl: { ideal: true }
    };
    const saver = localStorage.getItem("hadrah-lowdata") === "1";
    const video = saver ? {
      facingMode: "user",
      width: { ideal: 320, max: 320 },
      height: { ideal: 240, max: 240 },
      frameRate: { ideal: 15, max: 15 }
    } : {
      facingMode: "user",
      width: { ideal: 640, max: 640 },
      height: { ideal: 480, max: 480 },
      frameRate: { ideal: 24, max: 30 }
    };
    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio,
          video: kind === "video" ? video : false
        });
      } catch (e1) {
        if (!["NotReadableError", "AbortError", "OverconstrainedError"].includes(e1.name))
          throw e1;
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
          video: kind === "video" ? {
            facingMode: "user",
            width: { max: saver ? 320 : 640 },
            height: { max: saver ? 240 : 480 }
          } : false
        });
      }
      return { stream, kind };
    } catch (e) {
      if (kind === "video" && (e.name === "NotFoundError" || e.name === "OverconstrainedError")) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio, video: false });
          toast("\u062A\u0639\u0630\u0631 \u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u2014 \u0633\u062A\u0643\u0648\u0646 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0635\u0648\u062A\u064A\u0629");
          return { stream, kind: "audio" };
        } catch (e2) {
        }
      }
      if (e.name === "NotAllowedError" || e.name === "SecurityError") {
        toast(kind === "video" ? "\u0644\u0645 \u064A\u064F\u0633\u0645\u062D \u0628\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646 \u0648\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u2014 \u0641\u0639\u0651\u0644 \u0627\u0644\u0625\u0630\u0646 \u0645\u0646 \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0647\u0627\u062A\u0641 \u2190 \u0627\u0644\u062A\u0637\u0628\u064A\u0642\u0627\u062A \u2190 \u0647\u062F\u0631\u0647 \u2190 \u0627\u0644\u0623\u0630\u0648\u0646\u0627\u062A\u060C \u062B\u0645 \u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B" : "\u0644\u0645 \u064A\u064F\u0633\u0645\u062D \u0628\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646 \u2014 \u0641\u0639\u0651\u0644 \u0627\u0644\u0625\u0630\u0646 \u0645\u0646 \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0647\u0627\u062A\u0641 \u2190 \u0627\u0644\u062A\u0637\u0628\u064A\u0642\u0627\u062A \u2190 \u0647\u062F\u0631\u0647 \u2190 \u0627\u0644\u0623\u0630\u0648\u0646\u0627\u062A\u060C \u062B\u0645 \u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B");
      } else if (e.name === "NotFoundError") {
        toast("\u0644\u0627 \u064A\u0648\u062C\u062F \u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646 \u0645\u062A\u0627\u062D \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632");
      } else {
        toast("\u062A\u0639\u0630\u0631 \u0627\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646" + (kind === "video" ? " \u0648\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627" : "") + ` (${e.name || "\u062E\u0637\u0623"}) \u2014 \u0623\u063A\u0644\u0642 \u0623\u064A \u062A\u0637\u0628\u064A\u0642 \u064A\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646 \u0648\u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B`);
      }
      return null;
    }
  }
  function nativeCallAudio(speakerOn) {
    var _a2;
    try {
      (_a2 = window.HadrahAudio) == null ? void 0 : _a2.setCallAudio(!!speakerOn);
      return true;
    } catch (e) {
      return false;
    }
  }
  function nativeCallAudioEnd() {
    var _a2;
    try {
      (_a2 = window.HadrahAudio) == null ? void 0 : _a2.endCallAudio();
    } catch (e) {
    }
  }
  function defaultSpeaker(kind) {
    return true;
  }
  function stopStream(stream) {
    stream == null ? void 0 : stream.getTracks().forEach((t) => {
      try {
        t.stop();
      } catch (e) {
      }
    });
  }
  async function tuneSenders(c) {
    var _a2;
    if (!c.pc) return;
    for (const sender of c.pc.getSenders()) {
      if (!sender.track) continue;
      try {
        const p = sender.getParameters();
        if (!((_a2 = p.encodings) == null ? void 0 : _a2.length)) p.encodings = [{}];
        const saver = localStorage.getItem("hadrah-lowdata") === "1";
        if (sender.track.kind === "audio") {
          p.encodings[0].maxBitrate = saver ? 24e3 : 32e3;
          p.encodings[0].priority = "high";
          p.encodings[0].networkPriority = "high";
        } else if (sender.track.kind === "video") {
          p.encodings[0].maxBitrate = saver ? 18e4 : 6e5;
          p.encodings[0].maxFramerate = saver ? 15 : 24;
          p.encodings[0].priority = "low";
          p.encodings[0].networkPriority = "low";
          p.degradationPreference = "maintain-framerate";
        }
        await sender.setParameters(p);
      } catch (e) {
      }
    }
    tuneReceivers(c);
  }
  function tuneReceivers(c) {
    if (!c.pc) return;
    for (const receiver of c.pc.getReceivers()) {
      try {
        receiver.playoutDelayHint = 0;
      } catch (e) {
      }
      try {
        receiver.jitterBufferTarget = 0;
      } catch (e) {
      }
    }
  }
  function tuneOpusSdp(sdp) {
    if (!sdp) return sdp;
    const m = sdp.match(/a=rtpmap:(\d+) opus\/48000\/2/i);
    if (!m) return sdp;
    const pt = m[1];
    const params = "minptime=10;useinbandfec=1;usedtx=0;stereo=0;sprop-stereo=0;maxaveragebitrate=32000";
    const fmtpRe = new RegExp(`a=fmtp:${pt} [^\\r\\n]*`);
    if (fmtpRe.test(sdp)) return sdp.replace(fmtpRe, `a=fmtp:${pt} ${params}`);
    return sdp.replace(
      new RegExp(`(a=rtpmap:${pt} opus/48000/2[^\\r\\n]*\\r?\\n)`, "i"),
      `$1a=fmtp:${pt} ${params}\r
`
    );
  }
  function createPc(c) {
    const pc = new RTCPeerConnection({
      iceServers: ICE_SERVERS,
      bundlePolicy: "max-bundle",
      // صوت+فيديو على منفذ واحد
      rtcpMuxPolicy: "require",
      iceTransportPolicy: "all",
      // بلا TURN: مسار مباشر فقط (حدّ صادق)
      iceCandidatePoolSize: 4
      // مرشحات جاهزة قبل العرض = اتصال أسرع
    });
    c.pc = pc;
    c.remoteStream = new MediaStream();
    pc.onicecandidate = (e) => {
      if (e.candidate && c.callId) {
        signal(c.peerId, "ice", { callId: c.callId, candidate: e.candidate.toJSON() });
      }
    };
    pc.ontrack = (e) => {
      var _a2, _b;
      const tracks = ((_b = (_a2 = e.streams) == null ? void 0 : _a2[0]) == null ? void 0 : _b.getTracks()) || [e.track];
      tracks.forEach((t) => {
        if (!c.remoteStream.getTracks().some((x) => x.id === t.id)) {
          c.remoteStream.addTrack(t);
        }
        t.onended = () => {
          try {
            c.remoteStream.removeTrack(t);
          } catch (e2) {
          }
          updateOverlay(c);
        };
      });
      tuneReceivers(c);
      attachRemote(c);
      updateOverlay(c);
    };
    const onConnState = () => {
      if (c.ended) return;
      const s = pc.connectionState;
      if (s === "connected") {
        clearTimeout(c.disconnectTimer);
        c.disconnectTimer = null;
      } else if (s === "failed") {
        connectionFailed(c);
      } else if (s === "disconnected") {
        clearTimeout(c.disconnectTimer);
        c.disconnectTimer = setTimeout(() => {
          if (!c.ended && ["disconnected", "failed"].includes(pc.connectionState)) {
            connectionFailed(c);
          }
        }, DISCONNECT_GRACE_MS);
      }
    };
    pc.onconnectionstatechange = onConnState;
    pc.oniceconnectionstatechange = () => {
      if (!c.ended && pc.iceConnectionState === "failed") connectionFailed(c);
    };
    return pc;
  }
  function attachRemote(c) {
    var _a2, _b;
    if (!c.ui || !c.remoteStream) return;
    const audioTracks = c.remoteStream.getAudioTracks();
    const videoTracks = c.remoteStream.getVideoTracks();
    if (c.ui.remoteAudio && audioTracks.length) {
      if (!c.remoteAudioStream) c.remoteAudioStream = new MediaStream();
      audioTracks.forEach((t) => {
        if (!c.remoteAudioStream.getTracks().some((x) => x.id === t.id)) {
          c.remoteAudioStream.addTrack(t);
        }
      });
      if (c.ui.remoteAudio.srcObject !== c.remoteAudioStream) {
        c.ui.remoteAudio.srcObject = c.remoteAudioStream;
      }
      c.ui.remoteAudio.volume = 1;
      c.ui.remoteAudio.muted = false;
      nativeCallAudio(c.speakerOn);
      playRemote(c);
    }
    if (c.ui.remote && videoTracks.length) {
      if (!c.remoteVideoStream) c.remoteVideoStream = new MediaStream();
      videoTracks.forEach((t) => {
        if (!c.remoteVideoStream.getTracks().some((x) => x.id === t.id)) {
          c.remoteVideoStream.addTrack(t);
        }
      });
      if (c.ui.remote.srcObject !== c.remoteVideoStream) {
        c.ui.remote.srcObject = c.remoteVideoStream;
      }
      c.ui.remote.muted = true;
      c.ui.remote.playbackRate = 1;
      (_b = (_a2 = c.ui.remote).play) == null ? void 0 : _b.call(_a2).catch(() => {
      });
    }
  }
  function playRemote(c) {
    var _a2, _b;
    const el = (_a2 = c.ui) == null ? void 0 : _a2.remoteAudio;
    if (!el) return;
    const p = (_b = el.play) == null ? void 0 : _b.call(el);
    if (p == null ? void 0 : p.catch) {
      p.then(() => {
        c.audioBlocked = false;
        updateOverlay(c);
      }).catch(() => {
        c.audioBlocked = true;
        updateOverlay(c);
      });
    }
  }
  async function iceRestart(c) {
    if (!c.pc || c.ended || c.restarted) return;
    c.restarted = true;
    toast("\u062C\u0627\u0631\u064D \u0625\u0639\u0627\u062F\u0629 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0627\u062A\u0635\u0627\u0644\u2026");
    try {
      const offer = await c.pc.createOffer({ iceRestart: true });
      await c.pc.setLocalDescription({ type: offer.type, sdp: tuneOpusSdp(offer.sdp) });
      await signal(c.peerId, "restart", {
        callId: c.callId,
        sdp: { type: c.pc.localDescription.type, sdp: c.pc.localDescription.sdp }
      });
    } catch (e) {
      console.warn("[calls] ice restart failed", e);
    }
  }
  async function onRestart(payload) {
    const c = cur;
    if (!c || c.ended || (payload == null ? void 0 : payload.callId) !== c.callId || !payload.sdp || !c.pc) return;
    try {
      await c.pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
      c.remoteSet = true;
      await flushIce(c);
      const answer = await c.pc.createAnswer();
      await c.pc.setLocalDescription({ type: answer.type, sdp: tuneOpusSdp(answer.sdp) });
      await signal(c.peerId, "answer", {
        callId: c.callId,
        restart: true,
        sdp: { type: c.pc.localDescription.type, sdp: c.pc.localDescription.sdp }
      });
    } catch (e) {
      console.warn("[calls] onRestart failed", e);
    }
  }
  function connectionFailed(c) {
    if (c.ended) return;
    finish(c, {
      state: "ended",
      signalEvent: "end",
      msg: c.answeredAt && c.direction === "out" ? "duration" : null,
      // بلا TURN قد تمنع بعض الشبكات الاتصال المباشر — نقولها صراحة
      toastText: "\u062A\u0639\u0630\u0631 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u2014 \u0642\u062F \u062A\u0645\u0646\u0639 \u0634\u0628\u0643\u062A\u0643 \u0623\u0648 \u0634\u0628\u0643\u0629 \u0627\u0644\u0637\u0631\u0641 \u0627\u0644\u0622\u062E\u0631 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A \u0627\u0644\u0645\u0628\u0627\u0634\u0631\u0629"
    });
  }
  async function flushIce(c) {
    const queued = c.iceQueue.splice(0);
    for (const cand of queued) {
      try {
        await c.pc.addIceCandidate(new RTCIceCandidate(cand));
      } catch (e) {
      }
    }
  }
  function adoptPendingIce(c) {
    const buf = pendingIce.get(c.callId);
    if (buf == null ? void 0 : buf.length) {
      c.iceQueue.push(...buf);
      pendingIce.delete(c.callId);
    }
  }
  var ringCtx = null;
  var ringTimer = null;
  var vibTimer = null;
  function beep(freq, at, dur, gainVal) {
    const osc = ringCtx.createOscillator(), g = ringCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(gainVal, at + 0.03);
    g.gain.setValueAtTime(gainVal, at + dur - 0.05);
    g.gain.linearRampToValueAtTime(0, at + dur);
    osc.connect(g).connect(ringCtx.destination);
    osc.start(at);
    osc.stop(at + dur + 0.02);
  }
  function startRing(incoming, fromId) {
    var _a2;
    stopRing();
    if (incoming && window.__hadrahDndSilences && window.__hadrahDndSilences(fromId)) return;
    try {
      ringCtx = ringCtx || new (window.AudioContext || window.webkitAudioContext)();
      (_a2 = ringCtx.resume) == null ? void 0 : _a2.call(ringCtx).catch(() => {
      });
      const pattern = () => {
        if (!ringCtx) return;
        const t = ringCtx.currentTime + 0.02;
        if (incoming) {
          beep(880, t, 0.35, 0.12);
          beep(880, t + 0.45, 0.35, 0.12);
        } else beep(440, t, 0.7, 0.04);
      };
      pattern();
      ringTimer = setInterval(pattern, incoming ? 2e3 : 3e3);
    } catch (e) {
    }
    if (incoming && navigator.vibrate) {
      const vib = () => {
        try {
          navigator.vibrate([400, 200, 400]);
        } catch (e) {
        }
      };
      vib();
      vibTimer = setInterval(vib, 2e3);
    }
  }
  function stopRing() {
    var _a2, _b;
    clearInterval(ringTimer);
    ringTimer = null;
    clearInterval(vibTimer);
    vibTimer = null;
    try {
      (_a2 = navigator.vibrate) == null ? void 0 : _a2.call(navigator, 0);
    } catch (e) {
    }
    try {
      (_b = ringCtx == null ? void 0 : ringCtx.suspend) == null ? void 0 : _b.call(ringCtx).catch(() => {
      });
    } catch (e) {
    }
  }
  function showOverlay(c) {
    var _a2;
    removeOverlay(c);
    const root = document.createElement("div");
    root.className = "cl-overlay";
    root.dir = "rtl";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", kindLabel(c.kind));
    root.innerHTML = `
    <video class="cl-remote" autoplay playsinline muted disablepictureinpicture disableremoteplayback></video>
    <audio class="cl-remote-audio" autoplay playsinline></audio>
    <div class="cl-center">
      <div class="cl-avatar"></div>
      <p class="cl-name"></p>
      <div class="cl-status" aria-live="polite"></div>
      <div class="cl-diag" dir="ltr"></div>
      <button class="cl-play-audio cl-hidden" data-act="playaudio" type="button">\u{1F50A} \u0627\u0636\u063A\u0637 \u0644\u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0635\u0648\u062A</button>
    </div>
    <video class="cl-local cl-hidden" autoplay playsinline muted></video>
    <button class="cl-chat-btn cl-hidden" data-act="chat" type="button">\u{1F4AC} \u062F\u062E\u0648\u0644 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629</button>
    <div class="cl-controls cl-incoming-ctls cl-hidden">
      <button class="cl-ctl cl-end" data-act="decline" title="\u0631\u0641\u0636" aria-label="\u0631\u0641\u0636 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629"><span>\u{1F4DE}</span></button>
      <button class="cl-ctl cl-accept" data-act="accept" title="\u0642\u0628\u0648\u0644" aria-label="\u0642\u0628\u0648\u0644 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629">\u{1F4DE}</button>
    </div>
    <div class="cl-mini cl-hidden" dir="rtl">
      <b class="cl-mini-name"></b>
      <button class="cl-mini-accept" data-act="accept" type="button">\u0642\u0628\u0648\u0644</button>
      <button class="cl-mini-decline" data-act="decline" type="button">\u0631\u0641\u0636</button>
      <button data-act="expand" type="button">\u0641\u062A\u062D</button>
    </div>
    <div class="cl-controls cl-active-ctls cl-hidden">
      <button class="cl-ctl" data-act="mute" title="\u0643\u062A\u0645 \u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646" aria-label="\u0643\u062A\u0645 \u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646">\u{1F399}\uFE0F</button>
      <button class="cl-ctl" data-act="camera" title="\u0625\u064A\u0642\u0627\u0641 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627" aria-label="\u0625\u064A\u0642\u0627\u0641 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627">\u{1F3A5}</button>
      <button class="cl-ctl" data-act="speaker" title="\u0645\u0643\u0628\u0631 \u0627\u0644\u0635\u0648\u062A" aria-label="\u0645\u0643\u0628\u0631 \u0627\u0644\u0635\u0648\u062A">\u{1F50A}</button>
      <button class="cl-ctl cl-end" data-act="end" title="\u0625\u0646\u0647\u0627\u0621" aria-label="\u0625\u0646\u0647\u0627\u0621 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629"><span>\u{1F4DE}</span></button>
    </div>`;
    document.body.appendChild(root);
    c.ui = {
      root,
      remote: $(".cl-remote", root),
      remoteAudio: $(".cl-remote-audio", root),
      diag: $(".cl-diag", root),
      playAudioBtn: $('[data-act="playaudio"]', root),
      local: $(".cl-local", root),
      avatar: $(".cl-avatar", root),
      name: $(".cl-name", root),
      status: $(".cl-status", root),
      incomingCtls: $(".cl-incoming-ctls", root),
      chatBtn: $('[data-act="chat"]', root),
      mini: $(".cl-mini", root),
      miniName: $(".cl-mini-name", root),
      activeCtls: $(".cl-active-ctls", root),
      muteBtn: $('[data-act="mute"]', root),
      camBtn: $('[data-act="camera"]', root),
      speakerBtn: $('[data-act="speaker"]', root)
    };
    const onOverlayClick = (e) => {
      if (c.audioBlocked) playRemote(c);
      const btn = e.target.closest("[data-act]");
      if (!btn || c.ended) return;
      const act = btn.dataset.act;
      if (act === "accept") acceptCall(c);
      else if (act === "decline") declineCall(c);
      else if (act === "end") hangUp(c);
      else if (act === "mute") toggleMute(c);
      else if (act === "camera") toggleCamera(c);
      else if (act === "speaker") toggleSpeaker(c);
      else if (act === "playaudio") playRemote(c);
      else if (act === "chat") enterChatWhileRinging(c);
      else if (act === "expand") {
        c.minimized = false;
        updateOverlay(c);
      }
    };
    root.addEventListener("click", onOverlayClick);
    (_a2 = c.ui.mini) == null ? void 0 : _a2.addEventListener("click", onOverlayClick);
    updateOverlay(c);
  }
  function statusText(c) {
    if (c.answeredAt) {
      if (c.pc && c.pc.connectionState !== "connected" && (c.inPkts == null || c.inPkts === 0)) return "\u062C\u0627\u0631\u064D \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0627\u062A\u0635\u0627\u0644\u2026";
      return fmtDur((Date.now() - c.answeredAt) / 1e3);
    }
    switch (c.state) {
      case "incoming":
        return `${kindLabel(c.kind)} \u0648\u0627\u0631\u062F\u0629\u2026`;
      case "connecting":
        return "\u062C\u0627\u0631\u064D \u0627\u0644\u0627\u062A\u0635\u0627\u0644\u2026";
      default:
        return "\u062C\u0627\u0631\u064D \u0627\u0644\u0627\u062A\u0635\u0627\u0644\u2026";
    }
  }
  function updateOverlay(c) {
    var _a2, _b, _c;
    if (!c.ui) return;
    const { root, remote, local, avatar, name, status, incomingCtls, activeCtls, camBtn } = c.ui;
    const peer = c.peerProfile || { id: c.peerId, display_name: c.peerName };
    avatar.innerHTML = H().avatarHtml ? H().avatarHtml(peer) : "";
    name.textContent = nameOf(peer, c.peerName || "\u0645\u0633\u062A\u062E\u062F\u0645 \u0647\u062F\u0631\u0647");
    status.textContent = statusText(c);
    const incoming = c.state === "incoming";
    const minimized = incoming && c.minimized;
    root.classList.toggle("cl-hidden", minimized);
    if (c.ui.mini) {
      if (minimized && c.ui.mini.parentElement !== document.body)
        document.body.appendChild(c.ui.mini);
      c.ui.mini.classList.toggle("cl-hidden", !minimized);
      if (c.ui.miniName)
        c.ui.miniName.textContent = "\u{1F4DE} " + nameOf(peer, c.peerName || "\u0645\u0643\u0627\u0644\u0645\u0629 \u0648\u0627\u0631\u062F\u0629");
    }
    incomingCtls.classList.toggle("cl-hidden", !incoming);
    if (c.ui.chatBtn) c.ui.chatBtn.classList.toggle("cl-hidden", !incoming);
    activeCtls.classList.toggle("cl-hidden", incoming);
    camBtn.classList.toggle("cl-hidden", c.kind !== "video");
    const hasLocalVideo = !!((_a2 = c.localStream) == null ? void 0 : _a2.getVideoTracks().length);
    local.classList.toggle("cl-hidden", !(c.kind === "video" && hasLocalVideo));
    if (hasLocalVideo && local.srcObject !== c.localStream) {
      local.srcObject = c.localStream;
      (_b = local.play) == null ? void 0 : _b.call(local).catch(() => {
      });
    }
    const hasRemoteVideo = !!((_c = c.remoteStream) == null ? void 0 : _c.getVideoTracks().length);
    remote.classList.toggle("cl-audio-only", !(c.kind === "video" && hasRemoteVideo));
    root.classList.toggle("cl-video-live", c.kind === "video" && hasRemoteVideo);
    if (c.ui.speakerBtn) {
      c.ui.speakerBtn.classList.toggle("cl-on", !!c.speakerOn);
      c.ui.speakerBtn.title = c.speakerOn ? "\u0627\u0644\u0645\u0643\u0628\u0631 \u064A\u0639\u0645\u0644 \u2014 \u0627\u0636\u063A\u0637 \u0644\u0633\u0645\u0627\u0639\u0629 \u0627\u0644\u0623\u0630\u0646" : "\u0633\u0645\u0627\u0639\u0629 \u0627\u0644\u0623\u0630\u0646 \u2014 \u0627\u0636\u063A\u0637 \u0644\u0644\u0645\u0643\u0628\u0631";
    }
    if (c.ui.playAudioBtn) {
      c.ui.playAudioBtn.classList.toggle("cl-hidden", !c.audioBlocked);
    }
    if (c.ui.diag) c.ui.diag.textContent = diagText(c);
  }
  function diagText(c) {
    var _a2, _b, _c, _d;
    if (!c.answeredAt && c.state !== "active") return "";
    const mic = (_a2 = c.localStream) == null ? void 0 : _a2.getAudioTracks()[0];
    const rem = (_b = c.remoteStream) == null ? void 0 : _b.getAudioTracks()[0];
    const el = (_c = c.ui) == null ? void 0 : _c.remoteAudio;
    return [
      "mic:" + (mic ? (mic.enabled ? "on" : "muted") + "/" + mic.readyState : "none"),
      "remote:" + (rem ? rem.readyState + (rem.muted ? "/muted" : "") : "none"),
      "play:" + (el ? el.paused ? "paused" : "playing" : "-"),
      "route:" + (c.speakerOn ? "speaker" : "earpiece"),
      "pc:" + (((_d = c.pc) == null ? void 0 : _d.connectionState) || "-"),
      c.statsLine || ""
    ].filter(Boolean).join(" \xB7 ");
  }
  async function pollStats(c) {
    var _a2;
    if (!c.pc || c.ended) return;
    try {
      const report = await c.pc.getStats();
      let jitter = null, lost = null, rtt = null, fps = null, res = "";
      report.forEach((s) => {
        if (s.type === "inbound-rtp" && s.kind === "audio") {
          if (typeof s.jitter === "number") jitter = Math.round(s.jitter * 1e3);
          if (typeof s.packetsLost === "number") lost = s.packetsLost;
          if (typeof s.packetsReceived === "number") c.inPkts = s.packetsReceived;
          if (typeof s.audioLevel === "number") c.inLevel = s.audioLevel;
        } else if (s.type === "outbound-rtp" && s.kind === "audio") {
          if (typeof s.bytesSent === "number") c.outBytes = s.bytesSent;
        } else if (s.type === "media-source" && s.kind === "audio") {
          if (typeof s.audioLevel === "number") c.micLevel = s.audioLevel;
        } else if (s.type === "inbound-rtp" && s.kind === "video") {
          if (typeof s.framesPerSecond === "number") fps = Math.round(s.framesPerSecond);
          if (s.frameWidth) res = s.frameWidth + "x" + s.frameHeight;
        } else if (s.type === "candidate-pair" && s.state === "succeeded" && typeof s.currentRoundTripTime === "number") {
          rtt = Math.round(s.currentRoundTripTime * 1e3);
        }
      });
      c.statsLine = [
        rtt != null ? "rtt:" + rtt + "ms" : "",
        jitter != null ? "jitter:" + jitter + "ms" : "",
        lost != null ? "lost:" + lost : "",
        c.inPkts != null ? "in:" + c.inPkts : "",
        c.outBytes != null ? "out:" + Math.round(c.outBytes / 1024) + "KB" : "",
        c.micLevel != null ? "lvl:" + c.micLevel.toFixed(2) : "",
        fps != null ? "fps:" + fps : "",
        res
      ].filter(Boolean).join(" \xB7 ");
      if ((_a2 = c.ui) == null ? void 0 : _a2.diag) c.ui.diag.textContent = diagText(c);
    } catch (e) {
    }
  }
  function removeOverlay(c) {
    var _a2, _b, _c, _d;
    (_b = (_a2 = c.ui) == null ? void 0 : _a2.mini) == null ? void 0 : _b.remove();
    (_d = (_c = c.ui) == null ? void 0 : _c.root) == null ? void 0 : _d.remove();
    c.ui = null;
  }
  async function enterChatWhileRinging(c) {
    var _a2, _b;
    if (!isLive(c) || c.state !== "incoming") return;
    c.minimized = true;
    updateOverlay(c);
    let chatId = c.chatId;
    if (!chatId) chatId = await resolveDmChatId(c.peerId);
    if (chatId && H().openChat) H().openChat(chatId);
    else if (c.peerId) (_b = (_a2 = H()).startDm) == null ? void 0 : _b.call(_a2, c.peerId);
    else toast("\u062A\u0639\u0630\u0631 \u0641\u062A\u062D \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u2014 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0645\u0627 \u0632\u0627\u0644\u062A \u062A\u0631\u0646");
  }
  async function retrySilentMic(c) {
    if (c.ended || c.micRetried || !c.pc) return;
    c.micRetried = true;
    try {
      const fresh = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      const newTrack = fresh.getAudioTracks()[0];
      const sender = c.pc.getSenders().find((s) => {
        var _a2;
        return ((_a2 = s.track) == null ? void 0 : _a2.kind) === "audio";
      });
      if (!newTrack || !sender) {
        stopStream(fresh);
        return;
      }
      const old = sender.track;
      await sender.replaceTrack(newTrack);
      if (c.localStream) {
        if (old) c.localStream.removeTrack(old);
        c.localStream.addTrack(newTrack);
      }
      try {
        old == null ? void 0 : old.stop();
      } catch (e) {
      }
      toast("\u0623\u0639\u062F\u0646\u0627 \u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646 \u2014 \u062A\u062D\u062F\u062B \u0627\u0644\u0622\u0646");
    } catch (e) {
    }
  }
  function startTimer(c) {
    clearInterval(c.timerInt);
    let tick = 0;
    pollStats(c);
    c.timerInt = setInterval(() => {
      var _a2, _b, _c;
      if (++tick % 4 === 0) pollStats(c);
      if (c.ended || !c.ui) return;
      if (c.answeredAt && Date.now() - c.answeredAt > 6e3) {
        if (!c.noAudioWarned && (c.inPkts == null || c.inPkts === 0)) {
          c.noAudioWarned = true;
          c.speakerOn = true;
          nativeCallAudio(true);
          playRemote(c);
          updateOverlay(c);
          toast("\u0644\u0627 \u064A\u0635\u0644 \u0635\u0648\u062A \u0645\u0646 \u0627\u0644\u0637\u0631\u0641 \u0627\u0644\u0622\u062E\u0631 \u0628\u0639\u062F \u2014 \u0641\u0639\u0651\u0644\u0646\u0627 \u0627\u0644\u0645\u0643\u0628\u0631 \u0648\u0646\u0639\u064A\u062F \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0627\u062A\u0635\u0627\u0644");
        }
        if (!c.restarted && Date.now() - c.answeredAt > 12e3 && (c.inPkts == null || c.inPkts === 0)) {
          if (c.direction === "out") iceRestart(c);
          else {
            c.restarted = true;
            signal(c.peerId, "restart-request", { callId: c.callId });
            toast("\u062C\u0627\u0631\u064D \u0625\u0639\u0627\u062F\u0629 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0627\u062A\u0635\u0627\u0644\u2026");
          }
        }
        if (!c.muted && c.micLevel != null && c.micLevel === 0) {
          c.silentTicks = (c.silentTicks || 0) + 1;
          if (c.silentTicks >= 12) retrySilentMic(c);
        } else c.silentTicks = 0;
      }
      c.ui.status.textContent = statusText(c);
      if (c.ui.diag) c.ui.diag.textContent = diagText(c);
      const el = c.ui.remoteAudio;
      if ((el == null ? void 0 : el.paused) && ((_a2 = c.remoteStream) == null ? void 0 : _a2.getAudioTracks().length) && !c.audioBlocked) {
        playRemote(c);
      }
      const vid = c.ui.remote;
      if ((vid == null ? void 0 : vid.paused) && ((_b = c.remoteStream) == null ? void 0 : _b.getVideoTracks().length)) {
        (_c = vid.play) == null ? void 0 : _c.call(vid).catch(() => {
        });
      }
    }, 500);
    updateOverlay(c);
  }
  function toggleMute(c) {
    var _a2;
    const track = (_a2 = c.localStream) == null ? void 0 : _a2.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    c.muted = !track.enabled;
    c.ui.muteBtn.textContent = c.muted ? "\u{1F507}" : "\u{1F399}\uFE0F";
    c.ui.muteBtn.classList.toggle("cl-on", c.muted);
    c.ui.muteBtn.title = c.muted ? "\u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u0643\u062A\u0645" : "\u0643\u062A\u0645 \u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646";
  }
  function toggleCamera(c) {
    var _a2;
    const track = (_a2 = c.localStream) == null ? void 0 : _a2.getVideoTracks()[0];
    if (!track) {
      toast("\u0644\u0627 \u062A\u0648\u062C\u062F \u0643\u0627\u0645\u064A\u0631\u0627 \u0645\u0634\u063A\u0651\u0644\u0629 \u0641\u064A \u0647\u0630\u0647 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629");
      return;
    }
    track.enabled = !track.enabled;
    c.camOff = !track.enabled;
    c.ui.camBtn.textContent = c.camOff ? "\u{1F6AB}" : "\u{1F3A5}";
    c.ui.camBtn.classList.toggle("cl-off", c.camOff);
    c.ui.camBtn.title = c.camOff ? "\u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627" : "\u0625\u064A\u0642\u0627\u0641 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627";
  }
  async function toggleSpeaker(c) {
    var _a2, _b;
    c.speakerOn = !c.speakerOn;
    if (nativeCallAudio(c.speakerOn)) {
      updateOverlay(c);
      toast(c.speakerOn ? "\u0645\u0643\u0628\u0631 \u0627\u0644\u0635\u0648\u062A: \u064A\u0639\u0645\u0644" : "\u0633\u0645\u0627\u0639\u0629 \u0627\u0644\u0623\u0630\u0646");
      return;
    }
    const el = ((_a2 = c.ui) == null ? void 0 : _a2.remoteAudio) || ((_b = c.ui) == null ? void 0 : _b.remote);
    if (!el || typeof el.setSinkId !== "function") {
      c.speakerOn = !c.speakerOn;
      updateOverlay(c);
      toast("\u0645\u0643\u0628\u0631 \u0627\u0644\u0635\u0648\u062A \u064A\u064F\u062F\u0627\u0631 \u0645\u0646 \u0623\u0632\u0631\u0627\u0631 \u0627\u0644\u062C\u0647\u0627\u0632 \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0645\u062A\u0635\u0641\u062D");
      return;
    }
    try {
      const outs = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audiooutput");
      const spk = outs.find((d) => /speaker|مكبر/i.test(d.label || "")) || outs.find((d) => d.deviceId && d.deviceId !== "default");
      await el.setSinkId(c.speakerOn && spk ? spk.deviceId : "");
      updateOverlay(c);
      toast(c.speakerOn ? "\u0645\u0643\u0628\u0631 \u0627\u0644\u0635\u0648\u062A: \u064A\u0639\u0645\u0644" : "\u0633\u0645\u0627\u0639\u0629 \u0627\u0644\u0623\u0630\u0646");
    } catch (e) {
      c.speakerOn = !c.speakerOn;
      updateOverlay(c);
      toast("\u062A\u0639\u0630\u0631 \u062A\u0628\u062F\u064A\u0644 \u0645\u0643\u0628\u0631 \u0627\u0644\u0635\u0648\u062A \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0645\u062A\u0635\u0641\u062D");
    }
  }
  function newCall(fields) {
    return {
      callId: null,
      peerId: null,
      peerProfile: null,
      peerName: "",
      kind: "audio",
      direction: "out",
      chatId: null,
      state: "starting",
      pc: null,
      localStream: null,
      remoteStream: null,
      ui: null,
      iceQueue: [],
      remoteSet: false,
      offerSdp: null,
      answeredAt: null,
      ended: false,
      msgInserted: false,
      muted: false,
      camOff: false,
      speakerOn: false,
      audioBlocked: false,
      remoteAudioStream: null,
      remoteVideoStream: null,
      ringTimer: null,
      timerInt: null,
      disconnectTimer: null,
      ...fields
    };
  }
  var isLive = (c) => cur === c && !c.ended;
  async function insertCallMessage(c, msg, durationSec) {
    if (!c.chatId || c.msgInserted) return;
    c.msgInserted = true;
    let body;
    if (msg === "missed") body = `${kindIcon(c.kind)} \u0645\u0643\u0627\u0644\u0645\u0629 \u0641\u0627\u0626\u062A\u0629`;
    else if (msg === "declined") body = `${kindIcon(c.kind)} \u0645\u0643\u0627\u0644\u0645\u0629 \u0645\u0631\u0641\u0648\u0636\u0629`;
    else body = `${kindIcon(c.kind)} ${kindLabel(c.kind)} \xB7 ${fmtDur(durationSec)}`;
    try {
      await sb().from("messages").insert({
        chat_id: c.chatId,
        sender_id: me().id,
        kind: "call",
        body
      });
    } catch (e) {
    }
  }
  async function updateCallRow(c, state, durationSec) {
    if (!c.callId || !state) return;
    try {
      await sb().from("calls").update({
        state,
        ended_at: (/* @__PURE__ */ new Date()).toISOString(),
        duration_sec: durationSec || 0
      }).eq("id", c.callId);
    } catch (e) {
      console.warn("[calls] update row failed", e);
    }
  }
  function finish(c, { state = "ended", signalEvent = null, msg = null, toastText = null } = {}) {
    var _a2, _b, _c;
    if (!c || c.ended) return;
    c.ended = true;
    if (cur === c) cur = null;
    clearTimeout(c.ringTimer);
    clearTimeout(c.disconnectTimer);
    clearInterval(c.timerInt);
    stopRing();
    try {
      (_b = (_a2 = window.HadrahPush) == null ? void 0 : _a2.stopIncomingCall) == null ? void 0 : _b.call(_a2, c.callId || "");
    } catch (e) {
    }
    const durationSec = c.answeredAt ? Math.max(0, Math.round((Date.now() - c.answeredAt) / 1e3)) : 0;
    stopStream(c.localStream);
    c.localStream = null;
    nativeCallAudioEnd();
    try {
      (_c = c.pc) == null ? void 0 : _c.close();
    } catch (e) {
    }
    c.pc = null;
    removeOverlay(c);
    if (toastText) toast(toastText);
    (async () => {
      if (signalEvent && c.callId) {
        await signal(c.peerId, signalEvent, { callId: c.callId });
      }
      await updateCallRow(c, state, durationSec);
      if (msg) await insertCallMessage(c, msg, durationSec);
      refreshLogIfVisible();
    })();
  }
  function hangUp(c) {
    if (c.state === "incoming") return declineCall(c);
    if (c.answeredAt) {
      finish(c, {
        state: "ended",
        signalEvent: "end",
        msg: c.direction === "out" ? "duration" : null,
        toastText: "\u0627\u0646\u062A\u0647\u062A \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629"
      });
    } else if (c.direction === "out") {
      finish(c, { state: "missed", signalEvent: "end", toastText: "\u0623\u064F\u0644\u063A\u064A\u062A \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629" });
    } else {
      finish(c, { state: "ended", signalEvent: "end", toastText: "\u0627\u0646\u062A\u0647\u062A \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629" });
    }
  }
  function declineCall(c) {
    finish(c, { state: "declined", signalEvent: "decline", toastText: "\u0631\u0641\u0636\u062A \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629" });
  }
  async function startCall(peer, kind = "audio", chatId = null) {
    if (!sb() || !me()) {
      toast("\u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0623\u0648\u0644\u0627\u064B");
      return;
    }
    if (gBusy()) {
      toast("\u0623\u0646\u062A \u0641\u064A \u0645\u0643\u0627\u0644\u0645\u0629 \u0628\u0627\u0644\u0641\u0639\u0644");
      return;
    }
    const peerId = (peer == null ? void 0 : peer.id) || peer;
    if (!peerId) {
      toast("\u0627\u062E\u062A\u0631 \u0645\u0633\u062A\u062E\u062F\u0645\u0627\u064B \u0644\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u0647");
      return;
    }
    if (peerId === me().id) {
      toast("\u0644\u0627 \u064A\u0645\u0643\u0646\u0643 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u0646\u0641\u0633\u0643");
      return;
    }
    const c = newCall({
      peerId,
      peerProfile: (peer == null ? void 0 : peer.id) ? peer : null,
      peerName: nameOf(peer, ""),
      kind,
      direction: "out",
      chatId: chatId || null,
      state: "starting"
    });
    cur = c;
    c.speakerOn = defaultSpeaker(kind);
    nativeCallAudio(c.speakerOn);
    showOverlay(c);
    const media = await acquireMedia(kind);
    if (!isLive(c)) {
      stopStream(media == null ? void 0 : media.stream);
      return;
    }
    if (!media) {
      finish(c, { state: null });
      return;
    }
    c.localStream = media.stream;
    c.kind = media.kind;
    c.speakerOn = defaultSpeaker(c.kind);
    nativeCallAudio(c.speakerOn);
    updateOverlay(c);
    try {
      const { data, error } = await sb().from("calls").insert({
        caller_id: me().id,
        callee_id: peerId,
        chat_id: c.chatId,
        kind: c.kind,
        state: "ringing"
      }).select().single();
      if (error) throw error;
      c.callId = data.id;
    } catch (e) {
      console.warn("[calls] insert call failed", e);
      if (isLive(c)) finish(c, { state: null, toastText: "\u062A\u0639\u0630\u0631 \u0628\u062F\u0621 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u2014 \u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B" });
      return;
    }
    if (!isLive(c)) {
      updateCallRow(c, "missed", 0);
      return;
    }
    adoptPendingIce(c);
    try {
      const pc = createPc(c);
      c.localStream.getTracks().forEach((t) => pc.addTrack(t, c.localStream));
      await tuneSenders(c);
      const offer = await pc.createOffer();
      await pc.setLocalDescription({ type: offer.type, sdp: tuneOpusSdp(offer.sdp) });
      if (!isLive(c)) return;
      try {
        await sb().from("calls").update({
          offer_sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp }
        }).eq("id", c.callId);
      } catch (e) {
      }
      if (!isLive(c)) return;
      c.state = "ringing-out";
      updateOverlay(c);
      startRing(false);
      const sent = await signal(peerId, "offer", {
        callId: c.callId,
        from: me().id,
        fromName: nameOf(me()),
        kind: c.kind,
        sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp },
        chatId: c.chatId
      });
      if (!isLive(c)) return;
      if (!sent) {
        finish(c, { state: "missed", toastText: "\u062A\u0639\u0630\u0631 \u0627\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0627\u0644\u0637\u0631\u0641 \u0627\u0644\u0622\u062E\u0631 \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u062A\u0635\u0627\u0644\u0643" });
        return;
      }
      c.ringTimer = setTimeout(() => {
        if (isLive(c) && !c.answeredAt) {
          finish(c, {
            state: "missed",
            signalEvent: "end",
            toastText: "\u0644\u0627 \u0631\u062F \u0645\u0646 \u0627\u0644\u0637\u0631\u0641 \u0627\u0644\u0622\u062E\u0631"
          });
        }
      }, RING_TIMEOUT_MS);
    } catch (e) {
      console.warn("[calls] outgoing setup failed", e);
      if (isLive(c)) {
        finish(c, {
          state: "ended",
          signalEvent: "end",
          toastText: "\u062A\u0639\u0630\u0631 \u0628\u062F\u0621 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u2014 \u0642\u062F \u0644\u0627 \u064A\u062F\u0639\u0645 \u0645\u062A\u0635\u0641\u062D\u0643 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A"
        });
      }
    }
  }
  function onOffer(payload) {
    var _a2, _b, _c;
    if (!(payload == null ? void 0 : payload.callId) || !payload.from || payload.from === ((_a2 = me()) == null ? void 0 : _a2.id) || !payload.sdp) return;
    if (cur && !cur.ended || gcur && !gcur.ended) {
      if (!cur || cur.callId !== payload.callId) {
        signal(payload.from, "busy", { callId: payload.callId });
      }
      return;
    }
    const c = newCall({
      callId: payload.callId,
      peerId: payload.from,
      peerName: payload.fromName || "",
      kind: payload.kind === "video" ? "video" : "audio",
      direction: "in",
      chatId: payload.chatId || null,
      state: "incoming",
      offerSdp: payload.sdp
    });
    cur = c;
    adoptPendingIce(c);
    showOverlay(c);
    let nativeRinging = false;
    try {
      nativeRinging = !!((_c = (_b = window.HadrahPush) == null ? void 0 : _b.isIncomingRinging) == null ? void 0 : _c.call(_b, c.callId));
    } catch (e) {
    }
    if (!nativeRinging) startRing(true, payload.from);
    c.ringTimer = setTimeout(() => {
      if (isLive(c) && c.state === "incoming") {
        finish(c, {
          state: "missed",
          signalEvent: "end",
          msg: "missed",
          toastText: "\u0645\u0643\u0627\u0644\u0645\u0629 \u0641\u0627\u0626\u062A\u0629"
        });
      }
    }, INCOMING_TIMEOUT_MS);
    c.verifyPromise = (async () => {
      var _a3, _b2, _c2;
      try {
        await ((_b2 = (_a3 = H()).getProfiles) == null ? void 0 : _b2.call(_a3, [c.peerId]));
        const p = (_c2 = H().profilesCache) == null ? void 0 : _c2.get(c.peerId);
        if (p && isLive(c)) {
          c.peerProfile = p;
          updateOverlay(c);
        }
      } catch (e) {
      }
      try {
        const { data: row, error } = await sb().from("calls").select("caller_id,callee_id,chat_id,kind,state").eq("id", c.callId).maybeSingle();
        if (!isLive(c)) return false;
        if (error || !row || row.caller_id !== c.peerId || row.callee_id !== me().id) {
          finish(c, {
            state: null,
            signalEvent: "decline",
            toastText: "\u0648\u0635\u0644\u062A \u0645\u0643\u0627\u0644\u0645\u0629 \u062A\u0639\u0630\u0631 \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646\u0647\u0627 \u0641\u0631\u0641\u0636\u0646\u0627\u0647\u0627"
          });
          return false;
        }
        if (!c.chatId && row.chat_id) c.chatId = row.chat_id;
        c.verified = true;
        return true;
      } catch (e) {
        if (isLive(c)) {
          finish(c, {
            state: null,
            signalEvent: "decline",
            toastText: "\u062A\u0639\u0630\u0631 \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u0648\u0627\u0631\u062F\u0629 \u0641\u0631\u0641\u0636\u0646\u0627\u0647\u0627"
          });
        }
        return false;
      }
    })();
  }
  async function acceptCall(c) {
    var _a2;
    if (!isLive(c) || c.state !== "incoming") return;
    if (c.verifyPromise && !await c.verifyPromise) return;
    if (!isLive(c) || c.state !== "incoming") return;
    c.state = "connecting";
    clearTimeout(c.ringTimer);
    stopRing();
    c.speakerOn = defaultSpeaker(c.kind);
    nativeCallAudio(c.speakerOn);
    try {
      ringCtx = ringCtx || new (window.AudioContext || window.webkitAudioContext)();
      (_a2 = ringCtx.resume) == null ? void 0 : _a2.call(ringCtx).catch(() => {
      });
    } catch (e) {
    }
    updateOverlay(c);
    const media = await acquireMedia(c.kind);
    if (!isLive(c)) {
      stopStream(media == null ? void 0 : media.stream);
      return;
    }
    if (!media) {
      finish(c, { state: "declined", signalEvent: "decline" });
      return;
    }
    c.localStream = media.stream;
    updateOverlay(c);
    try {
      const pc = createPc(c);
      c.localStream.getTracks().forEach((t) => pc.addTrack(t, c.localStream));
      await tuneSenders(c);
      await pc.setRemoteDescription(new RTCSessionDescription(c.offerSdp));
      c.remoteSet = true;
      await flushIce(c);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription({ type: answer.type, sdp: tuneOpusSdp(answer.sdp) });
      if (!isLive(c)) return;
      const sent = await signal(c.peerId, "answer", {
        callId: c.callId,
        sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp }
      });
      if (!isLive(c)) return;
      if (!sent) {
        finish(c, { state: "ended", toastText: "\u062A\u0639\u0630\u0631 \u0625\u062A\u0645\u0627\u0645 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u062A\u0635\u0627\u0644\u0643" });
        return;
      }
      c.answeredAt = Date.now();
      c.state = "active";
      startTimer(c);
      try {
        await sb().from("calls").update({ state: "answered" }).eq("id", c.callId);
      } catch (e) {
      }
      refreshLogIfVisible();
    } catch (e) {
      console.warn("[calls] accept failed", e);
      if (isLive(c)) {
        finish(c, {
          state: "ended",
          signalEvent: "end",
          toastText: "\u062A\u0639\u0630\u0631 \u0625\u062A\u0645\u0627\u0645 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u2014 \u0642\u062F \u0644\u0627 \u064A\u062F\u0639\u0645 \u0645\u062A\u0635\u0641\u062D\u0643 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A"
        });
      }
    }
  }
  async function onAnswer(payload) {
    const c = cur;
    if (!c || c.ended || c.direction !== "out" || (payload == null ? void 0 : payload.callId) !== c.callId || !payload.sdp) return;
    if (!c.pc) return;
    if (c.remoteSet && !payload.restart) return;
    try {
      await c.pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
      c.remoteSet = true;
      await flushIce(c);
      if (!isLive(c)) return;
      if (payload.restart) return;
      clearTimeout(c.ringTimer);
      stopRing();
      c.answeredAt = Date.now();
      c.state = "active";
      nativeCallAudio(c.speakerOn);
      attachRemote(c);
      startTimer(c);
    } catch (e) {
      console.warn("[calls] setRemoteDescription(answer) failed", e);
      connectionFailed(c);
    }
  }
  async function onIce(payload) {
    if (!(payload == null ? void 0 : payload.callId) || !payload.candidate) return;
    const c = cur;
    if (c && !c.ended && c.callId === payload.callId) {
      if (c.pc && c.remoteSet) {
        try {
          await c.pc.addIceCandidate(new RTCIceCandidate(payload.candidate));
        } catch (e) {
        }
      } else {
        c.iceQueue.push(payload.candidate);
      }
      return;
    }
    const buf = pendingIce.get(payload.callId) || [];
    if (buf.length < 50) buf.push(payload.candidate);
    pendingIce.set(payload.callId, buf);
    setTimeout(() => pendingIce.delete(payload.callId), 6e4);
  }
  function onPeerEnd(payload, event) {
    const c = cur;
    if (!c || c.ended || (payload == null ? void 0 : payload.callId) !== c.callId) return;
    if (event === "decline") {
      finish(c, { state: "declined", msg: "declined", toastText: "\u0631\u064F\u0641\u0636\u062A \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629" });
    } else if (event === "busy") {
      finish(c, { state: "ended", toastText: "\u0627\u0644\u0637\u0631\u0641 \u0627\u0644\u0622\u062E\u0631 \u0645\u0634\u063A\u0648\u0644 \u0641\u064A \u0645\u0643\u0627\u0644\u0645\u0629 \u0623\u062E\u0631\u0649" });
    } else if (c.direction === "in" && c.state === "incoming") {
      finish(c, { state: "missed", msg: "missed", toastText: "\u0645\u0643\u0627\u0644\u0645\u0629 \u0641\u0627\u0626\u062A\u0629" });
    } else if (c.answeredAt) {
      finish(c, {
        state: "ended",
        msg: c.direction === "out" ? "duration" : null,
        toastText: "\u0627\u0646\u062A\u0647\u062A \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629"
      });
    } else {
      finish(c, { state: "ended", toastText: "\u0627\u0646\u062A\u0647\u062A \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629" });
    }
  }
  function injectChatButtons() {
    const head = $(".chat-head");
    const menuBtn = $("#chat-menu-btn");
    if (!head || !menuBtn) return false;
    if ($("#cl-btn-audio")) return true;
    const mk = (id, icon, kind, label) => {
      const b = document.createElement("button");
      b.id = id;
      b.className = "cl-head-btn";
      b.type = "button";
      b.textContent = icon;
      b.title = label;
      b.setAttribute("aria-label", label);
      b.addEventListener("click", () => callFromChat(kind));
      return b;
    };
    head.insertBefore(mk("cl-btn-audio", "\u{1F4DE}", "audio", "\u0645\u0643\u0627\u0644\u0645\u0629 \u0635\u0648\u062A\u064A\u0629"), menuBtn);
    head.insertBefore(mk("cl-btn-video", "\u{1F3A5}", "video", "\u0645\u0643\u0627\u0644\u0645\u0629 \u0645\u0631\u0626\u064A\u0629"), menuBtn);
    return true;
  }
  async function callFromChat(kind) {
    var _a2, _b, _c, _d, _e;
    const entry = H().currentChat;
    if (!(entry == null ? void 0 : entry.chat)) {
      toast("\u0627\u0641\u062A\u062D \u0645\u062D\u0627\u062F\u062B\u0629 \u0623\u0648\u0644\u0627\u064B");
      return;
    }
    if (entry.chat.type === "group" || entry.chat.type === "community") {
      groupCallFromChat(entry, kind);
      return;
    }
    if (entry.chat.type !== "dm") {
      toast("\u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A \u0645\u062A\u0627\u062D\u0629 \u0641\u064A \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0627\u062A \u0648\u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0627\u062A");
      return;
    }
    let partner = entry.partner;
    if (!(partner == null ? void 0 : partner.id)) {
      const otherId = (_b = (_a2 = entry.others) == null ? void 0 : _a2[0]) == null ? void 0 : _b.user_id;
      if (otherId) {
        try {
          await ((_d = (_c = H()).getProfiles) == null ? void 0 : _d.call(_c, [otherId]));
          partner = ((_e = H().profilesCache) == null ? void 0 : _e.get(otherId)) || { id: otherId };
        } catch (e) {
          partner = { id: otherId };
        }
      }
    }
    if (!(partner == null ? void 0 : partner.id)) {
      toast("\u062A\u0639\u0630\u0631 \u0645\u0639\u0631\u0641\u0629 \u0627\u0644\u0637\u0631\u0641 \u0627\u0644\u0622\u062E\u0631");
      return;
    }
    startCall(partner, kind, entry.chat.id);
  }
  async function resolveDmChatId(userId) {
    var _a2, _b, _c, _d;
    const existing = (H().chats || []).find(
      (e) => {
        var _a3, _b2;
        return ((_a3 = e == null ? void 0 : e.chat) == null ? void 0 : _a3.type) === "dm" && ((_b2 = e.partner) == null ? void 0 : _b2.id) === userId;
      }
    );
    if (existing) return existing.chat.id;
    try {
      await ((_b = (_a2 = H()).startDm) == null ? void 0 : _b.call(_a2, userId));
      const entry = H().currentChat;
      if (((_c = entry == null ? void 0 : entry.chat) == null ? void 0 : _c.type) === "dm" && ((_d = entry.partner) == null ? void 0 : _d.id) === userId) return entry.chat.id;
    } catch (e) {
    }
    return null;
  }
  async function callUser(userId, kind, profile) {
    var _a2, _b, _c;
    if (gBusy()) {
      toast("\u0623\u0646\u062A \u0641\u064A \u0645\u0643\u0627\u0644\u0645\u0629 \u0628\u0627\u0644\u0641\u0639\u0644");
      return;
    }
    let p = profile;
    if (!(p == null ? void 0 : p.id)) {
      try {
        await ((_b = (_a2 = H()).getProfiles) == null ? void 0 : _b.call(_a2, [userId]));
        p = ((_c = H().profilesCache) == null ? void 0 : _c.get(userId)) || { id: userId };
      } catch (e) {
        p = { id: userId };
      }
    }
    const chatId = await resolveDmChatId(userId);
    startCall(p, kind, chatId);
  }
  var logLoading = false;
  var logDirty = false;
  function paneEl() {
    return $("#pane-calls");
  }
  function paneVisible() {
    const p = paneEl();
    return !!p && !p.classList.contains("hidden");
  }
  function refreshLogIfVisible() {
    if (paneVisible()) loadLog();
    else logDirty = true;
  }
  function buildPane() {
    const pane = paneEl();
    if (!pane || pane.dataset.clBuilt) return !!pane;
    pane.dataset.clBuilt = "1";
    pane.innerHTML = `
    <header class="cl-pane-head">
      <b>\u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A</b>
      <button class="cl-new-btn" id="cl-new-call" type="button">\u{1F4DE} \u0645\u0643\u0627\u0644\u0645\u0629 \u062C\u062F\u064A\u062F\u0629</button>
    </header>
    <div id="cl-log-list"><div class="cl-empty">\u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u0633\u062C\u0644 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A\u2026</div></div>`;
    $("#cl-new-call", pane).addEventListener("click", openNewCallModal);
    $("#cl-log-list", pane).addEventListener("click", (e) => {
      var _a2, _b;
      const btn = e.target.closest("[data-cl-call]");
      const row = e.target.closest("[data-cl-user]");
      if (btn && row) {
        e.stopPropagation();
        callUser(row.dataset.clUser, btn.dataset.clCall);
      } else if (row) {
        (_b = (_a2 = H()).startDm) == null ? void 0 : _b.call(_a2, row.dataset.clUser);
      }
    });
    $("#cl-log-list", pane).addEventListener("keydown", (e) => {
      var _a2, _b, _c, _d;
      const row = (_b = (_a2 = e.target).closest) == null ? void 0 : _b.call(_a2, "[data-cl-user]");
      if (row && e.target === row && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        (_d = (_c = H()).startDm) == null ? void 0 : _d.call(_c, row.dataset.clUser);
      }
    });
    new MutationObserver(() => {
      if (paneVisible()) loadLog();
    }).observe(pane, { attributes: true, attributeFilter: ["class"] });
    return true;
  }
  function logRowHtml(row) {
    var _a2;
    const mine = row.caller_id === me().id;
    const otherId = mine ? row.callee_id : row.caller_id;
    const p = ((_a2 = H().profilesCache) == null ? void 0 : _a2.get(otherId)) || { id: otherId };
    let dirIcon, dirLabel, missedCls = "";
    if (row.state === "missed" && !mine) {
      dirIcon = "\u2716";
      dirLabel = "\u0641\u0627\u0626\u062A\u0629";
      missedCls = " cl-missed";
    } else if (row.state === "missed" && mine) {
      dirIcon = "\u2197";
      dirLabel = "\u0635\u0627\u062F\u0631\u0629 \xB7 \u0644\u0627 \u0631\u062F";
    } else if (row.state === "declined") {
      dirIcon = mine ? "\u2197" : "\u2199";
      dirLabel = mine ? "\u0635\u0627\u062F\u0631\u0629 \xB7 \u0645\u0631\u0641\u0648\u0636\u0629" : "\u0648\u0627\u0631\u062F\u0629 \xB7 \u0631\u0641\u0636\u062A\u0647\u0627";
    } else if (row.state === "ringing") {
      dirIcon = mine ? "\u2197" : "\u2199";
      dirLabel = (mine ? "\u0635\u0627\u062F\u0631\u0629" : "\u0648\u0627\u0631\u062F\u0629") + " \xB7 \u0644\u0645 \u062A\u0643\u062A\u0645\u0644";
    } else {
      dirIcon = mine ? "\u2197" : "\u2199";
      dirLabel = mine ? "\u0635\u0627\u062F\u0631\u0629" : "\u0648\u0627\u0631\u062F\u0629";
    }
    const when = (() => {
      const d = new Date(row.started_at);
      const today = d.toDateString() === (/* @__PURE__ */ new Date()).toDateString();
      const day = H().fmtDay ? H().fmtDay(row.started_at) : d.toLocaleDateString("ar");
      const time = H().fmtTime ? H().fmtTime(row.started_at) : "";
      return today ? time : `${day} \xB7 ${time}`;
    })();
    const dur = row.duration_sec > 0 ? ` \xB7 ${fmtDur(row.duration_sec)}` : "";
    return `
    <div class="cl-row" data-cl-user="${esc(otherId)}" role="button" tabindex="0"
         aria-label="\u0645\u062D\u0627\u062F\u062B\u0629 \u0645\u0639 ${esc(nameOf(p))}">
      ${H().avatarHtml ? H().avatarHtml(p) : ""}
      <span class="cl-row-main">
        <b>${esc(nameOf(p))}</b>
        <small class="${missedCls.trim()}">${dirIcon} ${dirLabel} \xB7 ${kindIcon(row.kind)} ${kindLabel(row.kind)}${dur}</small>
      </span>
      <span class="cl-row-side">
        <span>${esc(when)}</span>
        <span class="cl-call-btns">
          <button type="button" data-cl-call="audio" title="\u0645\u0643\u0627\u0644\u0645\u0629 \u0635\u0648\u062A\u064A\u0629" aria-label="\u0645\u0643\u0627\u0644\u0645\u0629 \u0635\u0648\u062A\u064A\u0629">\u{1F4DE}</button>
          <button type="button" data-cl-call="video" title="\u0645\u0643\u0627\u0644\u0645\u0629 \u0645\u0631\u0626\u064A\u0629" aria-label="\u0645\u0643\u0627\u0644\u0645\u0629 \u0645\u0631\u0626\u064A\u0629">\u{1F3A5}</button>
        </span>
      </span>
    </div>`;
  }
  function missedSeenAt() {
    return localStorage.getItem("hadrah-calls-seen-at") || "1970-01-01T00:00:00.000Z";
  }
  function setMissedBadge(count) {
    const btn = document.querySelector('[data-pane="calls"]');
    if (!btn) return;
    btn.style.position = "relative";
    let badge = btn.querySelector(".cl-nav-badge");
    if (!count) {
      badge == null ? void 0 : badge.remove();
      return;
    }
    if (!badge) {
      badge = document.createElement("em");
      badge.className = "cl-nav-badge";
      btn.appendChild(badge);
    }
    badge.textContent = count > 99 ? "99+" : String(count);
  }
  async function refreshMissedBadge(announce = false) {
    if (!sb() || !me()) return 0;
    try {
      const { data, error } = await sb().from("calls").select("id,caller_id,started_at").eq("callee_id", me().id).eq("state", "missed").gt("started_at", missedSeenAt()).order("started_at", { ascending: false }).limit(100);
      if (error) throw error;
      const count = (data || []).length;
      setMissedBadge(paneVisible() ? 0 : count);
      if (announce && count && !paneVisible()) {
        toast(count === 1 ? "\u0644\u062F\u064A\u0643 \u0645\u0643\u0627\u0644\u0645\u0629 \u0641\u0627\u0626\u062A\u0629 \u2014 \u0627\u0641\u062A\u062D \u062A\u0628\u0648\u064A\u0628 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A" : `\u0644\u062F\u064A\u0643 ${count} \u0645\u0643\u0627\u0644\u0645\u0627\u062A \u0641\u0627\u0626\u062A\u0629 \u2014 \u0627\u0641\u062A\u062D \u062A\u0628\u0648\u064A\u0628 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A`);
      }
      return count;
    } catch (e) {
      return 0;
    }
  }
  function markCallsSeen() {
    localStorage.setItem("hadrah-calls-seen-at", (/* @__PURE__ */ new Date()).toISOString());
    setMissedBadge(0);
  }
  async function cleanupStaleRinging() {
    if (!sb() || !me()) return;
    const cutoff = new Date(Date.now() - INCOMING_TIMEOUT_MS).toISOString();
    try {
      await sb().from("calls").update({
        state: "missed",
        ended_at: (/* @__PURE__ */ new Date()).toISOString()
      }).eq("callee_id", me().id).eq("state", "ringing").lt("started_at", cutoff);
    } catch (e) {
    }
  }
  async function restoreCachedCallLog() {
    var _a2, _b, _c, _d, _e, _f;
    try {
      const snap = await ((_b = (_a2 = H()).restoreOfflineSnapshot) == null ? void 0 : _b.call(_a2, "calls"));
      const list = $("#cl-log-list");
      if (!(snap == null ? void 0 : snap.rows) || !list) return false;
      const otherIds = snap.rows.map((r) => r.caller_id === me().id ? r.callee_id : r.caller_id);
      try {
        await ((_d = (_c = H()).getProfiles) == null ? void 0 : _d.call(_c, otherIds));
      } catch (e) {
      }
      list.innerHTML = snap.rows.length ? snap.rows.map(logRowHtml).join("") : `<div class="cl-empty">\u0644\u0627 \u0645\u0643\u0627\u0644\u0645\u0627\u062A \u0628\u0639\u062F \u2014 \u0627\u0636\u063A\u0637 \xAB\u0645\u0643\u0627\u0644\u0645\u0629 \u062C\u062F\u064A\u062F\u0629\xBB<br>\u0623\u0648 \u0627\u062A\u0635\u0644 \u0645\u0646 \u062F\u0627\u062E\u0644 \u0623\u064A \u0645\u062D\u0627\u062F\u062B\u0629 \u{1F4DE}</div>`;
      (_f = (_e = H()).scheduleHydrateCachedMedia) == null ? void 0 : _f.call(_e);
      return true;
    } catch (e) {
      return false;
    }
  }
  function cacheCallLog(rows) {
    var _a2, _b, _c, _d;
    (_b = (_a2 = H()).cacheOfflineSnapshot) == null ? void 0 : _b.call(_a2, "calls", { rows });
    (_d = (_c = H()).cacheMediaUrls) == null ? void 0 : _d.call(_c, rows.map((r) => {
      var _a3, _b2;
      const otherId = r.caller_id === me().id ? r.callee_id : r.caller_id;
      return (_b2 = (_a3 = H().profilesCache) == null ? void 0 : _a3.get(otherId)) == null ? void 0 : _b2.avatar_url;
    }), 60);
  }
  async function loadLog() {
    var _a2, _b, _c, _d, _e, _f, _g, _h, _i;
    const list = $("#cl-log-list");
    if (!list || !sb() || !me()) return;
    if (logLoading) {
      logDirty = true;
      return;
    }
    logLoading = true;
    logDirty = false;
    const hadCached = await restoreCachedCallLog();
    try {
      if (navigator.onLine) await cleanupStaleRinging();
      const { data, error } = await sb().from("calls").select("*").or(`caller_id.eq.${me().id},callee_id.eq.${me().id}`).order("started_at", { ascending: false }).limit(100);
      if (error) throw error;
      const rows = data || [];
      const otherIds = rows.map((r) => r.caller_id === me().id ? r.callee_id : r.caller_id);
      try {
        await ((_b = (_a2 = H()).getProfiles) == null ? void 0 : _b.call(_a2, otherIds));
      } catch (e) {
      }
      markCallsSeen();
      list.innerHTML = rows.length ? rows.map(logRowHtml).join("") : `<div class="cl-empty">\u0644\u0627 \u0645\u0643\u0627\u0644\u0645\u0627\u062A \u0628\u0639\u062F \u2014 \u0627\u0636\u063A\u0637 \xAB\u0645\u0643\u0627\u0644\u0645\u0629 \u062C\u062F\u064A\u062F\u0629\xBB<br>\u0623\u0648 \u0627\u062A\u0635\u0644 \u0645\u0646 \u062F\u0627\u062E\u0644 \u0623\u064A \u0645\u062D\u0627\u062F\u062B\u0629 \u{1F4DE}</div>`;
      cacheCallLog(rows);
      (_d = (_c = H()).setOfflineSyncFailed) == null ? void 0 : _d.call(_c, false);
      (_f = (_e = H()).scheduleHydrateCachedMedia) == null ? void 0 : _f.call(_e);
    } catch (e) {
      console.warn("[calls] load log failed", e);
      (_h = (_g = H()).setOfflineSyncFailed) == null ? void 0 : _h.call(_g, true);
      if (hadCached) return;
      list.innerHTML = `<div class="cl-empty">\u062A\u0639\u0630\u0631 \u062A\u062D\u0645\u064A\u0644 \u0633\u062C\u0644 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A<br>
      <button class="cl-new-btn" id="cl-log-retry" type="button">\u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629</button></div>`;
      (_i = $("#cl-log-retry", list)) == null ? void 0 : _i.addEventListener("click", loadLog);
    } finally {
      logLoading = false;
      if (logDirty && paneVisible()) loadLog();
    }
  }
  function openNewCallModal() {
    var _a2;
    if (!H().openModal) return;
    H().openModal(`
    <h3>\u0645\u0643\u0627\u0644\u0645\u0629 \u062C\u062F\u064A\u062F\u0629</h3>
    <label>\u0627\u0628\u062D\u062B \u0628\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645
      <input type="text" id="cl-user-search" dir="ltr" placeholder="username" autocomplete="off">
    </label>
    <div id="cl-user-results"><div class="cl-empty">\u0627\u0643\u062A\u0628 \u062D\u0631\u0641\u064A\u0646 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644 \u0645\u0646 \u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645</div></div>
    <div class="modal-actions">
      <button class="btn" id="cl-modal-close" type="button">\u0625\u063A\u0644\u0627\u0642</button>
    </div>`);
    (_a2 = $("#cl-modal-close")) == null ? void 0 : _a2.addEventListener("click", () => {
      var _a3, _b;
      return (_b = (_a3 = H()).closeModal) == null ? void 0 : _b.call(_a3);
    });
    const input = $("#cl-user-search");
    const results = $("#cl-user-results");
    input == null ? void 0 : input.focus();
    let debounce = null, searchToken = 0;
    const found = /* @__PURE__ */ new Map();
    results.addEventListener("click", (e) => {
      var _a3, _b;
      const btn = e.target.closest("[data-cl-pick]");
      if (!btn) return;
      const p = found.get(btn.dataset.clUser);
      (_b = (_a3 = H()).closeModal) == null ? void 0 : _b.call(_a3);
      if (p) callUser(p.id, btn.dataset.clPick, p);
    });
    input == null ? void 0 : input.addEventListener("input", () => {
      clearTimeout(debounce);
      const q = input.value.trim().toLowerCase();
      const token = ++searchToken;
      if (q.length < 2) {
        results.innerHTML = `<div class="cl-empty">\u0627\u0643\u062A\u0628 \u062D\u0631\u0641\u064A\u0646 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644 \u0645\u0646 \u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645</div>`;
        return;
      }
      debounce = setTimeout(async () => {
        try {
          const pattern = "%" + q.replace(/\\/g, "\\\\").replace(/[%_]/g, "\\$&") + "%";
          const { data, error } = await sb().from("profiles").select("id,username,display_name,avatar_url").ilike("username", pattern).neq("id", me().id).limit(10);
          if (error) throw error;
          if (token !== searchToken) return;
          found.clear();
          (data || []).forEach((p) => found.set(p.id, p));
          results.innerHTML = (data || []).length ? data.map((p) => `
          <div class="cl-pick-row">
            ${H().avatarHtml ? H().avatarHtml(p) : ""}
            <span class="cl-row-main">
              <b>${esc(nameOf(p))}</b>
              <small dir="ltr">@${esc(p.username || "")}</small>
            </span>
            <span class="cl-pick-btns">
              <button type="button" data-cl-pick="audio" data-cl-user="${esc(p.id)}"
                title="\u0645\u0643\u0627\u0644\u0645\u0629 \u0635\u0648\u062A\u064A\u0629" aria-label="\u0645\u0643\u0627\u0644\u0645\u0629 \u0635\u0648\u062A\u064A\u0629">\u{1F4DE}</button>
              <button type="button" data-cl-pick="video" data-cl-user="${esc(p.id)}"
                title="\u0645\u0643\u0627\u0644\u0645\u0629 \u0645\u0631\u0626\u064A\u0629" aria-label="\u0645\u0643\u0627\u0644\u0645\u0629 \u0645\u0631\u0626\u064A\u0629">\u{1F3A5}</button>
            </span>
          </div>`).join("") : `<div class="cl-empty">\u0644\u0627 \u0645\u0633\u062A\u062E\u062F\u0645 \u0628\u0647\u0630\u0627 \u0627\u0644\u0627\u0633\u0645 \u0628\u0639\u062F</div>`;
        } catch (e) {
          console.warn("[calls] user search failed", e);
          if (token === searchToken) {
            results.innerHTML = `<div class="cl-empty">\u062A\u0639\u0630\u0631 \u0627\u0644\u0628\u062D\u062B \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u062A\u0635\u0627\u0644\u0643 \u0648\u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B</div>`;
          }
        }
      }, 300);
    });
  }
  var GROUP_MAX = 8;
  var gcur = null;
  var gPendingIce = /* @__PURE__ */ new Map();
  function gBusy() {
    return cur && !cur.ended || gcur && !gcur.ended;
  }
  function newGroupCall(fields) {
    return {
      callId: null,
      chatId: null,
      chatName: "",
      kind: "audio",
      starterId: null,
      isStarter: false,
      state: "starting",
      localStream: null,
      peers: /* @__PURE__ */ new Map(),
      participants: /* @__PURE__ */ new Map(),
      ui: null,
      ended: false,
      startedAt: null,
      muted: false,
      camOff: false,
      speakerOn: false,
      audioBlocked: false,
      ringTimer: null,
      timerInt: null,
      levelInt: null,
      dbCh: null,
      verifyPromise: null,
      msgInserted: false,
      ...fields
    };
  }
  var gLive = (g) => gcur === g && !g.ended;
  async function gSignalAll(g, event, payload, exceptId) {
    const ids = /* @__PURE__ */ new Set([
      ...g.peers.keys(),
      ...[...g.participants.values()].filter((p) => p.state === "joined").map((p) => p.user_id)
    ]);
    ids.delete(me().id);
    if (exceptId) ids.delete(exceptId);
    await Promise.allSettled([...ids].map((id) => signal(id, event, { callId: g.callId, from: me().id, ...payload })));
  }
  function gJoinedCount(g) {
    return [...g.participants.values()].filter((p) => p.state === "joined").length;
  }
  function gShowOverlay(g) {
    gRemoveOverlay(g);
    const root = document.createElement("div");
    root.className = "cl-overlay cl-group";
    root.dir = "rtl";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "\u0645\u0643\u0627\u0644\u0645\u0629 \u062C\u0645\u0627\u0639\u064A\u0629");
    root.innerHTML = `
    <div class="cl-g-head">
      <p class="cl-name"></p>
      <div class="cl-status" aria-live="polite"></div>
      <div class="cl-diag" dir="ltr"></div>
      <button class="cl-play-audio cl-hidden" data-gact="playaudio" type="button">\u{1F50A} \u0627\u0636\u063A\u0637 \u0644\u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0635\u0648\u062A</button>
    </div>
    <div class="cl-g-grid"></div>
    <div class="cl-g-parts cl-hidden"></div>
    <div class="cl-controls cl-g-incoming cl-hidden">
      <button class="cl-ctl cl-end" data-gact="decline" title="\u0631\u0641\u0636" aria-label="\u0631\u0641\u0636 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629"><span>\u{1F4DE}</span></button>
      <button class="cl-ctl cl-accept" data-gact="accept" title="\u0627\u0646\u0636\u0645\u0627\u0645" aria-label="\u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0644\u0644\u0645\u0643\u0627\u0644\u0645\u0629">\u{1F4DE}</button>
    </div>
    <div class="cl-controls cl-g-active cl-hidden">
      <button class="cl-ctl" data-gact="mute" title="\u0643\u062A\u0645 \u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646" aria-label="\u0643\u062A\u0645 \u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646">\u{1F399}\uFE0F</button>
      <button class="cl-ctl" data-gact="camera" title="\u0625\u064A\u0642\u0627\u0641 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627" aria-label="\u0625\u064A\u0642\u0627\u0641 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627">\u{1F3A5}</button>
      <button class="cl-ctl" data-gact="speaker" title="\u0645\u0643\u0628\u0631 \u0627\u0644\u0635\u0648\u062A" aria-label="\u0645\u0643\u0628\u0631 \u0627\u0644\u0635\u0648\u062A">\u{1F50A}</button>
      <button class="cl-ctl" data-gact="parts" title="\u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0648\u0646" aria-label="\u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0648\u0646">\u{1F465}</button>
      <button class="cl-ctl cl-end" data-gact="end" title="\u0645\u063A\u0627\u062F\u0631\u0629" aria-label="\u0645\u063A\u0627\u062F\u0631\u0629 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629"><span>\u{1F4DE}</span></button>
    </div>`;
    document.body.appendChild(root);
    g.ui = {
      root,
      name: $(".cl-name", root),
      status: $(".cl-status", root),
      diag: $(".cl-diag", root),
      grid: $(".cl-g-grid", root),
      parts: $(".cl-g-parts", root),
      playAudioBtn: $('[data-gact="playaudio"]', root),
      incomingCtls: $(".cl-g-incoming", root),
      activeCtls: $(".cl-g-active", root),
      muteBtn: $('[data-gact="mute"]', root),
      camBtn: $('[data-gact="camera"]', root),
      speakerBtn: $('[data-gact="speaker"]', root),
      endBtn: $('[data-gact="end"]', root)
    };
    root.addEventListener("click", (e) => {
      if (g.audioBlocked) gPlayAll(g);
      const btn = e.target.closest("[data-gact]");
      if (!btn || g.ended) return;
      const act = btn.dataset.gact;
      if (act === "accept") gAcceptInvite(g);
      else if (act === "decline") gDeclineInvite(g);
      else if (act === "end") gLeave(g);
      else if (act === "mute") gToggleMute(g);
      else if (act === "camera") gToggleCamera(g);
      else if (act === "speaker") gToggleSpeaker(g);
      else if (act === "parts") g.ui.parts.classList.toggle("cl-hidden");
      else if (act === "playaudio") gPlayAll(g);
    });
    gUpdateOverlay(g);
  }
  function gRemoveOverlay(g) {
    var _a2, _b;
    (_b = (_a2 = g.ui) == null ? void 0 : _a2.root) == null ? void 0 : _b.remove();
    g.ui = null;
  }
  function gStatusText(g) {
    const joined = gJoinedCount(g);
    if (g.state === "incoming") return `${kindLabel(g.kind)} \u062C\u0645\u0627\u0639\u064A\u0629 \u0648\u0627\u0631\u062F\u0629\u2026`;
    if (g.state === "joining") return "\u062C\u0627\u0631\u064D \u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645\u2026";
    const dur = g.startedAt ? fmtDur((Date.now() - g.startedAt) / 1e3) : "\u0660\u0660:\u0660\u0660";
    if (joined <= 1) return `\u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0627\u0646\u0636\u0645\u0627\u0645 \u0627\u0644\u0623\u0639\u0636\u0627\u0621\u2026 \xB7 ${dur}`;
    return `${joined} \u0645\u0634\u0627\u0631\u0643\u064A\u0646 \xB7 ${dur}`;
  }
  function gUpdateOverlay(g) {
    if (!g.ui) return;
    g.ui.name.textContent = g.chatName || "\u0645\u0643\u0627\u0644\u0645\u0629 \u062C\u0645\u0627\u0639\u064A\u0629";
    g.ui.status.textContent = gStatusText(g);
    const incoming = g.state === "incoming";
    g.ui.incomingCtls.classList.toggle("cl-hidden", !incoming);
    g.ui.activeCtls.classList.toggle("cl-hidden", incoming);
    g.ui.camBtn.classList.toggle("cl-hidden", g.kind !== "video");
    g.ui.speakerBtn.classList.toggle("cl-on", !!g.speakerOn);
    g.ui.endBtn.title = g.isStarter ? "\u0625\u0646\u0647\u0627\u0621 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0644\u0644\u062C\u0645\u064A\u0639" : "\u0645\u063A\u0627\u062F\u0631\u0629 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629";
    g.ui.playAudioBtn.classList.toggle("cl-hidden", !g.audioBlocked);
    g.ui.diag.textContent = g.state === "active" ? `mesh \xB7 peers:${g.peers.size} \xB7 route:${g.speakerOn ? "speaker" : "earpiece"}` : "";
    gRenderGrid(g);
    gRenderParts(g);
  }
  function gTileHtml(g, userId, profile, isLocal) {
    const name = isLocal ? "\u0623\u0646\u062A" : nameOf(profile, "\u0645\u0634\u0627\u0631\u0643");
    return `<div class="cl-g-tile" data-gtile="${esc(userId)}">
    <video autoplay playsinline muted disablepictureinpicture disableremoteplayback></video>
    ${isLocal ? "" : `<audio autoplay playsinline></audio>`}
    <div class="cl-g-tile-ava">${H().avatarHtml ? H().avatarHtml(profile || { id: userId }) : ""}</div>
    <span class="cl-g-tile-name">${esc(name)}</span>
    <span class="cl-g-tile-mic cl-hidden">\u{1F507}</span>
  </div>`;
  }
  function gRenderGrid(g) {
    var _a2, _b, _c, _d, _e;
    if (!g.ui) return;
    const grid = g.ui.grid;
    const wanted = /* @__PURE__ */ new Map();
    if (g.state !== "incoming") wanted.set(me().id, { profile: me(), local: true });
    for (const p of g.participants.values()) {
      if (p.state === "joined" && p.user_id !== me().id) {
        wanted.set(p.user_id, { profile: p.profile, local: false });
      }
    }
    for (const tile of [...grid.children]) {
      if (!wanted.has(tile.dataset.gtile)) tile.remove();
    }
    for (const [userId, info] of wanted) {
      let tile = grid.querySelector(`[data-gtile="${CSS.escape(userId)}"]`);
      if (!tile) {
        const tmp = document.createElement("div");
        tmp.innerHTML = gTileHtml(g, userId, info.profile, info.local);
        tile = tmp.firstElementChild;
        grid.appendChild(tile);
      }
      const video = $("video", tile);
      const ava = $(".cl-g-tile-ava", tile);
      if (info.local) {
        const hasVideo = g.kind === "video" && !!((_a2 = g.localStream) == null ? void 0 : _a2.getVideoTracks().length) && !g.camOff;
        if (hasVideo && video.srcObject !== g.localStream) {
          video.srcObject = g.localStream;
          (_b = video.play) == null ? void 0 : _b.call(video).catch(() => {
          });
        }
        video.classList.toggle("cl-hidden", !hasVideo);
        ava.classList.toggle("cl-hidden", hasVideo);
        $(".cl-g-tile-mic", tile).classList.toggle("cl-hidden", !g.muted);
      } else {
        const peer = g.peers.get(userId);
        const vTracks = ((_c = peer == null ? void 0 : peer.stream) == null ? void 0 : _c.getVideoTracks()) || [];
        const hasVideo = g.kind === "video" && vTracks.some((t) => t.readyState === "live" && !t.muted);
        if (peer && vTracks.length && video.srcObject !== peer.videoStream) {
          video.srcObject = peer.videoStream;
          (_d = video.play) == null ? void 0 : _d.call(video).catch(() => {
          });
        }
        video.classList.toggle("cl-hidden", !hasVideo);
        ava.classList.toggle("cl-hidden", hasVideo);
        const aTracks = ((_e = peer == null ? void 0 : peer.stream) == null ? void 0 : _e.getAudioTracks()) || [];
        $(".cl-g-tile-mic", tile).classList.toggle(
          "cl-hidden",
          !(aTracks.length && aTracks.every((t) => t.muted || !t.enabled))
        );
      }
    }
    const n = grid.children.length;
    grid.dataset.count = String(Math.min(n, 8));
  }
  function gRenderParts(g) {
    if (!g.ui) return;
    const rows = [...g.participants.values()].sort((a, b) => (a.state === "joined" ? 0 : 1) - (b.state === "joined" ? 0 : 1));
    const label = { joined: "\u0641\u064A \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629", invited: "\u0645\u062F\u0639\u0648\u2026", declined: "\u0631\u0641\u0636", left: "\u063A\u0627\u062F\u0631" };
    g.ui.parts.innerHTML = `<b>\u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0648\u0646 (${gJoinedCount(g)}/${GROUP_MAX})</b>` + rows.map((p) => `
    <div class="cl-g-part">
      ${H().avatarHtml ? H().avatarHtml(p.profile || { id: p.user_id }) : ""}
      <span>${esc(p.user_id === me().id ? "\u0623\u0646\u062A" : nameOf(p.profile, "\u0645\u0634\u0627\u0631\u0643"))}${p.user_id === g.starterId ? " \xB7 \u0627\u0644\u0645\u0646\u0634\u0626" : ""}</span>
      <small>${label[p.state] || p.state}</small>
    </div>`).join("");
  }
  function gPlayAll(g) {
    var _a2;
    let blocked = false;
    for (const peer of g.peers.values()) {
      const el = peer.audioEl;
      if (!el) continue;
      const p = (_a2 = el.play) == null ? void 0 : _a2.call(el);
      if (p == null ? void 0 : p.catch) p.catch(() => {
        blocked = true;
        g.audioBlocked = true;
        gUpdateOverlay(g);
      });
    }
    if (!blocked) g.audioBlocked = false;
  }
  function gStartLevels(g) {
    clearInterval(g.levelInt);
    g.levelInt = setInterval(() => {
      var _a2;
      if (!gLive(g) || !g.ui) return;
      let bestId = null, bestLevel = 0.08;
      for (const [userId, peer] of g.peers) {
        const level = ((_a2 = peer.level) == null ? void 0 : _a2.call(peer)) || 0;
        if (level > bestLevel) {
          bestLevel = level;
          bestId = userId;
        }
      }
      for (const tile of g.ui.grid.children) {
        tile.classList.toggle("cl-speaking", tile.dataset.gtile === bestId);
      }
    }, 300);
  }
  function gAttachAnalyser(peer) {
    var _a2;
    try {
      const ctx = ringCtx || new (window.AudioContext || window.webkitAudioContext)();
      ringCtx = ctx;
      (_a2 = ctx.resume) == null ? void 0 : _a2.call(ctx).catch(() => {
      });
      const src = ctx.createMediaStreamSource(peer.audioStream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);
      peer.level = () => {
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        return Math.sqrt(sum / buf.length);
      };
    } catch (e) {
    }
  }
  function gCreatePeer(g, userId) {
    var _a2;
    let peer = g.peers.get(userId);
    if (peer && !peer.closed) return peer;
    const pc = new RTCPeerConnection({
      iceServers: ICE_SERVERS,
      bundlePolicy: "max-bundle",
      rtcpMuxPolicy: "require",
      iceTransportPolicy: "all"
    });
    peer = {
      userId,
      pc,
      closed: false,
      remoteSet: false,
      iceQueue: [],
      stream: new MediaStream(),
      videoStream: new MediaStream(),
      audioStream: new MediaStream(),
      audioEl: null,
      level: null,
      disconnectTimer: null
    };
    const pending = gPendingIce.get(g.callId + ":" + userId);
    if (pending == null ? void 0 : pending.length) {
      peer.iceQueue.push(...pending);
      gPendingIce.delete(g.callId + ":" + userId);
    }
    g.peers.set(userId, peer);
    (_a2 = g.localStream) == null ? void 0 : _a2.getTracks().forEach((t) => pc.addTrack(t, g.localStream));
    tuneSenders(peer);
    pc.onicecandidate = (e) => {
      if (e.candidate && gLive(g)) {
        signal(userId, "g-ice", {
          callId: g.callId,
          from: me().id,
          candidate: e.candidate.toJSON()
        });
      }
    };
    pc.ontrack = (e) => {
      var _a3, _b, _c, _d;
      const tracks = ((_b = (_a3 = e.streams) == null ? void 0 : _a3[0]) == null ? void 0 : _b.getTracks()) || [e.track];
      tracks.forEach((t) => {
        const target = t.kind === "video" ? peer.videoStream : peer.audioStream;
        if (!peer.stream.getTracks().some((x) => x.id === t.id)) peer.stream.addTrack(t);
        if (!target.getTracks().some((x) => x.id === t.id)) target.addTrack(t);
        t.onmute = t.onunmute = t.onended = () => {
          if (gLive(g)) gUpdateOverlay(g);
        };
      });
      tuneReceivers(peer);
      gRenderGrid(g);
      const tile = (_c = g.ui) == null ? void 0 : _c.grid.querySelector(`[data-gtile="${CSS.escape(userId)}"]`);
      const audioEl = tile ? $("audio", tile) : null;
      if (audioEl && peer.audioStream.getAudioTracks().length) {
        peer.audioEl = audioEl;
        if (audioEl.srcObject !== peer.audioStream) audioEl.srcObject = peer.audioStream;
        audioEl.volume = 1;
        audioEl.muted = false;
        const p = (_d = audioEl.play) == null ? void 0 : _d.call(audioEl);
        if (p == null ? void 0 : p.catch) p.catch(() => {
          g.audioBlocked = true;
          gUpdateOverlay(g);
        });
        if (!peer.level) gAttachAnalyser(peer);
      }
      gUpdateOverlay(g);
    };
    pc.onconnectionstatechange = () => {
      if (!gLive(g) || peer.closed) return;
      const s = pc.connectionState;
      if (s === "connected") {
        clearTimeout(peer.disconnectTimer);
      } else if (s === "failed") {
        gDropPeer(g, userId, "\u062A\u0639\u0630\u0631 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u0623\u062D\u062F \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u064A\u0646 \u2014 \u0642\u062F \u062A\u0645\u0646\u0639 \u0634\u0628\u0643\u062A\u0647 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A \u0627\u0644\u0645\u0628\u0627\u0634\u0631\u0629");
      } else if (s === "disconnected") {
        clearTimeout(peer.disconnectTimer);
        peer.disconnectTimer = setTimeout(() => {
          if (gLive(g) && ["disconnected", "failed"].includes(pc.connectionState)) {
            gDropPeer(g, userId, "\u0627\u0646\u0642\u0637\u0639 \u0627\u062A\u0635\u0627\u0644 \u0623\u062D\u062F \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u064A\u0646");
          }
        }, DISCONNECT_GRACE_MS);
      }
    };
    return peer;
  }
  function gDropPeer(g, userId, toastText) {
    const peer = g.peers.get(userId);
    if (peer) {
      peer.closed = true;
      clearTimeout(peer.disconnectTimer);
      try {
        peer.pc.close();
      } catch (e) {
      }
      g.peers.delete(userId);
    }
    const p = g.participants.get(userId);
    if (p && p.state === "joined") p.state = "left";
    if (toastText) toast(toastText);
    if (gLive(g)) gUpdateOverlay(g);
  }
  async function gFlushIce(peer) {
    const queued = peer.iceQueue.splice(0);
    for (const cand of queued) {
      try {
        await peer.pc.addIceCandidate(new RTCIceCandidate(cand));
      } catch (e) {
      }
    }
  }
  async function gOfferTo(g, userId) {
    const peer = gCreatePeer(g, userId);
    try {
      const offer = await peer.pc.createOffer();
      await peer.pc.setLocalDescription({ type: offer.type, sdp: tuneOpusSdp(offer.sdp) });
      if (!gLive(g)) return;
      await signal(userId, "g-offer", {
        callId: g.callId,
        from: me().id,
        fromName: nameOf(me()),
        sdp: { type: peer.pc.localDescription.type, sdp: peer.pc.localDescription.sdp }
      });
    } catch (e) {
      console.warn("[group-calls] offer failed", e);
      gDropPeer(g, userId);
    }
  }
  async function gOnJoin(payload) {
    var _a2, _b, _c;
    const g = gcur;
    if (!g || g.ended || (payload == null ? void 0 : payload.callId) !== g.callId || !payload.from) return;
    if (g.state !== "active") return;
    if (gJoinedCount(g) > GROUP_MAX) return;
    const p = g.participants.get(payload.from) || { user_id: payload.from };
    p.state = "joined";
    g.participants.set(payload.from, p);
    try {
      await ((_b = (_a2 = H()).getProfiles) == null ? void 0 : _b.call(_a2, [payload.from]));
      p.profile = ((_c = H().profilesCache) == null ? void 0 : _c.get(payload.from)) || p.profile;
    } catch (e) {
    }
    stopRing();
    gUpdateOverlay(g);
    if (payload.from !== me().id) gOfferTo(g, payload.from);
  }
  async function gOnOffer(payload) {
    const g = gcur;
    if (!g || g.ended || (payload == null ? void 0 : payload.callId) !== g.callId || !payload.from || !payload.sdp) return;
    if (g.state !== "active" && g.state !== "joining") return;
    const peer = gCreatePeer(g, payload.from);
    try {
      await peer.pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
      peer.remoteSet = true;
      await gFlushIce(peer);
      const answer = await peer.pc.createAnswer();
      await peer.pc.setLocalDescription({ type: answer.type, sdp: tuneOpusSdp(answer.sdp) });
      if (!gLive(g)) return;
      await signal(payload.from, "g-answer", {
        callId: g.callId,
        from: me().id,
        sdp: { type: peer.pc.localDescription.type, sdp: peer.pc.localDescription.sdp }
      });
      const p = g.participants.get(payload.from) || { user_id: payload.from };
      p.state = "joined";
      g.participants.set(payload.from, p);
      stopRing();
      gUpdateOverlay(g);
    } catch (e) {
      console.warn("[group-calls] answer failed", e);
      gDropPeer(g, payload.from);
    }
  }
  async function gOnAnswer(payload) {
    const g = gcur;
    if (!g || g.ended || (payload == null ? void 0 : payload.callId) !== g.callId || !payload.from || !payload.sdp) return;
    const peer = g.peers.get(payload.from);
    if (!peer || peer.remoteSet) return;
    try {
      await peer.pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
      peer.remoteSet = true;
      await gFlushIce(peer);
    } catch (e) {
      console.warn("[group-calls] setRemoteDescription failed", e);
      gDropPeer(g, payload.from);
    }
  }
  async function gOnIce(payload) {
    if (!(payload == null ? void 0 : payload.callId) || !payload.from || !payload.candidate) return;
    const g = gcur;
    const peer = g && !g.ended && g.callId === payload.callId ? g.peers.get(payload.from) : null;
    if (peer) {
      if (peer.remoteSet) {
        try {
          await peer.pc.addIceCandidate(new RTCIceCandidate(payload.candidate));
        } catch (e) {
        }
      } else {
        peer.iceQueue.push(payload.candidate);
      }
      return;
    }
    const key = payload.callId + ":" + payload.from;
    const buf = gPendingIce.get(key) || [];
    if (buf.length < 50) buf.push(payload.candidate);
    gPendingIce.set(key, buf);
    setTimeout(() => gPendingIce.delete(key), 6e4);
  }
  function gOnLeave(payload) {
    const g = gcur;
    if (!g || g.ended || (payload == null ? void 0 : payload.callId) !== g.callId || !payload.from) return;
    gDropPeer(g, payload.from);
  }
  function gOnDecline(payload) {
    const g = gcur;
    if (!g || g.ended || (payload == null ? void 0 : payload.callId) !== g.callId || !payload.from) return;
    const p = g.participants.get(payload.from);
    if (p && p.state !== "joined") p.state = "declined";
    gUpdateOverlay(g);
  }
  function gOnEnd(payload) {
    const g = gcur;
    if (!g || g.ended || (payload == null ? void 0 : payload.callId) !== g.callId) return;
    gFinish(g, { toastText: "\u0623\u0646\u0647\u0649 \u0645\u0646\u0634\u0626 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u062C\u0645\u0627\u0639\u064A\u0629" });
  }
  function gSubscribeDb(g) {
    try {
      if (g.dbCh) sb().removeChannel(g.dbCh);
    } catch (e) {
    }
    g.dbCh = sb().channel("group-call-" + g.callId).on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "group_call_participants",
        filter: "call_id=eq." + g.callId
      },
      async ({ new: row }) => {
        var _a2, _b, _c;
        if (!gLive(g) || !(row == null ? void 0 : row.user_id)) return;
        const p = g.participants.get(row.user_id) || { user_id: row.user_id };
        p.state = row.state;
        g.participants.set(row.user_id, p);
        try {
          await ((_b = (_a2 = H()).getProfiles) == null ? void 0 : _b.call(_a2, [row.user_id]));
          p.profile = ((_c = H().profilesCache) == null ? void 0 : _c.get(row.user_id)) || p.profile;
        } catch (e) {
        }
        if (row.state === "left" && row.user_id !== me().id) {
          const peer = g.peers.get(row.user_id);
          if (peer) {
            peer.closed = true;
            try {
              peer.pc.close();
            } catch (e) {
            }
            g.peers.delete(row.user_id);
          }
        }
        gUpdateOverlay(g);
      }
    ).on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "group_calls",
        filter: "id=eq." + g.callId
      },
      ({ new: row }) => {
        if (gLive(g) && (row == null ? void 0 : row.state) === "ended" && !g.isStarter) {
          gFinish(g, { toastText: "\u0627\u0646\u062A\u0647\u062A \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u062C\u0645\u0627\u0639\u064A\u0629" });
        }
      }
    ).subscribe();
  }
  async function gLoadParticipants(g) {
    var _a2, _b, _c;
    const { data } = await sb().from("group_call_participants").select("user_id,state").eq("call_id", g.callId);
    const rows = data || [];
    try {
      await ((_b = (_a2 = H()).getProfiles) == null ? void 0 : _b.call(_a2, rows.map((r) => r.user_id)));
    } catch (e) {
    }
    for (const r of rows) {
      g.participants.set(r.user_id, {
        user_id: r.user_id,
        state: r.state,
        profile: (_c = H().profilesCache) == null ? void 0 : _c.get(r.user_id)
      });
    }
    return rows;
  }
  async function gEnterMesh(g) {
    g.state = "active";
    g.startedAt = g.startedAt || Date.now();
    gSubscribeDb(g);
    gShowOverlay(g);
    clearInterval(g.timerInt);
    g.timerInt = setInterval(() => {
      if (gLive(g) && g.ui) g.ui.status.textContent = gStatusText(g);
    }, 500);
    gStartLevels(g);
    const others = [...g.participants.values()].filter((p) => p.state === "joined" && p.user_id !== me().id);
    await Promise.allSettled(others.map((p) => signal(p.user_id, "g-join", { callId: g.callId, from: me().id })));
    gUpdateOverlay(g);
  }
  async function startGroupCall(entry, kind) {
    if (!sb() || !me()) {
      toast("\u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0623\u0648\u0644\u0627\u064B");
      return;
    }
    if (gBusy()) {
      toast("\u0623\u0646\u062A \u0641\u064A \u0645\u0643\u0627\u0644\u0645\u0629 \u0628\u0627\u0644\u0641\u0639\u0644");
      return;
    }
    const chat = entry.chat;
    const others = (entry.others || []).map((o) => o.user_id).filter(Boolean);
    if (!others.length) {
      toast("\u0644\u0627 \u0623\u0639\u0636\u0627\u0621 \u0622\u062E\u0631\u064A\u0646 \u0641\u064A \u0647\u0630\u0647 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629 \u0628\u0639\u062F");
      return;
    }
    if (others.length + 1 > GROUP_MAX) {
      toast(`\u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u062C\u0645\u0627\u0639\u064A\u0629 \u062A\u0633\u062A\u0648\u0639\u0628 ${GROUP_MAX} \u0645\u0634\u0627\u0631\u0643\u064A\u0646 \u0643\u062D\u062F \u0623\u0642\u0635\u0649 \u2014 \u0623\u0648\u0644 ${GROUP_MAX} \u064A\u0646\u0636\u0645\u0648\u0646`);
    }
    const g = newGroupCall({
      chatId: chat.id,
      chatName: H().chatTitle ? H().chatTitle(entry) : chat.name || "\u0645\u062C\u0645\u0648\u0639\u0629",
      kind,
      starterId: me().id,
      isStarter: true,
      state: "joining"
    });
    gcur = g;
    g.speakerOn = defaultSpeaker(kind);
    nativeCallAudio(g.speakerOn);
    gShowOverlay(g);
    const media = await acquireMedia(kind);
    if (!gLive(g)) {
      stopStream(media == null ? void 0 : media.stream);
      return;
    }
    if (!media) {
      gFinish(g, {});
      return;
    }
    g.localStream = media.stream;
    g.kind = media.kind;
    g.speakerOn = defaultSpeaker(g.kind);
    nativeCallAudio(g.speakerOn);
    try {
      const { data, error } = await sb().from("group_calls").insert({
        chat_id: chat.id,
        starter_id: me().id,
        kind: g.kind,
        state: "ringing"
      }).select().single();
      if (error) throw error;
      g.callId = data.id;
      const rows = [
        { call_id: g.callId, user_id: me().id, state: "joined", joined_at: (/* @__PURE__ */ new Date()).toISOString() },
        ...others.map((id) => ({ call_id: g.callId, user_id: id, state: "invited" }))
      ];
      const { error: pErr } = await sb().from("group_call_participants").insert(rows);
      if (pErr) throw pErr;
    } catch (e) {
      console.warn("[group-calls] create failed", e);
      if (gLive(g)) gFinish(g, { toastText: "\u062A\u0639\u0630\u0631 \u0628\u062F\u0621 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u062C\u0645\u0627\u0639\u064A\u0629 \u2014 \u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B" });
      return;
    }
    if (!gLive(g)) return;
    await gLoadParticipants(g);
    await Promise.allSettled(others.map((id) => signal(id, "g-invite", {
      callId: g.callId,
      from: me().id,
      fromName: nameOf(me()),
      chatId: chat.id,
      chatName: g.chatName,
      kind: g.kind
    })));
    startRing(false);
    await gEnterMesh(g);
    try {
      await sb().from("group_calls").update({ state: "active" }).eq("id", g.callId);
    } catch (e) {
    }
  }
  async function joinGroupCall(info) {
    if (!sb() || !me()) {
      toast("\u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0623\u0648\u0644\u0627\u064B");
      return;
    }
    if (gBusy()) {
      toast("\u0623\u0646\u062A \u0641\u064A \u0645\u0643\u0627\u0644\u0645\u0629 \u0628\u0627\u0644\u0641\u0639\u0644");
      return;
    }
    const g = newGroupCall({
      callId: info.callId,
      chatId: info.chatId,
      chatName: info.chatName || "\u0645\u0643\u0627\u0644\u0645\u0629 \u062C\u0645\u0627\u0639\u064A\u0629",
      kind: info.kind === "video" ? "video" : "audio",
      starterId: info.starterId,
      isStarter: info.starterId === me().id,
      state: "joining"
    });
    gcur = g;
    g.speakerOn = defaultSpeaker(g.kind);
    nativeCallAudio(g.speakerOn);
    gShowOverlay(g);
    try {
      const { data: row, error } = await sb().from("group_calls").select("id,chat_id,starter_id,kind,state,started_at").eq("id", g.callId).maybeSingle();
      if (error || !row || row.state === "ended") {
        gFinish(g, { toastText: "\u0647\u0630\u0647 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u062C\u0645\u0627\u0639\u064A\u0629 \u0627\u0646\u062A\u0647\u062A" });
        return;
      }
      g.chatId = row.chat_id;
      g.starterId = row.starter_id;
      g.isStarter = row.starter_id === me().id;
      g.kind = row.kind;
      const rows = await gLoadParticipants(g);
      const joined = rows.filter((r) => r.state === "joined" && r.user_id !== me().id);
      if (joined.length >= GROUP_MAX) {
        gFinish(g, { toastText: `\u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0645\u0645\u062A\u0644\u0626\u0629 (${GROUP_MAX} \u0645\u0634\u0627\u0631\u0643\u064A\u0646 \u0643\u062D\u062F \u0623\u0642\u0635\u0649)` });
        return;
      }
    } catch (e) {
      console.warn("[group-calls] join verify failed", e);
      if (gLive(g)) gFinish(g, { toastText: "\u062A\u0639\u0630\u0631 \u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0644\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u062C\u0645\u0627\u0639\u064A\u0629" });
      return;
    }
    if (!gLive(g)) return;
    const media = await acquireMedia(g.kind);
    if (!gLive(g)) {
      stopStream(media == null ? void 0 : media.stream);
      return;
    }
    if (!media) {
      try {
        await sb().from("group_call_participants").upsert({ call_id: g.callId, user_id: me().id, state: "declined" });
      } catch (e) {
      }
      gFinish(g, {});
      return;
    }
    g.localStream = media.stream;
    g.kind = media.kind;
    g.speakerOn = defaultSpeaker(g.kind);
    nativeCallAudio(g.speakerOn);
    try {
      const { error } = await sb().from("group_call_participants").upsert({
        call_id: g.callId,
        user_id: me().id,
        state: "joined",
        joined_at: (/* @__PURE__ */ new Date()).toISOString(),
        left_at: null
      });
      if (error) throw error;
    } catch (e) {
      console.warn("[group-calls] join row failed", e);
      if (gLive(g)) gFinish(g, { toastText: "\u062A\u0639\u0630\u0631 \u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u2014 \u0644\u0633\u062A \u0639\u0636\u0648\u0627\u064B \u0641\u064A \u0647\u0630\u0647 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629" });
      return;
    }
    if (!gLive(g)) return;
    await gLoadParticipants(g);
    stopRing();
    await gEnterMesh(g);
  }
  function gOnInvite(payload) {
    var _a2, _b, _c;
    if (!(payload == null ? void 0 : payload.callId) || !payload.from || payload.from === ((_a2 = me()) == null ? void 0 : _a2.id)) return;
    if (gBusy()) {
      if (!gcur || gcur.callId !== payload.callId) {
        signal(payload.from, "g-decline", { callId: payload.callId, from: me().id });
      }
      return;
    }
    const g = newGroupCall({
      callId: payload.callId,
      chatId: payload.chatId,
      chatName: payload.chatName || "\u0645\u0643\u0627\u0644\u0645\u0629 \u062C\u0645\u0627\u0639\u064A\u0629",
      kind: payload.kind === "video" ? "video" : "audio",
      starterId: payload.from,
      state: "incoming"
    });
    gcur = g;
    gShowOverlay(g);
    let gNativeRinging = false;
    try {
      gNativeRinging = !!((_c = (_b = window.HadrahPush) == null ? void 0 : _b.isIncomingRinging) == null ? void 0 : _c.call(_b, g.callId));
    } catch (e) {
    }
    if (!gNativeRinging) startRing(true, payload.from);
    g.ringTimer = setTimeout(() => {
      if (gLive(g) && g.state === "incoming") {
        gFinish(g, { toastText: "\u0645\u0643\u0627\u0644\u0645\u0629 \u062C\u0645\u0627\u0639\u064A\u0629 \u0641\u0627\u0626\u062A\u0629 \u2014 \u064A\u0645\u0643\u0646\u0643 \u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0645\u0646 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629 \u0645\u0627 \u062F\u0627\u0645\u062A \u0642\u0627\u0626\u0645\u0629" });
      }
    }, INCOMING_TIMEOUT_MS);
    g.verifyPromise = (async () => {
      try {
        const { data: row, error } = await sb().from("group_calls").select("id,chat_id,starter_id,kind,state").eq("id", g.callId).maybeSingle();
        if (!gLive(g)) return false;
        if (error || !row || row.starter_id !== payload.from || row.state === "ended") {
          gFinish(g, { toastText: "\u0648\u0635\u0644\u062A \u062F\u0639\u0648\u0629 \u0645\u0643\u0627\u0644\u0645\u0629 \u062A\u0639\u0630\u0631 \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646\u0647\u0627 \u0641\u0631\u0641\u0636\u0646\u0627\u0647\u0627" });
          return false;
        }
        g.chatId = row.chat_id;
        g.kind = row.kind;
        gUpdateOverlay(g);
        return true;
      } catch (e) {
        if (gLive(g)) gFinish(g, { toastText: "\u062A\u0639\u0630\u0631 \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u062F\u0639\u0648\u0629 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0641\u0631\u0641\u0636\u0646\u0627\u0647\u0627" });
        return false;
      }
    })();
  }
  async function gAcceptInvite(g) {
    if (!gLive(g) || g.state !== "incoming") return;
    if (g.verifyPromise && !await g.verifyPromise) return;
    if (!gLive(g) || g.state !== "incoming") return;
    clearTimeout(g.ringTimer);
    stopRing();
    const info = {
      callId: g.callId,
      chatId: g.chatId,
      chatName: g.chatName,
      kind: g.kind,
      starterId: g.starterId
    };
    g.ended = true;
    if (gcur === g) gcur = null;
    gRemoveOverlay(g);
    joinGroupCall(info);
  }
  async function gDeclineInvite(g) {
    if (!gLive(g)) return;
    const callId = g.callId, starterId = g.starterId;
    try {
      await sb().from("group_call_participants").upsert({ call_id: callId, user_id: me().id, state: "declined" });
    } catch (e) {
    }
    signal(starterId, "g-decline", { callId, from: me().id });
    gFinish(g, { toastText: "\u0631\u0641\u0636\u062A \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u062C\u0645\u0627\u0639\u064A\u0629" });
  }
  async function gLeave(g) {
    if (!gLive(g)) return;
    if (g.state === "incoming") return gDeclineInvite(g);
    const durationSec = g.startedAt ? Math.max(0, Math.round((Date.now() - g.startedAt) / 1e3)) : 0;
    const wasStarter = g.isStarter;
    const callId = g.callId, chatId = g.chatId;
    if (wasStarter) {
      await gSignalAll(g, "g-end", {});
      try {
        await sb().from("group_calls").update({
          state: "ended",
          ended_at: (/* @__PURE__ */ new Date()).toISOString()
        }).eq("id", callId);
      } catch (e) {
      }
      if (chatId && !g.msgInserted) {
        g.msgInserted = true;
        try {
          await sb().from("messages").insert({
            chat_id: chatId,
            sender_id: me().id,
            kind: "call",
            body: `${kindIcon(g.kind)} \u0645\u0643\u0627\u0644\u0645\u0629 \u062C\u0645\u0627\u0639\u064A\u0629 \xB7 ${fmtDur(durationSec)}`
          });
        } catch (e) {
        }
      }
      gFinish(g, { toastText: "\u0627\u0646\u062A\u0647\u062A \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u062C\u0645\u0627\u0639\u064A\u0629" });
    } else {
      await gSignalAll(g, "g-leave", {});
      try {
        await sb().from("group_call_participants").update({
          state: "left",
          left_at: (/* @__PURE__ */ new Date()).toISOString()
        }).eq("call_id", callId).eq("user_id", me().id);
      } catch (e) {
      }
      gFinish(g, { toastText: "\u063A\u0627\u062F\u0631\u062A \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u062C\u0645\u0627\u0639\u064A\u0629" });
    }
  }
  function gFinish(g, { toastText = null } = {}) {
    var _a2, _b;
    if (!g || g.ended) return;
    g.ended = true;
    if (gcur === g) gcur = null;
    clearTimeout(g.ringTimer);
    clearInterval(g.timerInt);
    clearInterval(g.levelInt);
    stopRing();
    try {
      (_b = (_a2 = window.HadrahPush) == null ? void 0 : _a2.stopIncomingCall) == null ? void 0 : _b.call(_a2, g.callId || "");
    } catch (e) {
    }
    stopStream(g.localStream);
    g.localStream = null;
    nativeCallAudioEnd();
    for (const peer of g.peers.values()) {
      peer.closed = true;
      clearTimeout(peer.disconnectTimer);
      try {
        peer.pc.close();
      } catch (e) {
      }
    }
    g.peers.clear();
    try {
      if (g.dbCh) sb().removeChannel(g.dbCh);
    } catch (e) {
    }
    g.dbCh = null;
    gRemoveOverlay(g);
    if (toastText) toast(toastText);
  }
  function gToggleMute(g) {
    var _a2;
    const track = (_a2 = g.localStream) == null ? void 0 : _a2.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    g.muted = !track.enabled;
    g.ui.muteBtn.textContent = g.muted ? "\u{1F507}" : "\u{1F399}\uFE0F";
    g.ui.muteBtn.classList.toggle("cl-on", g.muted);
    gUpdateOverlay(g);
  }
  function gToggleCamera(g) {
    var _a2;
    const track = (_a2 = g.localStream) == null ? void 0 : _a2.getVideoTracks()[0];
    if (!track) {
      toast("\u0644\u0627 \u062A\u0648\u062C\u062F \u0643\u0627\u0645\u064A\u0631\u0627 \u0645\u0634\u063A\u0651\u0644\u0629 \u0641\u064A \u0647\u0630\u0647 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629");
      return;
    }
    track.enabled = !track.enabled;
    g.camOff = !track.enabled;
    g.ui.camBtn.textContent = g.camOff ? "\u{1F6AB}" : "\u{1F3A5}";
    g.ui.camBtn.classList.toggle("cl-off", g.camOff);
    gUpdateOverlay(g);
  }
  async function gToggleSpeaker(g) {
    g.speakerOn = !g.speakerOn;
    if (nativeCallAudio(g.speakerOn)) {
      gUpdateOverlay(g);
      toast(g.speakerOn ? "\u0645\u0643\u0628\u0631 \u0627\u0644\u0635\u0648\u062A: \u064A\u0639\u0645\u0644" : "\u0633\u0645\u0627\u0639\u0629 \u0627\u0644\u0623\u0630\u0646");
      return;
    }
    g.speakerOn = !g.speakerOn;
    gUpdateOverlay(g);
    toast("\u0645\u0643\u0628\u0631 \u0627\u0644\u0635\u0648\u062A \u064A\u064F\u062F\u0627\u0631 \u0645\u0646 \u0623\u0632\u0631\u0627\u0631 \u0627\u0644\u062C\u0647\u0627\u0632 \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0645\u062A\u0635\u0641\u062D");
  }
  async function groupCallFromChat(entry, kind) {
    if (gBusy()) {
      toast("\u0623\u0646\u062A \u0641\u064A \u0645\u0643\u0627\u0644\u0645\u0629 \u0628\u0627\u0644\u0641\u0639\u0644");
      return;
    }
    try {
      const { data } = await sb().from("group_calls").select("id,chat_id,starter_id,kind,state,started_at").eq("chat_id", entry.chat.id).in("state", ["ringing", "active"]).order("started_at", { ascending: false }).limit(1);
      const active = (data || []).find((r) => Date.now() - new Date(r.started_at).getTime() < 4 * 36e5);
      if (active) {
        toast("\u062A\u0648\u062C\u062F \u0645\u0643\u0627\u0644\u0645\u0629 \u062C\u0645\u0627\u0639\u064A\u0629 \u0642\u0627\u0626\u0645\u0629 \u2014 \u062C\u0627\u0631\u064D \u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645");
        joinGroupCall({
          callId: active.id,
          chatId: active.chat_id,
          chatName: H().chatTitle ? H().chatTitle(entry) : entry.chat.name,
          kind: active.kind,
          starterId: active.starter_id
        });
        return;
      }
    } catch (e) {
    }
    startGroupCall(entry, kind);
  }
  function subscribeCallRows() {
    let debounce = null;
    sb().channel("calls-db-" + me().id).on(
      "postgres_changes",
      { event: "*", schema: "public", table: "calls" },
      (payload) => {
        const row = payload.new || {};
        if (payload.eventType === "INSERT" && row.state === "ringing" && row.callee_id === me().id) {
          recoverIncomingCall(row.id);
        }
        clearTimeout(debounce);
        debounce = setTimeout(() => {
          refreshLogIfVisible();
          refreshMissedBadge(false);
        }, 400);
      }
    ).subscribe();
  }
  async function recoverIncomingCall(callId, action = "", type = "call", chatId = "") {
    if (!sb() || !me()) return;
    if (type === "group_call") return recoverGroupCall(callId, action, chatId);
    if (cur && !cur.ended && cur.callId === callId && cur.state === "incoming") {
      if (action === "accept") acceptCall(cur);
      else if (action === "decline") declineCall(cur);
      else if (action === "chat") enterChatWhileRinging(cur);
      return;
    }
    if (cur && !cur.ended || typeof gcur !== "undefined" && gcur && !gcur.ended) return;
    try {
      await cleanupStaleRinging();
      let q = sb().from("calls").select("*").eq("callee_id", me().id).eq("state", "ringing").order("started_at", { ascending: false }).limit(1);
      if (callId) q = sb().from("calls").select("*").eq("id", callId).limit(1);
      const { data, error } = await q;
      if (error) throw error;
      const row = data == null ? void 0 : data[0];
      if (!row || row.callee_id !== me().id) return;
      const age = Date.now() - new Date(row.started_at).getTime();
      if (row.state !== "ringing" || !(age >= 0) || age > INCOMING_TIMEOUT_MS || !row.offer_sdp) {
        if (row.state === "ringing") {
          try {
            await sb().from("calls").update({
              state: "missed",
              ended_at: (/* @__PURE__ */ new Date()).toISOString()
            }).eq("id", row.id);
          } catch (e) {
          }
          if (callId) toast("\u0627\u0646\u062A\u0647\u062A \u0647\u0630\u0647 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u2014 \u062A\u062C\u062F\u0647\u0627 \u0641\u0627\u0626\u062A\u0629 \u0641\u064A \u062A\u0628\u0648\u064A\u0628 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0627\u062A");
          refreshMissedBadge(false);
          refreshLogIfVisible();
        }
        return;
      }
      onOffer({
        callId: row.id,
        from: row.caller_id,
        kind: row.kind,
        sdp: row.offer_sdp,
        chatId: row.chat_id || chatId || null
      });
      if (cur && cur.callId === row.id && cur.state === "incoming") {
        if (action === "accept") acceptCall(cur);
        else if (action === "decline") declineCall(cur);
        else if (action === "chat") enterChatWhileRinging(cur);
      }
    } catch (e) {
      console.warn("[calls] recover failed", e);
    }
  }
  async function recoverGroupCall(callId, action = "", chatId = "") {
    var _a2, _b, _c, _d, _e, _f;
    if (!callId || !sb() || !me()) return;
    if (gcur && !gcur.ended && gcur.callId === callId && gcur.state === "incoming") {
      if (action === "accept") gAcceptInvite(gcur);
      else if (action === "decline") gDeclineInvite(gcur);
      else if (action === "chat" && chatId) (_b = (_a2 = H()).openChat) == null ? void 0 : _b.call(_a2, chatId);
      return;
    }
    if (gBusy()) return;
    try {
      const { data: row } = await sb().from("group_calls").select("id,chat_id,starter_id,kind,state,started_at").eq("id", callId).maybeSingle();
      if (!row || row.state === "ended") {
        toast("\u0627\u0646\u062A\u0647\u062A \u0647\u0630\u0647 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u062C\u0645\u0627\u0639\u064A\u0629");
        return;
      }
      const age = Date.now() - new Date(row.started_at).getTime();
      if (row.state === "ringing" && age > INCOMING_TIMEOUT_MS) {
        toast("\u0627\u0646\u062A\u0647\u062A \u0645\u0647\u0644\u0629 \u0631\u0646\u064A\u0646 \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u062C\u0645\u0627\u0639\u064A\u0629 \u2014 \u064A\u0645\u0643\u0646\u0643 \u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0645\u0646 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629 \u0645\u0627 \u062F\u0627\u0645\u062A \u0642\u0627\u0626\u0645\u0629");
        if (action === "chat" && row.chat_id) (_d = (_c = H()).openChat) == null ? void 0 : _d.call(_c, row.chat_id);
        return;
      }
      if (action === "decline") {
        try {
          await sb().from("group_call_participants").upsert({
            call_id: row.id,
            user_id: me().id,
            state: "declined"
          });
        } catch (e) {
        }
        signal(row.starter_id, "g-decline", { callId: row.id, from: me().id });
        toast("\u0631\u0641\u0636\u062A \u0627\u0644\u0645\u0643\u0627\u0644\u0645\u0629 \u0627\u0644\u062C\u0645\u0627\u0639\u064A\u0629");
        return;
      }
      if (action === "chat") {
        if (row.chat_id) (_f = (_e = H()).openChat) == null ? void 0 : _f.call(_e, row.chat_id);
        return;
      }
      if (action === "accept") {
        joinGroupCall({
          callId: row.id,
          chatId: row.chat_id,
          kind: row.kind,
          starterId: row.starter_id
        });
        return;
      }
      gOnInvite({
        callId: row.id,
        chatId: row.chat_id,
        kind: row.kind,
        from: row.starter_id
      });
    } catch (e) {
      console.warn("[calls] group recover failed", e);
    }
  }
  window.__hadrahIncomingCall = (callId, action, type, chatId) => {
    recoverIncomingCall(callId || null, action || "", type || "call", chatId || "");
  };
  function init() {
    var _a2, _b, _c, _d, _e, _f, _g, _h;
    if (inited) return;
    if (!sb() || !me()) {
      setTimeout(init, 700);
      return;
    }
    inited = true;
    injectStyles();
    setupPersonalChannel();
    subscribeCallRows();
    const pendingId = ((_b = (_a2 = window.HadrahPush) == null ? void 0 : _a2.pendingCallId) == null ? void 0 : _b.call(_a2)) || null;
    const pendingAction = ((_d = (_c = window.HadrahPush) == null ? void 0 : _c.pendingCallAction) == null ? void 0 : _d.call(_c)) || "";
    const pendingType = ((_f = (_e = window.HadrahPush) == null ? void 0 : _e.pendingCallType) == null ? void 0 : _f.call(_e)) || "call";
    recoverIncomingCall(
      pendingId,
      pendingAction,
      pendingType,
      ((_h = (_g = window.HadrahPush) == null ? void 0 : _g.pendingChatId) == null ? void 0 : _h.call(_g)) || ""
    );
    cleanupStaleRinging().then(() => refreshMissedBadge(true));
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        recoverIncomingCall(null);
        cleanupStaleRinging().then(() => refreshMissedBadge(false));
      }
    });
    window.addEventListener("hadrah:online", () => refreshLogIfVisible());
    window.addEventListener("online", () => {
      recoverIncomingCall(null);
      cleanupStaleRinging().then(() => {
        refreshMissedBadge(true);
        refreshLogIfVisible();
      });
    });
    if (!injectChatButtons()) {
      const obs = new MutationObserver(() => {
        if (injectChatButtons()) obs.disconnect();
      });
      obs.observe(document.body, { childList: true, subtree: true });
      setTimeout(() => obs.disconnect(), 15e3);
    }
    if (buildPane()) {
      loadLog();
    } else {
      const obs = new MutationObserver(() => {
        if (buildPane()) {
          obs.disconnect();
          loadLog();
        }
      });
      obs.observe(document.body, { childList: true, subtree: true });
      setTimeout(() => obs.disconnect(), 15e3);
    }
  }
  var _a;
  if ((_a = window.H) == null ? void 0 : _a.onReady) {
    window.H.onReady(init);
  } else {
    const poll = setInterval(() => {
      var _a2;
      if ((_a2 = window.H) == null ? void 0 : _a2.onReady) {
        clearInterval(poll);
        window.H.onReady(init);
      }
    }, 100);
    setTimeout(() => clearInterval(poll), 3e4);
  }
})();
