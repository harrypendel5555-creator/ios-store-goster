(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const apps = Array.isArray(window.APPS) ? window.APPS : [];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const canInstall = a => a.authorized === true && /^(itms-services:\/\/|https:\/\/)/.test(a.installUrl || "");
  const hue = s => Math.abs([...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % 360;
  const isHome = !!$("#catalog");

  const root = document.documentElement;
  const setTheme = t => { root.dataset.theme = t; try { localStorage.setItem("theme", t); } catch (e) {} $('meta[name=theme-color]')?.setAttribute("content", t === "dark" ? "#0b0b0d" : "#f3f3f5"); };
  let saved = null; try { saved = localStorage.getItem("theme"); } catch (e) {}
  setTheme(saved === "light" ? "light" : "dark");
  $("#theme").addEventListener("click", () => { setTheme(root.dataset.theme === "dark" ? "light" : "dark"); toast("Тема переключена"); });

  function toast(msg) { const t = document.createElement("div"); t.className = "toast g"; t.textContent = msg; $("#toasts").append(t); setTimeout(() => t.remove(), 3000); }
  addEventListener("load", () => setTimeout(() => $("#loader").classList.add("off"), 300));


  const icon = (a, xl) => `<div class="ico${xl ? " xl" : ""}" style="--hu:${hue(a.name)}"><span>${esc((a.name || "?")[0].toUpperCase())}</span>${a.icon ? `<img src="${esc(a.icon)}" alt="" onerror="this.remove()">` : ""}</div>`;
  const btn = (a, cls = "") => `<button class="btn ${cls}" data-install="${esc(a.id)}" ${canInstall(a) ? "" : 'disabled title="Нет разрешения на распространение"'}>Установить</button>`;
  const card = a => `<article class="card"><a class="lk" href="app.html?id=${encodeURIComponent(a.id)}">${icon(a)}<div class="cinfo"><b>${esc(a.name)}</b><p>${esc(a.description)}</p><small>${esc(a.category)} · v${esc(a.version)}</small></div></a>${btn(a)}</article>`;
  const empty = (t, s) => `<div class="empty"><b>${t}</b>${s}</div>`;
  const sk = n => Array(n).fill('<div class="card sk"></div>').join("");

  const dlg = $("#dlg");
  dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });
  function install(a) {
    if (!canInstall(a)) return toast("Установка недоступна: нет разрешения на распространение");
    dlg.innerHTML = `${icon(a)}<h3>Установить «${esc(a.name)}»?</h3><p class="muted">Откроется системное окно iOS. Установка начнётся после вашего подтверждения.</p><div class="acts"><button class="btn gl" data-close>Отмена</button><button class="btn" id="ok">Продолжить</button></div>`;
    $("#ok", dlg).onclick = () => { dlg.close(); toast("Запускаю установку…"); location.href = a.installUrl; };
    dlg.showModal();
  }
  document.addEventListener("click", e => { const b = e.target.closest("[data-install]"); if (b) { const a = apps.find(x => x.id === b.dataset.install); if (a) install(a); } });

  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: .05 }) : null;
  const reveal = () => document.querySelectorAll(".rv:not(.in)").forEach(el => io ? io.observe(el) : el.classList.add("in"));

  const q = $("#q");
  const focusQ = () => { scrollTo(0, 0); q.focus(); };
  $("#tabq").addEventListener("click", () => { if (isHome && location.hash) location.hash = "#catalog"; focusQ(); });
  addEventListener("keydown", e => { if (e.key === "/" && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); focusQ(); } });
  if (!isHome) q.addEventListener("keydown", e => { if (e.key === "Enter") location.href = "index.html?q=" + encodeURIComponent(q.value); });

  if (isHome) {
    const st = { q: new URLSearchParams(location.search).get("q") || "", cat: "Все", sort: "popular" };
    q.value = st.q;
    const cats = ["Все", ...new Set(apps.map(a => a.category).filter(Boolean))];
    const by = { popular: (a, b) => (b.popularity || 0) - (a.popularity || 0), date: (a, b) => String(b.added || "").localeCompare(String(a.added || "")) };
    const fill = (sel, l, m = "") => { $(sel).innerHTML = l.length ? l.map(card).join("") : m; };
    function hero() {
      const a = apps.find(x => x.featured) || [...apps].sort(by.popular)[0];
      $("#hero").innerHTML = a
        ? `<div class="hero" style="--hu:${hue(a.name)}"><div class="fbg">${a.icon ? `<img src="${esc(a.icon)}" alt="">` : ""}</div><div><small>${a.featured ? "Рекомендуем" : "Популярное"}</small><h1>${esc(a.name)}</h1><p class="muted">${esc(a.description)}</p><div class="acts">${btn(a, "lg")}<a class="btn gl lg" href="app.html?id=${encodeURIComponent(a.id)}">Подробнее</a></div></div>${icon(a)}</div>`
        : `<div class="hero" style="--hu:230"><div class="fbg"></div><div><h1>Каталог пока пуст</h1><p class="muted">Добавьте приложения в <code>apps.js</code> — рекомендуемое отметьте полем <code>featured: true</code>.</p></div></div>`;
    }
    function render() {
      $("#cats").innerHTML = cats.map(c => `<button class="chip${c === st.cat ? " on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
      const s = st.q.trim().toLowerCase();
      const list = apps.filter(a => (st.cat === "Все" || a.category === st.cat) && (!s || [a.name, a.description, a.category, a.developer].join(" ").toLowerCase().includes(s))).sort(by[st.sort]);
      const searching = !!s || st.cat !== "Все";
      $("#hero").hidden = searching; $("#extra").hidden = searching || apps.length < 7;
      $("#ttl").textContent = s ? `Результаты: «${st.q.trim()}»` : st.cat !== "Все" ? st.cat : "Все приложения";
      $("#cnt").textContent = apps.length ? `${list.length} из ${apps.length}` : "";
      fill("#all", list, apps.length ? empty("Ничего не найдено", "Измените запрос или выберите другую категорию.") : empty("Каталог пока пуст", "Добавьте приложения в файл <code>apps.js</code> — они появятся здесь."));
      fill("#popular", [...apps].sort(by.popular).slice(0, 8));
      fill("#recent", [...apps].sort(by.date).slice(0, 8));
      fill("#featured", apps.filter(a => a.featured), empty("Пока нет рекомендаций", "Отметьте приложение полем <code>featured: true</code>."));
      hero(); reveal();
    }
    $("#cats").addEventListener("click", e => { const c = e.target.closest("[data-cat]"); if (c) { st.cat = c.dataset.cat; render(); } });
    q.addEventListener("input", () => { st.q = q.value; if (location.hash && location.hash !== "#catalog" && location.hash !== "#browse") location.hash = "#catalog"; render(); });
    $("#sort").addEventListener("change", e => { st.sort = e.target.value; render(); });
    const show = () => {
      const h = location.hash.slice(1), v = ["about", "install"].includes(h) ? h : "catalog";
      document.querySelectorAll(".view").forEach(el => el.classList.toggle("on", el.id === v));
      document.querySelectorAll("#nav a,#tab a").forEach(a => a.classList.toggle("on", a.getAttribute("href").endsWith("#" + v)));
      if (v !== "catalog") scrollTo(0, 0);
    };
    addEventListener("hashchange", show); show();
    ["#all", "#popular", "#recent", "#featured"].forEach(s => $(s).innerHTML = sk(s === "#all" ? 6 : 3));
    setTimeout(render, 350);
  } else {
    const a = apps.find(x => x.id === new URLSearchParams(location.search).get("id"));
    const d = $("#detail");
    if (!a) d.innerHTML = empty("Приложение не найдено", "Проверьте ссылку или вернитесь в каталог.");
    else {
      document.title = a.name + " — iOS Store";
      const row = (k, v) => v ? `<dt>${k}</dt><dd>${esc(v)}</dd>` : "";
      d.innerHTML = `<div class="det">${icon(a, true)}<div><h1>${esc(a.name)}</h1><p class="muted">${esc(a.developer || a.description)}</p><div class="acts">${btn(a, "lg")}<button class="btn gl lg" id="share">Поделиться</button></div>${canInstall(a) ? "" : '<p class="warn">Установка отключена: у приложения нет подтверждённого разрешения на распространение.</p>'}</div></div>
      <div class="facts"><div><small>Версия</small><b>${esc(a.version)}</b></div><div><small>iOS</small><b>${esc(a.ios || "—")}</b></div><div><small>Размер</small><b>${esc(a.size)}</b></div><div><small>Категория</small><b>${esc(a.category)}</b></div></div>
      <section class="blk"><div class="sh"><h2>Описание</h2></div><p class="muted" style="max-width:68ch;padding:0 4px">${esc(a.fullDescription || a.description)}</p></section>
      ${(a.screenshots || []).length ? `<section class="blk"><div class="sh"><h2>Скриншоты</h2></div><div class="shots">${a.screenshots.map(s => `<img src="${esc(s)}" alt="Скриншот ${esc(a.name)}" loading="lazy">`).join("")}</div></section>` : ""}
      <section class="blk"><div class="sh"><h2>Информация</h2></div><dl class="info">${row("Разработчик", a.developer)}${row("Категория", a.category)}${row("Добавлено", a.added)}${row("Совместимость", a.ios ? "iOS " + a.ios : "")}${row("Размер", a.size)}${row("Дополнительно", a.details)}</dl></section>`;
      $("#share").addEventListener("click", async () => { try { await navigator.clipboard.writeText(location.href); toast("Ссылка скопирована"); } catch (e) { toast("Не удалось скопировать ссылку"); } });
    }
  }
})();
