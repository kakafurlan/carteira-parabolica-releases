(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");

  /* Escadinha: se a animação travar (aconteceu no WebKit do Mac), os pontos aparecem mesmo assim. */
  var stair = document.querySelector(".stair");
  if (stair) setTimeout(function () { stair.classList.add("settled"); }, 4200);

  /* Links sempre da versão mais nova publicada (se a consulta falhar, ficam os da versão escrita na página). */
  var REPO = "kakafurlan/carteira-parabolica-releases";
  var PREFIX = "https://github.com/" + REPO + "/releases/download/";
  var map = { "dl-mac": /_universal\.dmg$/, "dl-win": /_x64-setup\.exe$/ };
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
    }).catch(function () {});
  }
})();
