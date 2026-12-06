/* VinX Labs — vitrine « Lévitation » : effet 3D des captures, flèches, agrandissement, projet actif.
   Sans JS, la vitrine reste un défilement horizontal natif avec liens de téléchargement. */
(function () {
  var lev = document.querySelector(".lev");
  if (!lev) return;
  var fr = document.documentElement.lang !== "en";
  var panels = Array.prototype.slice.call(lev.querySelectorAll(".lev-p"));

  panels.forEach(function (p) {
    var tr = p.querySelector(".lev-track");
    var info = p.querySelector(".lev-info");
    if (info) new ResizeObserver(function () { p.style.setProperty("--infoh", info.offsetHeight + "px"); }).observe(info);
    if (!tr) return;
    var shots = Array.prototype.slice.call(tr.children);
    var ct = p.querySelector(".lev-ctl span");
    var cur = 0, raf = 0;
    function upd() {
      raf = 0;
      var mid = tr.scrollLeft + tr.clientWidth / 2, bd = 1e9;
      shots.forEach(function (s, i) {
        var d = (s.offsetLeft + s.offsetWidth / 2 - mid) / s.offsetWidth;
        var c = Math.max(-2.5, Math.min(2.5, d)), a = Math.abs(c);
        if (Math.abs(d) < bd) { bd = Math.abs(d); cur = i; }
        var f = s.firstElementChild;
        f.style.transform = "translateZ(" + (-a * 220) + "px) rotateY(" + (-c * 24) + "deg) rotateZ(" + (c * 3) + "deg)";
        f.style.filter = "brightness(" + (1 - a * 0.28) + ")";
      });
      shots.forEach(function (s, i) { s.classList.toggle("mid", i === cur); });
      if (ct) ct.textContent = (cur + 1) + " / " + shots.length;
    }
    function go(k) {
      var i = Math.max(0, Math.min(shots.length - 1, cur + k));
      tr.scrollTo({ left: shots[i].offsetLeft + shots[i].offsetWidth / 2 - tr.clientWidth / 2, behavior: "smooth" });
    }
    tr.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    new ResizeObserver(upd).observe(tr);
    var b = p.querySelectorAll(".lev-ctl button");
    if (b.length) { b[0].addEventListener("click", function () { go(-1); }); b[1].addEventListener("click", function () { go(1); }); }
    tr.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { go(1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { go(-1); e.preventDefault(); }
    });
    /* Glisser à la souris ; un clic sans glisser agrandit ou centre la capture. */
    var dn = null, moved = false;
    tr.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button) return;
      dn = { x: e.clientX, l: tr.scrollLeft }; moved = false;
    });
    window.addEventListener("pointermove", function (e) {
      if (!dn) return;
      if (Math.abs(e.clientX - dn.x) > 5) { moved = true; tr.style.scrollSnapType = "none"; }
      if (moved) tr.scrollLeft = dn.l - (e.clientX - dn.x);
    });
    window.addEventListener("pointerup", function () {
      if (!dn) return; dn = null;
      if (moved) { tr.style.scrollSnapType = ""; go(0); }
    });
    shots.forEach(function (s, i) {
      s.addEventListener("click", function () {
        if (moved) return;
        if (i !== cur) { cur = i; go(0); return; }
        zoom(s.querySelector("img"));
      });
    });
    upd();
  });

  /* Agrandissement d'une capture */
  var box = document.createElement("dialog");
  box.className = "lev-box";
  box.innerHTML = '<button type="button"></button><img alt=""><p></p>';
  var close = box.querySelector("button");
  close.textContent = "×";
  close.setAttribute("aria-label", fr ? "Fermer" : "Close");
  close.addEventListener("click", function () { box.close(); });
  box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
  document.body.appendChild(box);
  function zoom(img) {
    if (!box.showModal) return;
    box.querySelector("img").src = img.currentSrc || img.src;
    box.querySelector("img").alt = img.alt;
    box.querySelector("p").textContent = img.closest("figure").querySelector("figcaption").textContent;
    box.showModal();
  }

  /* Repères latéraux et projet actif */
  var side = document.createElement("nav");
  side.className = "lev-side";
  side.setAttribute("aria-label", fr ? "Produits" : "Products");
  side.innerHTML = panels.map(function (p) {
    return '<a href="#' + p.id + '" aria-label=""><i></i></a>';
  }).join("");
  Array.prototype.forEach.call(side.children, function (a, i) {
    a.setAttribute("aria-label", panels[i].querySelector("h2").textContent);
  });
  document.body.appendChild(side);
  var links = side.children;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting && e.intersectionRatio > 0.5) {
        var i = panels.indexOf(e.target);
        panels.forEach(function (p, j) { p.classList.toggle("on", j === i); });
        for (var k = 0; k < links.length; k++) links[k].setAttribute("aria-current", k === i ? "true" : "false");
      }
    });
  }, { threshold: [0, 0.5, 1] });
  panels.forEach(function (p) { io.observe(p); });
  var io2 = new IntersectionObserver(function (es) { side.hidden = !es[0].isIntersecting; });
  io2.observe(lev);
})();
