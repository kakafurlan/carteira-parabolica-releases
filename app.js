(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");

  /* Escadinha: se a animação travar (aconteceu no WebKit do Mac), os pontos aparecem mesmo assim. */
  var stair = document.querySelector(".stair");
  if (stair) setTimeout(function () { stair.classList.add("settled"); }, 4200);

  /* Qual sistema está abrindo a página */
  var ua = navigator.userAgent || "";
  var plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
  var touchMac = /Mac/i.test(plat) && navigator.maxTouchPoints > 1; // iPad se apresenta como Mac
  var os = "outro";
  if (/Android|iPhone|iPad|iPod/i.test(ua) || touchMac) os = "celular";
  else if (/Win/i.test(plat) || /Windows/i.test(ua)) os = "windows";
  else if (/Mac/i.test(plat) || /Mac OS X/i.test(ua)) os = "mac";
  else if (/Linux/i.test(plat) || /Linux/i.test(ua)) os = "linux";

  var mac = document.getElementById("dl-mac");
  var win = document.getElementById("dl-win");
  if (mac && win && os !== "celular") {
    var first = os === "windows" ? win : mac;
    first.classList.add("is-primary");
    if (os === "windows") win.parentNode.insertBefore(win, mac);
  }

  if (os === "celular") {
    var note = document.getElementById("mobile-note");
    if (note) note.hidden = false;
    var copy = document.getElementById("copy-link");
    if (copy) copy.addEventListener("click", function () {
      var url = location.origin + location.pathname;
      var done = function () { copy.textContent = "Link copiado"; };
      if (navigator.share) {
        navigator.share({ title: "Stackr by Area Bitcoin", url: url }).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(done, function () {});
      }
    });
    if (copy && navigator.share) copy.textContent = "Enviar o link para mim";
  }

  /* Abas Mac / Windows no passo a passo */
  var tabs = [].slice.call(document.querySelectorAll('.tabs [role="tab"]'));
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(t, false); });
    t.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      select(tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length], true);
    });
  });
  if (tabs.length) select(tabs[os === "windows" ? 1 : 0], false);

  /* Links sempre da versão mais nova publicada (se a consulta falhar, ficam os da versão escrita na página). */
  var REPO = "kakafurlan/carteira-parabolica-releases";
  var PREFIX = "https://github.com/" + REPO + "/releases/download/";
  var map = { "dl-mac": /_universal\.dmg$/, "dl-win": /_x64-setup\.exe$/, "dl-deb": /_amd64\.deb$/, "dl-appimage": /_amd64\.AppImage$/ };
  if (window.fetch) {
    fetch("https://api.github.com/repos/" + REPO + "/releases/latest", {
      headers: { Accept: "application/vnd.github+json" }, credentials: "omit", referrerPolicy: "no-referrer"
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (rel) {
      if (!rel || !rel.assets || rel.draft || rel.prerelease) return;
      Object.keys(map).forEach(function (id) {
        var el = document.getElementById(id);
        var asset = rel.assets.filter(function (a) { return map[id].test(a.name); })[0];
        var url = asset && asset.browser_download_url;
        if (el && url && url.indexOf(PREFIX) === 0) el.href = url;
      });
      var v = String(rel.tag_name || "").replace(/^v/, "");
      if (/^\d+\.\d+\.\d+$/.test(v)) {
        [].forEach.call(document.querySelectorAll("[data-version]"), function (n) { n.textContent = v; });
      }
    }).catch(function () {});
  }
})();
