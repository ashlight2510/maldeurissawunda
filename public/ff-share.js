// 모든 앱 공통 공유 창. 앱이 navigator.share 를 부르거나 위쪽 '공유'를 누르면 열린다.
// 결과 그림(1080x1080)을 이 기기에서 만들고, 사용자가 고른 곳으로만 보낸다. 사진·문서를 다루는 앱은 화면을 그림에 넣지 않는다.
(function () {
  "use strict";
  if (window.ffShare) return;
  // 다른 사이트(체스 게임)에서는 ffShareConfig = { manual: true, slug } 로 창만 빌려 쓴다. 그때는 페이지와 navigator.share 를 건드리지 않는다.
  var CFG = window.ffShareConfig || {}, MANUAL = !!CFG.manual, slug = CFG.slug || location.pathname.split("/")[2] || "", D = document;
  function L(ko, en) { return MANUAL && /^en/.test(D.documentElement.lang) ? en : ko; }
  var PRIVATE = "image audio video wav vocal mr heic ocr pdfimg imtranslate hwp snaptrail file qrcode emojicon meta hand time charcount".split(" ").indexOf(slug) >= 0;
  var native = navigator.share ? navigator.share.bind(navigator) : null, can = navigator.canShare ? navigator.canShare.bind(navigator) : null;
  var touch = matchMedia("(pointer:coarse)").matches, card = null, seq = 0, dlg, now = {};

  // 3D 게임 화면을 그림으로 남기려면 그린 내용을 붙들어 둬야 한다
  if (!PRIVATE && !MANUAL) { var gc = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return gc.call(this, t, /webgl/.test(t) ? Object.assign({}, o, { preserveDrawingBuffer: true }) : o); }; }

  // 친구 링크(#ff=…)는 앱이 주소를 읽기 전에 떼어 낸다
  var friend = "", m = MANUAL ? null : /^#ff=([\w-]{1,160})$/.exec(location.hash);
  if (m) { try { friend = clean(new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")), function (c) { return c.charCodeAt(0); })), 24); } catch (e) {} history.replaceState(null, "", location.pathname + location.search); }
  function clean(s, n) { s = String(s || "").replace(/https?:\/\/\S+|\S+\.\S+\/\S*/g, "").replace(/\s+/g, " ").trim(); var a = Array.from(s); return a.length > n ? a.slice(0, n - 1).join("") + "…" : s; }
  function pack(s) { return btoa(String.fromCharCode.apply(null, new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function track(method, name) { try { window.amplitude && window.amplitude.track && window.amplitude.track(name || "share_click", { method: method, tool: slug }); } catch (e) {} }
  function name() { var h = D.querySelector("main h1"); return h ? h.textContent.replace(/\s+/g, " ").trim() : D.title.split("|")[0].trim(); }
  function meta(k) { var e = D.querySelector('meta[property="' + k + '"],meta[name="' + k + '"]'); return e ? e.content : ""; }
  function mk(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }

  /** 공유 문장에서 앱 이름과 '결과:' 같은 말을 떼고 결과만 남긴다 */
  function result(text) {
    var t = String(text || "").split("\n").map(function (x) { return x.trim(); }).filter(function (x) { return x && !/^https?:/.test(x); })[0] || "", n = name();
    if (t === D.title || t === n) return "";
    if (t.indexOf(n) === 0) t = t.slice(n.length);
    t = t.replace(/^[^:]{0,20}결과\s*:\s*/, "");
    return t.replace(/^[\s:·,.\-|]*(의?\s*결과(는|가)?)?[\s:·,\-|]*/, "").trim();
  }
  function screen_() {
    if (PRIVATE) return null; var best = null, area = 60000;
    D.querySelectorAll("main canvas").forEach(function (c) { var r = c.getBoundingClientRect(), a = r.width * r.height; if (a > area && c.width > 200 && c.height > 160 && !c.closest(".ad,[hidden]")) { area = a; best = c; } });
    if (!best) return null;
    try { var s = D.createElement("canvas"); s.width = s.height = 12; var x = s.getContext("2d"); x.drawImage(best, 0, 0, 12, 12); var d = x.getImageData(0, 0, 12, 12).data, lo = 999, hi = 0, al = 0; for (var i = 0; i < d.length; i += 4) { var v = d[i] + d[i + 1] + d[i + 2]; lo = Math.min(lo, v); hi = Math.max(hi, v); al += d[i + 3]; } return al > 144 * 90 && hi - lo > 40 ? best : null; } catch (e) { return null; }
  }
  function img(src) { return new Promise(function (ok) { if (!src) return ok(null); var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; setTimeout(function () { ok(null); }, 4000); }); }
  function wrap(x, text, w, max) {
    var out = [], line = ""; text.split(" ").forEach(function (word) {
      var t = line ? line + " " + word : word; if (x.measureText(t).width <= w) { line = t; return; }
      if (line) out.push(line); line = ""; Array.from(word).forEach(function (c) { if (x.measureText(line + c).width > w) { out.push(line); line = ""; } line += c; });
    }); if (line) out.push(line);
    return out.length > max ? null : out;
  }
  function fit(x, font, text, w, max, big, small) { for (var s = big; s >= small; s -= 4) { x.font = "400 " + s + "px " + font; var l = wrap(x, text, w, max); if (l) return { l: l, s: s }; } var a = Array.from(text); while (a.length > 4) { a = a.slice(0, -3); l = wrap(x, a.join("") + "…", w, max); if (l) return { l: l, s: small }; } return { l: [text], s: small }; }
  function cover(x, im, w, h, X, Y, W, H) { var k = Math.max(W / w, H / h), sw = W / k, sh = H / k; x.drawImage(im, (w - sw) / 2, (h - sh) / 2, sw, sh, X, Y, W, H); }

  /** 정사각형 결과 그림 */
  async function draw(res) {
    var shot = screen_(), c = D.createElement("canvas"), x = c.getContext("2d"), S = 1080; c.width = c.height = S;
    if (shot) cover(x, shot, shot.width, shot.height, 0, 0, S, S); // 화면이 바뀌기 전에 먼저 찍는다
    var h1 = D.querySelector("main h1"), font = h1 ? getComputedStyle(h1).fontFamily : "sans-serif", n = name(), link = "funnyfunny.cloud";
    try { await Promise.race([D.fonts.load("80px " + font, n + res + link + "나도 해보기"), new Promise(function (r) { setTimeout(r, 1500); })]); } catch (e) {}
    x.textAlign = "center"; x.textBaseline = "alphabetic"; x.lineJoin = "round";
    function put(o, y, fill, edge) { x.font = "400 " + o.s + "px " + font; o.l.forEach(function (t, i) { var yy = y + i * o.s * 1.18; if (edge) { x.strokeStyle = edge; x.lineWidth = o.s * .2; x.strokeText(t, S / 2, yy); } x.fillStyle = fill; x.fillText(t, S / 2, yy); }); }
    var o;
    if (shot) {
      var g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, "rgba(10,20,28,.62)"); g.addColorStop(.2, "rgba(10,20,28,0)"); g.addColorStop(.58, "rgba(10,20,28,0)"); g.addColorStop(1, "rgba(10,20,28,.82)"); x.fillStyle = g; x.fillRect(0, 0, S, S);
      put(fit(x, font, n, 940, 1, 64, 36), 104, "#fff", "#10222e");
      o = fit(x, font, res || "나도 해보기", 960, 3, 150, 52); put(o, 966 - (o.l.length - 1) * o.s * 1.18, "#fff", "#10222e");
      put({ l: [link], s: 38 }, 1036, "#ffb71b", "#10222e");
    } else {
      x.fillStyle = "#fffdf6"; x.fillRect(0, 0, S, S);
      var og = meta("og:image"), im = await img(og && og.replace(/^https?:\/\/[^/]+/, "")), T = 567;
      if (im) cover(x, im, im.width, im.height, 0, 0, S, T); else { x.fillStyle = "#10222e"; x.fillRect(0, 0, S, T); put(fit(x, font, n, 940, 2, 120, 56), 310, "#fffdf6"); }
      ["#ff4b33", "#ffb71b", "#16b890"].forEach(function (k, i, a) { x.fillStyle = k; for (var q = i; q < 18; q += a.length) x.fillRect(q * 60, T, 60, 16); });
      if (res && im) put(fit(x, font, n, 940, 1, 50, 32), 662, "#5b6b74");
      o = fit(x, font, res || (D.querySelector('script[src*="/assets/money/"]') ? "내 건 얼마일까?" : "너도 해 볼래?"), 960, 1, 124, 84); if (/…$/.test(o.l[0]) || o.l.length > 1) o = fit(x, font, res, 960, 3, 90, 44); var hgt = (o.l.length - 1) * o.s * 1.18; put(o, 808 - hgt / 2 + o.s * .36, "#10222e");
      x.fillStyle = "#ffb71b"; x.beginPath(); if (x.roundRect) x.roundRect(190, 948, 700, 92, 46); else x.rect(190, 948, 700, 92); x.fill(); put({ l: ["나도 해보기 → " + link], s: 40 }, 1008, "#10222e");
    }
    return new Promise(function (ok) { c.toBlob(ok, "image/png"); });
  }

  var CSS = ".ffs{margin:auto;border:2px solid #10222e;border-radius:18px;padding:0;width:min(94vw,440px);max-height:94dvh;overflow:auto;background:#fffdf6;color:#10222e;font:400 16px/1.5 system-ui,sans-serif;box-shadow:0 8px 0 #10222e}.ffs::backdrop{background:rgba(10,20,28,.66)}.ffs *{box-sizing:border-box}.ffs form{padding:16px;display:grid;gap:12px;margin:0}.ffs .t{display:flex;align-items:center;justify-content:space-between;gap:12px}.ffs h2{margin:0;font-size:20px;line-height:1.3}.ffs button{font:inherit;font-weight:700;min-height:46px;padding:8px 10px;border:2px solid #10222e;border-radius:12px;background:#fff;color:#10222e;cursor:pointer}.ffs button:hover{background:#fff3d1}.ffs button:focus-visible,.ffs textarea:focus-visible{outline:3px solid #2f7bff;outline-offset:2px}.ffs .x{min-height:44px;min-width:44px;padding:0}.ffs .pic{aspect-ratio:1;width:100%;max-height:42dvh;object-fit:contain;border-radius:12px;background:#e9edf0;display:block}.ffs textarea{font:inherit;width:100%;min-height:66px;resize:vertical;border:1px solid #8b989f;border-radius:10px;padding:8px 10px;background:#fff;color:inherit}.ffs .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.ffs button.main{background:#ffb71b;font-size:18px;min-height:54px}.ffs button.bx{background:#10222e;color:#fff}.ffs button.bx:hover{background:#24404f}.ffs .msg{margin:0;min-height:1.5em;font-size:15px}"
    + ".ff-links .ffs-open{font:inherit;color:#10222e;background:#ffb71b;border:0;border-radius:99px;padding:3px 11px;min-height:28px;cursor:pointer;position:relative}.ff-links .ffs-open::after{content:'';position:absolute;inset:-9px -3px}.ff-links .ffs-open:focus-visible{outline:3px solid #fff;outline-offset:2px}@media(max-width:480px){.ff-links>a:nth-of-type(4){display:none}}"
    + ".ffs-friend{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;margin:0 0 14px;padding:12px 16px;border:2px solid #10222e;border-radius:12px;background:#ffb71b;color:#10222e;font-weight:700}.ffs-friend span{overflow-wrap:anywhere}";
  D.head.appendChild(mk("style", "", CSS));

  function say(t) { dlg.querySelector(".msg").textContent = t; }
  function message() { var t = dlg.querySelector("textarea").value.trim(); return t; }
  function pop(u) { var w = window.open(u, "_blank", "noopener"); return w; }
  async function copyPic() { try { await navigator.clipboard.write([new ClipboardItem({ "image/png": card })]); return true; } catch (e) { return false; } }
  function save() { var a = D.createElement("a"), u = URL.createObjectURL(card); a.href = u; a.download = "funnyfunny-" + (slug || "card") + ".png"; a.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); }
  function build() {
    dlg = mk("dialog", "ffs"); dlg.setAttribute("aria-labelledby", "ffs-h"); var f = mk("form"); f.method = "dialog";
    var t = mk("div", "t"), h = mk("h2", "", L("친구에게 보여 주기", "Show your friends")), close = mk("button", "x", "✕"); h.id = "ffs-h"; close.setAttribute("aria-label", L("닫기", "Close")); t.append(h, close);
    var pic = mk("img", "pic"), ta = mk("textarea"); pic.alt = L("공유할 그림", "Picture to share"); ta.setAttribute("aria-label", L("함께 보낼 글", "Message")); ta.maxLength = 200;
    var g = mk("div", "g"), msg = mk("p", "msg"); msg.setAttribute("role", "status");
    function btn(label, cls, fn) { var b = mk("button", cls, label); b.type = "button"; b.addEventListener("click", function () { if (!card && !/링크|link/.test(label)) return say(L("그림을 만들고 있어요. 잠깐만요.", "Making the picture. One moment.")); fn(); }); return b; }
    var big = btn(L("그림과 함께 보내기", "Send with picture"), "main", async function () {
      var file = new File([card], "funnyfunny-" + (slug || "card") + ".png", { type: "image/png" }); track("native");
      try { await native({ files: [file], text: message() + "\n" + now.url }); } catch (e) { if (e.name !== "AbortError") say(L("보내기 창을 열지 못했어요. 그림 저장을 써 주세요.", "Could not open the share menu. Try Save picture.")); }
    });
    var X = btn(L("X에 올리기", "Post to X"), "bx", async function () {
      track("x"); var ok = !touch && await copyPic(), w = pop("https://x.com/intent/post?text=" + encodeURIComponent(message()) + "&url=" + encodeURIComponent(now.url));
      say(ok ? L("그림을 복사했어요. X 글쓰기 창에서 붙여넣기(Ctrl+V, 맥은 ⌘V)하면 그림이 붙어요.", "Picture copied. Paste it into your X post (Ctrl+V, or ⌘V on Mac).") : L("글과 링크를 X에 담았어요. 그림도 넣으려면 ‘그림과 함께 보내기’나 ‘그림 저장’을 쓰세요.", "Text and link are in your X post. To add the picture, use Send with picture or Save picture.")); return w;
    });
    g.append(X,
      btn(L("스레드", "Threads"), "", async function () { track("threads"); var ok = !touch && await copyPic(); pop("https://www.threads.net/intent/post?text=" + encodeURIComponent(message() + "\n" + now.url)); if (ok) say(L("그림을 복사했어요. 스레드 글쓰기 창에 붙여넣으세요.", "Picture copied. Paste it into your Threads post.")); }),
      btn(L("페이스북", "Facebook"), "", function () { track("facebook"); pop("https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(now.url)); }),
      btn(L("그림 저장", "Save picture"), "", function () { track("save"); save(); say(L("그림을 저장했어요. 인스타그램에도 바로 올릴 수 있어요.", "Picture saved. You can post it to Instagram too.")); }),
      btn(L("그림 복사", "Copy picture"), "", async function () { track("copy_image"); say(await copyPic() ? L("그림을 복사했어요. 대화창에 붙여넣으세요.", "Picture copied. Paste it into a chat.") : L("이 브라우저는 그림 복사가 안 돼요. 그림 저장을 써 주세요.", "This browser cannot copy pictures. Try Save picture.")); }),
      btn(L("링크 복사", "Copy link"), "", async function () { track("copy"); try { await navigator.clipboard.writeText(message() + "\n" + now.url); say(L("글과 링크를 복사했어요.", "Text and link copied.")); } catch (e) { say(L("복사하지 못했어요. 주소창의 링크를 복사해 주세요.", "Could not copy. Please copy the address bar link.")); } }));
    f.append(t, pic, ta); if (native && can) { big.hidden = true; f.append(big); dlg._big = big; } f.append(g, msg); dlg.append(f); D.body.append(dlg);
    ["keydown", "keyup", "keypress"].forEach(function (k) { dlg.addEventListener(k, function (e) { e.stopPropagation(); }); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  }
  /** o: { text, url, file } */
  async function open(o) {
    o = o || {}; if (dlg && !dlg.open && dlg._l !== L("ko", "en")) { dlg.remove(); dlg = null; } if (!dlg) { build(); dlg._l = L("ko", "en"); } if (dlg.open) return; var my = ++seq, res = result(o.text), short = clean(res, 24), base = o.url || location.origin + location.pathname;
    now.url = !MANUAL && short && base.indexOf("#") < 0 ? base + "#ff=" + pack(short) : base;
    dlg.querySelector("textarea").value = (o.text && String(o.text).trim() !== D.title ? String(o.text).replace(/https?:\/\/\S+/g, "").trim().slice(0, 180) : name()) + (res ? L("\n너는 어때?", "\nYour turn?") : "");
    var pic = dlg.querySelector(".pic"); pic.removeAttribute("src"); card = null; say(L("그림을 만들고 있어요.", "Making the picture.")); if (dlg._big) dlg._big.hidden = true;
    var job = o.file ? Promise.resolve(o.file) : draw(clean(res, 60)); // 창이 화면을 덮기 전에 찍는다
    dlg.showModal(); track("open", "share_open");
    try { var b = await job; if (my !== seq) return; card = b; if (pic._u) URL.revokeObjectURL(pic._u); pic.src = pic._u = URL.createObjectURL(b); say(""); if (dlg._big) dlg._big.hidden = !can({ files: [new File([b], "a.png", { type: "image/png" })] }); } catch (e) { console.error(e); say(L("그림은 만들지 못했어요. 링크 복사를 써 주세요.", "Could not make the picture. Try Copy link.")); }
  }
  window.ffShare = open;

  // 앱들이 이미 쓰는 navigator.share 를 이 창으로 잇는다. #이 붙은 주소는 받는 사람이 정해진 초대 링크라 그대로 보낸다.
  function share(d) {
    d = d || {}; if (d.url && String(d.url).indexOf("#") >= 0) return native ? native(d) : Promise.reject(new TypeError("no native share"));
    var f = d.files && d.files[0]; if (f && f.type !== "image/png") return native ? native(d) : Promise.reject(new TypeError("no native share"));
    return open({ text: d.text || "", url: d.url, file: f });
  }
  if (MANUAL) return;
  try { Object.defineProperty(navigator, "share", { configurable: true, value: share }); if (!can) Object.defineProperty(navigator, "canShare", { configurable: true, value: function () { return false; } }); } catch (e) {}

  function ready() {
    var links = D.querySelector(".ff-links"); if (links && !links.querySelector(".ffs-open")) { var b = mk("button", "ffs-open", "공유"); b.type = "button"; b.addEventListener("click", function () { open({ text: window.ffShareText ? window.ffShareText() : "" }); }); links.append(b); }
    var main = D.querySelector("main"); if (friend && main) { var p = mk("p", "ffs-friend"), s = mk("span", "", "친구 결과: " + friend); p.append(s, mk("span", "", "나는 어떨까요?")); main.prepend(p); track("friend", "share_visit"); }
  }
  D.readyState === "loading" ? D.addEventListener("DOMContentLoaded", ready) : ready();
})();
