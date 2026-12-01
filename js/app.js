function tryNextBrandLogo(imgEl){
  let list = [];
  try { list = JSON.parse(imgEl.dataset.candidates || "[]"); } catch(e) {}
  const idx = Number(imgEl.dataset.candIdx || "0") + 1;
  if (idx < list.length) {
    imgEl.dataset.candIdx = String(idx);
    imgEl.src = list[idx];
  } else {
    imgEl.style.display = "none";
  }
}

const DEFAULT_ACCENT = "#9333EA";
let pageAccent = DEFAULT_ACCENT;   // acento "de la pagina": morado, o el color del juego abierto

const GAMES_CONFIG = [
  {
    id: "valorant",
    genre: "Shooter táctico",
    blurb: "5v5 de precisión: rango competitivo, combate y agentes.",
    live: false,
    name: "VALORANT",
    desc: "Rango · K/D · Win rate",
    color: "#9E1B24",
    cardImage: "img/games/valorant.webp",
    bgLogo: "img/logos/valorant.webp",
    bgBase: "clear",   // "clear" = ya es transparente | "dark" = trae fondo negro | "light" = trae fondo blanco
    bgScale: 1.3       // tamaño del logo de fondo (1 = normal)
  },
  {
    id: "the-finals",
    genre: "Arena shooter",
    blurb: "Destrucción total por equipos. Tabla mundial actualizada cada 15 minutos.",
    live: true,
    name: "THE FINALS",
    desc: "Rango · Eliminaciones · Victorias",
    color: "#FF2442",
    tag: "NUEVO",
    cardImage: "img/games/the-finals.webp",
    bgLogo: "img/logos/the-finals.webp",
    bgBase: "clear",
    bgScale: 1
  },
  {
    id: "fortnite",
    genre: "Battle Royale",
    blurb: "Construye, sobrevive y gana. Victorias, eliminaciones y partidas.",
    live: false,
    name: "FORTNITE",
    desc: "Victorias · K/D · Partidas",
    color: "#00E5FF",
    cardImage: "img/games/fortnite.webp",
    bgLogo: "img/logos/fortnite.webp",
    bgBase: "clear",   // logo negro: se invierte y se le quita el fondo
    bgScale: 1
  },
  {
    id: "league-of-legends",
    genre: "MOBA",
    blurb: "Liga, LP y KDA de la Grieta del Invocador.",
    live: false,
    name: "LEAGUE OF LEGENDS",
    desc: "Liga · LP · KDA",
    color: "#C89B3C",
    cardImage: "img/games/league-of-legends.webp",
    bgLogo: "img/logos/league-of-legends.webp",
    bgBase: "clear",
    bgScale: 1
  },
  {
    id: "deadlock",
    genre: "Hero shooter",
    genres: ["Hero shooter", "MOBA"],
    blurb: "Almas, carriles y héroes: rango y victorias.",
    live: true,
    name: "DEADLOCK",
    desc: "Rango · Almas · Victorias",
    color: "#14B8A6",
    cardImage: "img/games/deadlock.webp",
    bgLogo: "img/logos/deadlock.webp",
    bgBase: "clear",
    bgScale: 1
  },
  {
    id: "rainbow-six-siege",
    genre: "Shooter táctico",
    blurb: "Asedio 5v5 con destrucción táctica: rango, K/D y victorias.",
    live: false,
    name: "RAINBOW SIX SIEGE",
    desc: "Rango · K/D · Win rate",
    color: "#2F7BFF",
    cardImage: "img/games/rainbow-six-siege.webp",
    bgLogo: "img/logos/rainbow-six-siege.webp",
    bgBase: "clear",
    bgScale: 1
  },
  {
    id: "apex-legends",
    genre: "Battle Royale",
    blurb: "Leyendas, escuadras y la arena de Apex: rango RP, kills y daño.",
    live: false,
    name: "APEX LEGENDS",
    desc: "Rango · Kills · Daño",
    color: "#A3E635",
    cardImage: "img/games/apex-legends.webp",
    bgLogo: "img/logos/apex-legends.webp",
    bgBase: "clear",
    bgScale: 1
  },
  {
    id: "battlefield-redsec",
    genre: "Battle Royale",
    blurb: "El battle royale de Battlefield: escuadras, vehículos y destrucción total.",
    live: false,
    name: "BATTLEFIELD REDSEC",
    desc: "Victorias · Kills · Partidas",
    color: "#FF5A1F",
    tag: "NUEVO",
    cardImage: "img/games/battlefield-redsec.webp",
    bgLogo: "img/logos/battlefield-redsec.svg",
    bgBase: "clear",
    bgScale: 1
  }
];

const games = GAMES_CONFIG;

function hexToRgb(hex) {
  const clean = String(hex || DEFAULT_ACCENT).replace("#", "");
  const full = clean.length === 3
    ? clean.split("").map(ch => ch + ch).join("")
    : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return "147,51,234";
  return `${(num >> 16) & 255},${(num >> 8) & 255},${num & 255}`;
}

// CRU3L es morado + negro. Solo dentro de un juego (su página o su vista rápida)
// la interfaz toma el color de ese juego.
function setAccentColor(hexColor) {
  const color = hexColor || DEFAULT_ACCENT;
  document.documentElement.style.setProperty("--accent", color);
  document.documentElement.style.setProperty("--accent-rgb", hexToRgb(color));
}

function initBackgroundLogos() {
  const stage = document.getElementById("bgLogoStage");
  if (!stage) return;
  stage.innerHTML = GAMES_CONFIG.map(g => `
    <div class="bg-logo-layer base-${esc(g.bgBase || "dark")}" style="--bg-scale:${Number(g.bgScale) || 1}" data-game-bg="${esc(g.name)}">
      <img src="${esc(g.bgLogo)}" alt="" loading="lazy" onerror="this.closest('.bg-logo-layer').dataset.broken='1';this.remove();">
    </div>
  `).join("");
}

function setActiveGameTheme(gameObj) {
  if (!gameObj) {
    setAccentColor(pageAccent);
    document.querySelectorAll(".bg-logo-layer").forEach(layer => layer.classList.remove("active"));
    return;
  }
  setAccentColor(gameObj.color);
  document.querySelectorAll(".bg-logo-layer").forEach(layer => {
    const match = layer.dataset.gameBg === gameObj.name && !layer.dataset.broken && layer.querySelector("img");
    layer.classList.toggle("active", Boolean(match));
  });
}

function renderFilterMenu() {
  const menu = document.getElementById("gameFilterMenu");
  if (!menu) return;
  menu.innerHTML = `<strong>FILTRAR RESULTADOS POR JUEGO</strong><div class="filter-bulk"><button type="button" onclick="setAllGameFilters(true)">Marcar todos</button><button type="button" onclick="setAllGameFilters(false)">Desmarcar todos</button></div>` + GAMES_CONFIG.map(g => `
    <label class="filter-option"><input type="checkbox" value="${esc(g.name)}" checked onchange="searchPlayers()"> ${esc(g.name)}</label>
  `).join("");
}

const demoPlayers = [
  {name:"Fauw",id:"Fauw#DEMO",game:"THE FINALS"},
  {name:"Fauw",id:"Fauw#DEMO",game:"FORTNITE"},
  {name:"Fauw",id:"Fauw#DEMO",game:"VALORANT"},
  {name:"Fauw",id:"Fauw#DEMO",game:"DEADLOCK"},
  {name:"Fauwx",id:"Fauwx#DEMO",game:"THE FINALS"},
  {name:"Fauw_",id:"Fauw_#DEMO",game:"FORTNITE"},
  {name:"Fauw",id:"Fauw#DEMO",game:"LEAGUE OF LEGENDS"}
];

function toggleGameFilter(event){
  event.stopPropagation();
  document.getElementById('gameFilterMenu').classList.toggle('open');
}
document.addEventListener('click',e=>{
  const menu=document.getElementById('gameFilterMenu');
  if(menu && !e.target.closest('.game-filter')) menu.classList.remove('open');
});
function selectedGames(){
  return [...document.querySelectorAll('#gameFilterMenu input[type="checkbox"]:checked')].map(x=>x.value);
}
function searchPlayers(){
  const query=(document.getElementById('playerSearch').value||'').trim().toLowerCase();
  const chosen=selectedGames();
  const totalGames=GAMES_CONFIG.length;
  document.getElementById('filterCount').textContent=chosen.length+'/'+totalGames;
  const box=document.getElementById('playerSearchResults');
  if(!query){box.classList.remove('visible');box.innerHTML='';return;}
  const matches=demoPlayers.filter(p=>
    chosen.includes(p.game) &&
    (p.name.toLowerCase().includes(query) || p.id.toLowerCase().includes(query))
  );
  box.classList.add('visible');
  box.innerHTML=`<div class="results-head"><strong>RESULTADOS DE BÚSQUEDA (${matches.length})</strong><span class="demo-label">DATOS DE DEMOSTRACIÓN</span></div>`+
    (matches.length ? matches.map((p,i)=>`<div class="player-result" role="button" tabindex="0" onclick="openPlayer(${i}, '${encodeURIComponent(p.game)}')" onkeydown="if(event.key==='Enter')openPlayer(${i}, '${encodeURIComponent(p.game)}')"><div><b>${p.name}</b><small>${p.id}</small></div><span class="result-game">${p.game}</span></div>`).join('') :
    `<div class="no-results">No encontramos jugadores con ese nombre en los juegos seleccionados. Prueba otro nombre o cambia los filtros.</div>`);
}

const profileDemoStats = {
  "THE FINALS": {
    matches:"128", wins:"74", winrate:"57.8%", kd:"1.84",
    extras:[["Eliminaciones","1,246"],["Asistencias","382"],["Rango","Platino II"]],
    history:[["#128","VICTORIA","Torneo","Hoy"],["#127","DERROTA","Cashout","Ayer"],["#126","VICTORIA","Cashout","Ayer"]]
  },
  "FORTNITE": {
    matches:"342", wins:"116", winrate:"33.9%", kd:"2.41",
    extras:[["Eliminaciones","824"],["Top 10","91"],["Modo principal","Battle Royale"]],
    history:[["#342","VICTORIA","Battle Royale","Hoy"],["#341","TOP 5","Zero Build","Ayer"],["#340","TOP 12","Battle Royale","Ayer"]]
  },
  "VALORANT": {
    matches:"516", wins:"278", winrate:"53.9%", kd:"1.21",
    extras:[["Rango","Diamante I"],["HS %","27.4%"],["ACS","228"]],
    history:[["#516","VICTORIA","Competitivo","Hoy"],["#515","DERROTA","Competitivo","Ayer"],["#514","VICTORIA","Competitivo","Ayer"]]
  },
  "DEADLOCK": {
    matches:"164", wins:"92", winrate:"56.1%", kd:"2.05",
    extras:[["Almas/min","812"],["Curación/soporte","18,400"],["Rango","Arcanista IV"]],
    history:[["#164","VICTORIA","Búsqueda de Patrón","Hoy"],["#163","VICTORIA","Búsqueda de Patrón","Ayer"],["#162","DERROTA","Búsqueda de Patrón","Ayer"]]
  },
  "LEAGUE OF LEGENDS": {
    matches:"389", wins:"211", winrate:"54.2%", kd:"3.18",
    extras:[["Rango","Esmeralda IV"],["LP","42"],["CS/min","7.2"]],
    history:[["#389","VICTORIA","Clasificatoria","Hoy"],["#388","DERROTA","Clasificatoria","Ayer"],["#387","VICTORIA","Clasificatoria","Ayer"]]
  }
};

let activeProfilePlayer = null;
function openPlayer(index, encodedGame){
  const query=(document.getElementById('playerSearch').value||'').trim().toLowerCase();
  const chosen=selectedGames();
  const matches=demoPlayers.filter(p=>chosen.includes(p.game)&&(p.name.toLowerCase().includes(query)||p.id.toLowerCase().includes(query)));
  const p=matches[index];
  if(!p)return;
  activeProfilePlayer=p;
  document.getElementById('playerProfileName').textContent=p.name;
  document.getElementById('playerAvatar').textContent=p.name.charAt(0).toUpperCase();
  document.getElementById('playerProfileGame').textContent='Jugador · '+p.id;
  document.getElementById('playerCruelPoints').textContent='—';
  document.getElementById('playerCruelRank').textContent='Posición general: —';
  const playerGames=demoPlayers.filter(x=>x.name.toLowerCase()===p.name.toLowerCase()).map(x=>x.game);
  const uniqueGames=[...new Set(playerGames)];
  const options=document.getElementById('profileGameOptions');
  options.innerHTML=uniqueGames.map(game=>`<button type="button" class="profile-game-option ${game===p.game?'active':''}" onclick="selectProfileGame('${game.replace(/'/g,"\\'")}')">${game}</button>`).join('');
  document.getElementById('profileGamePicker').classList.remove('open');
  options.hidden=true;
  selectProfileGame(p.game);
  showPage('playerProfile');
}
function toggleProfileGameMenu(){
  const picker=document.getElementById('profileGamePicker');
  const options=document.getElementById('profileGameOptions');
  picker.classList.toggle('open');
  options.hidden=!picker.classList.contains('open');
}
function selectProfileGame(game){
  document.getElementById('profileGameCurrentName').textContent=game;
  document.querySelectorAll('.profile-game-option').forEach(t=>t.classList.toggle('active',t.textContent===game));
  document.getElementById('profileGamePicker').classList.remove('open');
  document.getElementById('profileGameOptions').hidden=true;
  const s=profileDemoStats[game]||{matches:"—",wins:"—",winrate:"—",kd:"—",extras:[],history:[]};
  document.getElementById('profileSelectedGame').textContent=game;
  document.getElementById('profileGameEyebrow').textContent=game;
  document.getElementById('profileGameStatus').textContent='DATOS DE DEMOSTRACIÓN';
  document.getElementById('playerProfileGame').textContent='Jugador · '+(activeProfilePlayer?activeProfilePlayer.id:'');
  const base=[["Partidas",s.matches],["Victorias",s.wins],["Win rate",s.winrate],["K/D",s.kd]];
  document.getElementById('playerStatsGrid').innerHTML=base.map(([label,value])=>`<div class="detail-stat"><span>${label}</span><b>${value}</b></div>`).join('');
  document.getElementById('playerExtraStats').innerHTML=(s.extras||[]).map(([label,value])=>`<div class="profile-extra-stat"><span>${label}</span><b>${value}</b></div>`).join('');
  document.getElementById('playerMatchRows').innerHTML=(s.history||[]).length?s.history.map(row=>`<tr><td>${row[0]}</td><td class="${row[1]==='VICTORIA'||row[1]==='TOP 1'?'match-win':row[1]==='DERROTA'?'match-loss':''}">${row[1]}</td><td>${row[2]}</td><td>${row[3]}</td></tr>`).join(''):'<tr><td colspan="4">No hay partidas de demostración para este juego.</td></tr>';
}

function handleCardImageError(imgEl, gameName){
  const mediaWrap = imgEl && imgEl.closest(".game-media");
  if (!mediaWrap || mediaWrap.querySelector(".game-fallback-art")) return;
  imgEl.remove();
  const fallback = document.createElement("div");
  fallback.className = "game-fallback-art";
  fallback.textContent = gameName;
  mediaWrap.appendChild(fallback);
}

function jsq(v){return String(v).replace(/\\/g,"\\\\").replace(/'/g,"\\'")}
function genresOf(g){return g.genres||(g.genre?[g.genre]:[])}
function statusPill(g){return g.live?'<span class="pill live">En vivo</span>':'<span class="pill soon">Próximamente</span>'}
function card(g, idx = 0){
  const delay = Math.min(idx * 75, 450);
  const n = jsq(g.name);
  return `
    <article class="game scroll-reveal" style="--game-color:${esc(g.color)};--stagger-delay:${delay}ms" tabindex="0" role="button"
      aria-label="Abrir ${esc(g.name)}" data-game-name="${esc(g.name)}"
      onclick="openGame('${n}')"
      onkeydown="if(event.target===this&&(event.key==='Enter'||event.key===' ')){event.preventDefault();openGame('${n}')}">
      ${g.tag ? `<span class="tag">${esc(g.tag)}</span>` : ""}
      <span class="card-status">${statusPill(g)}</span>
      <div class="game-media">
        <img src="${esc(g.cardImage)}" alt="" loading="lazy" onerror="handleCardImageError(this, '${n}')">
      </div>
      <button class="quick" type="button" aria-label="Vista rápida de ${esc(g.name)}" onclick="event.stopPropagation();openQuickView('${n}')"><svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><span>Vista rápida</span></button>
      <div class="game-info">
        <div><span class="genre">${esc(genresOf(g).join(" · "))}</span><strong>${esc(g.name)}</strong><small>${esc(g.desc)}</small></div>
        <span class="arrow" aria-hidden="true">→</span>
      </div>
    </article>
  `;
}

/* 3D tilt + glare following the pointer */
function bindTilt(){
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(hover: hover)").matches) return;
  document.querySelectorAll(".game:not([data-tilt])").forEach(el => {
    el.dataset.tilt = "1";
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      const cl = v => Math.min(1, Math.max(0, v));
      const x = cl((e.clientX - r.left) / r.width), y = cl((e.clientY - r.top) / r.height);
      el.classList.add("tilting");
      el.style.setProperty("--ry", ((x - .5) * 10).toFixed(2) + "deg");
      el.style.setProperty("--rx", ((.5 - y) * 10).toFixed(2) + "deg");
      el.style.setProperty("--gx", (x * 100) + "%");
      el.style.setProperty("--gy", (y * 100) + "%");
    });
    el.addEventListener("pointerleave", () => {
      el.classList.remove("tilting");
      el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg");
    });
  });
}

/* Featured carousel */
const FEAT_MS = 6500;
let featIdx = 0, featTimer = null;
function renderFeatured(){
  const slides = document.getElementById("featSlides"), thumbs = document.getElementById("featThumbs");
  if (!slides) return;
  document.getElementById("featStage").style.setProperty("--feat-ms", FEAT_MS + "ms");
  slides.innerHTML = games.map((g, i) => `
    <div class="feat-slide" data-i="${i}" aria-hidden="true">
      <img src="${esc(g.cardImage)}" alt="" ${i ? 'loading="lazy"' : ""}>
      <div class="feat-copy">
        <div>${statusPill(g)}</div>
        <h2>${esc(g.name)}</h2>
        <p>${esc(g.blurb || g.desc)}</p>
        <div class="feat-actions">
          <button class="btn btn-primary" type="button" onclick="openGame('${jsq(g.name)}')">Ver tracker <span class="arr">→</span></button>
          <button class="btn btn-ghost" type="button" onclick="openQuickView('${jsq(g.name)}')">Vista rápida</button>
        </div>
      </div>
    </div>`).join("");
  thumbs.innerHTML = games.map((g, i) => `
    <button class="feat-thumb" type="button" role="tab" aria-label="${esc(g.name)}" onclick="goFeatured(${i}, true)">
      <img src="${esc(g.cardImage)}" alt="" loading="lazy"><span class="bar"></span>
    </button>`).join("");
  const stage = document.getElementById("featStage");
  stage.addEventListener("pointerenter", () => { stage.classList.add("paused"); clearTimeout(featTimer); setActiveGameTheme(games[featIdx]); });
  stage.addEventListener("pointerleave", () => { stage.classList.remove("paused"); setActiveGameTheme(null); goFeatured(featIdx); });
  thumbs.querySelectorAll(".feat-thumb").forEach((t, i) => {
    t.addEventListener("pointerenter", () => setActiveGameTheme(games[i]));
    t.addEventListener("pointerleave", () => { if (stage.classList.contains("paused")) setActiveGameTheme(games[featIdx]); });
    t.addEventListener("focus", () => setActiveGameTheme(games[i]));
    t.addEventListener("blur", () => setActiveGameTheme(null));
  });
  let sx = null;
  stage.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", e => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 40) goFeatured((featIdx + (dx < 0 ? 1 : -1) + games.length) % games.length, true);
  });
  goFeatured(0);
}
function goFeatured(i, user){
  featIdx = i;
  document.querySelectorAll(".feat-slide").forEach((el, j) => { el.classList.toggle("active", j === i); el.setAttribute("aria-hidden", j === i ? "false" : "true"); });
  document.querySelectorAll(".feat-thumb").forEach((el, j) => {
    el.classList.remove("active"); void el.offsetWidth;
    el.classList.toggle("active", j === i); el.setAttribute("aria-selected", j === i);
  });
  if (document.getElementById("featStage").classList.contains("paused")) setActiveGameTheme(games[i]);
  clearTimeout(featTimer);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!document.getElementById("featStage").classList.contains("paused") || user)
    featTimer = setTimeout(() => goFeatured((featIdx + 1) % games.length), FEAT_MS);
}

/* Ticker + genre chips */
function renderTicker(){
  const t = document.getElementById("tickerTrack"); if (!t) return;
  const words = games.map(g => g.name).concat(["PLAY", "TRACK", "IMPROVE"]);
  const row = words.map(w => `<span>${esc(w)}</span>`).join("");
  t.innerHTML = row + row + row + row;
}
let activeGenre = "Todos";
function renderChips(){
  const box = document.getElementById("genreChips"); if (!box) return;
  const genres = ["Todos", ...new Set(games.flatMap(genresOf))];
  box.innerHTML = genres.map(g => `<button type="button" class="chip ${g === activeGenre ? "active" : ""}" aria-pressed="${g === activeGenre}" onclick="setGenre('${jsq(g)}')">${esc(g)}</button>`).join("");
}
function setGenre(g){
  activeGenre = g; renderChips();
  const list = g === "Todos" ? games : games.filter(x => genresOf(x).includes(g));
  document.getElementById("homeGames").innerHTML = list.map((x, i) => card(x, i)).join("");
  bindGameHoverListeners(); bindTilt(); initScrollAnimations();
}

/* Quick view modal */
let qvLastFocus = null;
function openQuickView(name){
  const g = GAMES_CONFIG.find(x => x.name === name); if (!g) return;
  qvLastFocus = document.activeElement;
  document.getElementById("qvImg").src = g.cardImage;
  document.getElementById("qvTitle").textContent = g.name;
  document.getElementById("qvGenre").textContent = genresOf(g).join(" · ");
  document.getElementById("qvGenre").style.setProperty("--game-color", g.color);
  document.getElementById("qvStatus").innerHTML = statusPill(g);
  document.getElementById("qvBlurb").textContent = g.blurb || "";
  document.getElementById("qvMetrics").innerHTML = String(g.desc).split("·").map(m => `<li>${esc(m.trim())}</li>`).join("");
  document.getElementById("qvFeature").innerHTML = g.live
    ? "<span>📊</span><div><b>Leaderboard mundial disponible.</b><br>Todas las temporadas y modos, con buscador de jugadores y clubes.</div>"
    : "<span>⏳</span><div><b>Tracker en preparación.</b><br>Mostraremos estadísticas reales cuando conectemos una fuente oficial o compatible.</div>";
  const go = document.getElementById("qvGo");
  go.onclick = () => { closeQuickView(); openGame(g.name); };
  setAccentColor(g.color);
  const qv = document.getElementById("quickView");
  qv.classList.add("open");
  document.body.style.overflow = "hidden";
  setTimeout(() => go.focus(), 50);
}
function closeQuickView(){
  const qv = document.getElementById("quickView");
  if (!qv.classList.contains("open")) return;
  qv.classList.remove("open");
  document.body.style.overflow = "";
  setAccentColor(pageAccent);
  if (qvLastFocus && qvLastFocus.focus) qvLastFocus.focus();
}
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeQuickView();
  if (e.key === "Tab" && document.getElementById("quickView").classList.contains("open")) {
    const f = [...document.querySelectorAll("#qvCard button")];
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
function focusPlayerSearch(){
  if (!document.getElementById("home").classList.contains("active")) showPage("home");
  setTimeout(() => { const i = document.getElementById("playerSearch"); i.scrollIntoView({ behavior: "smooth", block: "center" }); i.focus({ preventScroll: true }); }, 80);
}

function bindGameHoverListeners(){
  document.querySelectorAll(".game[data-game-name]").forEach(el => {
    const gameObj = GAMES_CONFIG.find(item => item.name === el.dataset.gameName);
    if (!gameObj) return;
    el.addEventListener("pointerenter", () => setActiveGameTheme(gameObj));
    el.addEventListener("pointerleave", () => setActiveGameTheme(null));
    el.addEventListener("focus", () => setActiveGameTheme(gameObj));
    el.addEventListener("blur", () => setActiveGameTheme(null));
  });
}

let revealObserver = null;
let scrollFallbackBound = false;
function initScrollAnimations(){
  if (revealObserver) {
    revealObserver.disconnect();
  }
  const targets = [...document.querySelectorAll(".scroll-reveal")];
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || !("IntersectionObserver" in window)) {
    targets.forEach(el => {
      el.classList.remove("reveal-pending");
      el.classList.add("revealed");
    });
    return;
  }

  targets.forEach(el => {
    const rect = el.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.98 && rect.bottom > 0;
    if (inView) {
      el.classList.remove("reveal-pending");
      el.classList.add("revealed");
    } else if (!el.classList.contains("revealed")) {
      el.classList.add("reveal-pending");
    }
  });

  revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting || entry.intersectionRatio > 0) {
        entry.target.classList.remove("reveal-pending");
        entry.target.classList.add("revealed");
        obs.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.01,
    rootMargin: "0px 0px -24px 0px"
  });

  targets.forEach(el => {
    if (!el.classList.contains("revealed")) {
      revealObserver.observe(el);
    }
  });

  if (!scrollFallbackBound) { scrollFallbackBound = true; window.addEventListener("scroll", () => {
    const vh = window.innerHeight || 900;
    document.querySelectorAll(".scroll-reveal.reveal-pending").forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < vh) {
        el.classList.remove("reveal-pending");
        el.classList.add("revealed");
        if (revealObserver) revealObserver.unobserve(el);
      }
    });
  }, { passive: true }); }
}

function render(){
  document.getElementById('homeGames').innerHTML = games.map((g, i) => card(g, i)).join('');
  document.getElementById('allGames').innerHTML = games.map((g, i) => card(g, i)).join('');
  bindGameHoverListeners();
  bindTilt();
  initScrollAnimations();
}

function showPage(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===id));
  if(id!=='detail')pageAccent=DEFAULT_ACCENT;
  setActiveGameTheme(null);
  if(id==='home')document.querySelectorAll('#home .scroll-reveal').forEach(el=>{el.classList.remove('revealed');el.classList.add('reveal-pending')});
  window.scrollTo({top:0,behavior:'smooth'});
  setTimeout(initScrollAnimations, 60);
}

function openGame(name){
  document.getElementById('detailTitle').textContent=name;
  const matchedGame = GAMES_CONFIG.find(g => g.name === name);
  if(matchedGame){const im=document.getElementById('detailImg');im.style.animation='none';im.src=matchedGame.cardImage;void im.offsetWidth;im.style.animation='';document.getElementById('detailStatus').innerHTML=statusPill(matchedGame);}
  pageAccent = matchedGame ? matchedGame.color : DEFAULT_ACCENT;
  setAccentColor(pageAccent);
  const fin=name==='THE FINALS';
  document.getElementById('finalsBoard').classList.toggle('hidden',!fin);
  const dl=name==='DEADLOCK';
  document.getElementById('deadlockBoard').classList.toggle('hidden',!dl);
  document.getElementById('globalPlaceholder').classList.toggle('hidden',fin||dl);
  showPage('detail');
  if(matchedGame) setAccentColor(matchedGame.color);
  if(fin&&!fbList.length)fbInit();
  if(dl&&!dlIndex.length)dlInit();
}

document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.getElementById('search').addEventListener('input',e=>{
  let q=e.target.value.toLowerCase();
  const filtered = games.filter(g=>g.name.toLowerCase().includes(q));
  document.getElementById('allGames').innerHTML = filtered.map((g, i) => card(g, i)).join('');
  bindGameHoverListeners();
  bindTilt();
  initScrollAnimations();
});

const FB_HIDE=['steamName','psnName','xboxName','clubUuid','leagueNumber','officialClubName','clubTag','name','rank'];
let fbRows=[],fbPage=0,fbList=[];
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function fbScript(src){return new Promise((ok,no)=>{const t=document.createElement('script');t.src=src;t.onload=ok;t.onerror=no;document.head.appendChild(t)})}
async function fbInit(){
  const st=document.getElementById('fbStatus');
  if(!window.FINALS_INDEX){try{await fbScript('data/finals/index.js')}catch(e){st.textContent='Todavía no hay datos. Corre descargar_finals.py y vuelve a abrir esta página.';return}}
  fbList=window.FINALS_INDEX;
  const groups=[...new Set(fbList.map(t=>t.group))].reverse();
  document.getElementById('fbSeason').innerHTML=groups.map(g=>`<option>${esc(g)}</option>`).join('');
  fbSeason();
}
function fbSeason(){
  const g=document.getElementById('fbSeason').value;
  document.getElementById('fbMode').innerHTML=fbList.filter(t=>t.group===g).map(t=>`<option value="${esc(t.id)}">${esc(t.mode)}</option>`).join('');
  fbLoad();
}
async function fbLoad(){
  const id=document.getElementById('fbMode').value,st=document.getElementById('fbStatus');
  st.textContent='Cargando...';
  if(!(window.FINALS_DATA||{})[id])document.getElementById('fbTable').innerHTML='<tbody>'+Array.from({length:8},()=>'<tr class="skel-row"><td colspan="9"><span></span></td></tr>').join('')+'</tbody>';
  window.FINALS_DATA=window.FINALS_DATA||{};
  if(!window.FINALS_DATA[id]){try{await fbScript('data/finals/'+id+'.js')}catch(e){fbRows=[];fbDraw();st.textContent='No se pudo cargar esta tabla.';return}}
  fbRows=window.FINALS_DATA[id]||[];fbPage=0;fbDraw();
}
const FB_ICONS={bronze:'img/leagues/bronze.png',silver:'img/leagues/silver.png',gold:'img/leagues/gold.png',platinum:'img/leagues/platinum.png',diamond:'img/leagues/diamond.png',ruby:'img/leagues/ruby.png'};
const FB_LEAGUE={bronze:'#cd7f32',silver:'#c0c7d1',gold:'#f5c542',platinum:'#7fe0d6',diamond:'#5ab4ff',emerald:'#2ecc71',ruby:'#e0245e'};
const FB_ORD=['league','rankScore','cashouts','fame','fans','sponsor','xp','level','change'];
const FB_LABEL={league:'Liga',rankScore:'Puntos',change:'Cambio',cashouts:'Cashouts',fame:'Fama',fans:'Fans',sponsor:'Sponsor',xp:'XP',level:'Nivel'};
function fbVal(c,v){if(typeof v!=='number')return v;if(c==='change')return(v>0?'+':'')+v;return v.toLocaleString('es')}
function fbLeague(v){
  const t=String(v==null?'':v).trim();
  if(!t)return '';
  const m=t.match(/^(.*?)\s*(\d+)?$/),k=m[1].toLowerCase(),col=FB_LEAGUE[k]||'#b34dff';
  const pic=FB_ICONS[k]?`<img src="${FB_ICONS[k]}" alt="">`:`<svg viewBox="0 0 32 32" width="30" height="30"><polygon points="16,2 29,12 16,30 3,12" fill="${col}"/><polygon points="16,2 29,12 16,12" fill="#fff" fill-opacity=".3"/><polygon points="3,12 29,12 16,30" fill="#000" fill-opacity=".22"/></svg>`;
  return `<div class="lg" title="${esc(t)}">${pic}${m[2]?`<small>${m[2]}</small>`:''}</div>`;
}
function fbDraw(){
  const q=document.getElementById('fbName').value.trim().toLowerCase();
  const rows=q?fbRows.filter(r=>[r.name,r.steamName,r.psnName,r.xboxName,r.clubTag].some(v=>String(v||'').toLowerCase().includes(q))):fbRows;
  const size=100,pages=Math.max(1,Math.ceil(rows.length/size));
  fbPage=Math.max(0,Math.min(fbPage,pages-1));
  const cols=rows.length?Object.keys(rows[0]).filter(k=>!FB_HIDE.includes(k)).sort((a,b)=>{const i=FB_ORD.indexOf(a),j=FB_ORD.indexOf(b);return(i<0?50:i)-(j<0?50:j)}):[];
  const slice=rows.slice(fbPage*size,fbPage*size+size);
  document.getElementById('fbTable').innerHTML=rows.length?'<thead><tr><th>#</th><th>Jugador</th>'+cols.map(c=>`<th class="c">${esc(FB_LABEL[c]||c)}</th>`).join('')+'</tr></thead><tbody>'+slice.map((r,i)=>{
    const pos=r.rank==null?fbPage*size+i+1:r.rank;
    return `<tr class="${pos<=3?'fb-top':''}"><td>${esc(pos)}</td><td>${r.clubTag?'['+esc(r.clubTag)+'] ':''}${esc(r.name)}</td>`+cols.map(c=>`<td class="c">${c==='league'?fbLeague(r[c]):esc(fbVal(c,r[c]))}</td>`).join('')+'</tr>';
  }).join('')+'</tbody>':'';
  document.getElementById('fbStatus').textContent=rows.length.toLocaleString('es')+' jugadores'+(rows.length?'':' · sin resultados');
  const dis=n=>n?'':' disabled';
  document.getElementById('fbPager').innerHTML=rows.length>size?`<button class="back" onclick="fbPage=0;fbDraw()"${dis(fbPage)}>« Primera</button><button class="back" onclick="fbPage--;fbDraw()"${dis(fbPage)}>←</button>Página ${fbPage+1} de ${pages}<button class="back" onclick="fbPage++;fbDraw()"${dis(fbPage<pages-1)}>→</button><button class="back" onclick="fbPage=${pages-1};fbDraw()"${dis(fbPage<pages-1)}>Última »</button>`:'';
}

let sfxOn=true,sfxCtx=null,sfxBuf=null,sfxLast=0;
try{sfxOn=localStorage.getItem('sfx')!=='off'}catch(e){}
const SFX_SEL='.feat-thumb,.chip,.quick,.btn,.icon-btn,.cta-btn,.brand,nav button,.game,.back,.primary,.hero button,.filter-toggle,.tracker-tab,.fb-pager button,.profile-game-current,.profile-game-option,.player-result';
function sfxInit(){
  if(sfxCtx)return;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  sfxCtx=new AC();
  const n=Math.floor(sfxCtx.sampleRate*0.5),b=sfxCtx.createBuffer(1,n,sfxCtx.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  sfxBuf=b;
}
function sfxWind(){
  if(!sfxOn||!sfxCtx||sfxCtx.state!=='running')return;
  const t=sfxCtx.currentTime;if(t-sfxLast<0.15)return;sfxLast=t;
  const src=sfxCtx.createBufferSource(),f=sfxCtx.createBiquadFilter(),g=sfxCtx.createGain();
  src.buffer=sfxBuf;f.type='lowpass';f.Q.value=0.4;
  f.frequency.setValueAtTime(300,t);f.frequency.linearRampToValueAtTime(800,t+0.2);f.frequency.linearRampToValueAtTime(450,t+0.42);
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.03,t+0.14);g.gain.linearRampToValueAtTime(0.0001,t+0.42);
  src.connect(f);f.connect(g);g.connect(sfxCtx.destination);src.start(t);src.stop(t+0.45);
}
function sfxPop(){
  if(!sfxOn||!sfxCtx||sfxCtx.state!=='running')return;
  const t=sfxCtx.currentTime,o=sfxCtx.createOscillator(),g=sfxCtx.createGain();
  o.type='sine';o.frequency.setValueAtTime(420,t);o.frequency.exponentialRampToValueAtTime(150,t+0.09);
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.1,t+0.008);g.gain.exponentialRampToValueAtTime(0.0001,t+0.12);
  o.connect(g);g.connect(sfxCtx.destination);o.start(t);o.stop(t+0.14);
}
function sfxLabel(){const b=document.getElementById('sfxBtn');b.classList.toggle('on',sfxOn);b.setAttribute('aria-pressed',sfxOn);document.getElementById('sfxText').textContent=sfxOn?'Sonido':'Silencio'}
function sfxToggle(){
  sfxOn=!sfxOn;try{localStorage.setItem('sfx',sfxOn?'on':'off')}catch(e){}
  sfxLabel();sfxInit();if(sfxCtx&&sfxCtx.state==='suspended')sfxCtx.resume();if(sfxOn&&sfxCtx.state==='running')sfxPop();
}
const CLICK_SEL='button,a,select,.game,.player-result,.profile-game-current,.profile-game-option,.filter-option';
document.addEventListener('pointerdown',e=>{
  sfxInit();if(!sfxCtx)return;
  const hit=e.target.closest&&e.target.closest(CLICK_SEL);
  if(sfxCtx.state==='suspended')sfxCtx.resume().then(()=>{if(hit)sfxPop()});else if(hit)sfxPop();
});
document.addEventListener('mouseover',e=>{const el=e.target.closest&&e.target.closest(SFX_SEL);if(el&&!el.contains(e.relatedTarget))sfxWind()});

setAccentColor(DEFAULT_ACCENT);
initBackgroundLogos();
renderFilterMenu();
sfxLabel();
render();
renderFeatured();
loadHomeTop();
renderTicker();
renderChips();

/* ---------- Home: top The Finals + live counters ---------- */
function countUp(el){
  const target = Number(el.dataset.count) || 0;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = target.toLocaleString("es"); return; }
  const t0 = performance.now(), dur = 1400;
  const step = now => {
    const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
    el.textContent = Math.round(target * e).toLocaleString("es");
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
let countersObserver = null;
function armCounters(){
  const els = [...document.querySelectorAll(".stat b[data-count]")];
  if (countersObserver) countersObserver.disconnect();
  if (!("IntersectionObserver" in window)) { els.forEach(countUp); return; }
  countersObserver = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { countUp(en.target); countersObserver.unobserve(en.target); } });
  }, { threshold: .4 });
  els.forEach(el => countersObserver.observe(el));
}
function setCount(id, n){ const el = document.getElementById(id); if (el) el.dataset.count = n; }

async function loadHomeTop(){
  setCount("statGames", games.length);
  const podium = document.getElementById("podium"), list = document.getElementById("topList");
  try {
    if (!window.FINALS_INDEX) await fbScript("data/finals/index.js");
    const idx = window.FINALS_INDEX || [];
    const latestGroup = idx.length ? idx[idx.length - 1].group : null;
    const entry = idx.find(t => t.group === latestGroup && t.mode === "Principal") || idx.filter(t => t.group === latestGroup)[0];
    setCount("statSeasons", new Set(idx.map(t => t.group)).size);
    if (!entry) throw new Error("sin datos");
    window.FINALS_DATA = window.FINALS_DATA || {};
    if (!window.FINALS_DATA[entry.id]) await fbScript("data/finals/" + entry.id + ".js");
    const rows = window.FINALS_DATA[entry.id] || [];
    setCount("statPlayers", rows.length);
    setCount("statTop", rows[0] && typeof rows[0].rankScore === "number" ? rows[0].rankScore : 0);
    document.querySelector("#topFinals .eyebrow").textContent = "Más buscados · The Finals · " + latestGroup;
    const pod = rows.slice(0, 3), order = [1, 0, 2];
    podium.innerHTML = order.filter(i => pod[i]).map(i => {
      const r = pod[i];
      return `<button type="button" class="pod pod-${i + 1}" onclick="openFinalsPlayer('${jsq(r.name)}')">
        <span class="pod-rank">${i + 1}</span>
        <span class="pod-league">${fbLeague(r.league)}</span>
        <strong>${esc(String(r.name).split("#")[0])}</strong>
        <small>${r.clubTag ? "[" + esc(r.clubTag) + "] " : ""}${esc(r.league || "")}</small>
        <b>${typeof r.rankScore === "number" ? r.rankScore.toLocaleString("es") : "—"}<em> pts</em></b>
      </button>`;
    }).join("");
    list.innerHTML = rows.slice(3, 8).map((r, k) => `
      <button type="button" class="top-row" onclick="openFinalsPlayer('${jsq(r.name)}')">
        <span class="top-pos">${k + 4}</span><span class="top-name">${esc(r.name)}</span>
        <span class="top-league">${fbLeague(r.league)}</span>
        <span class="top-pts">${typeof r.rankScore === "number" ? r.rankScore.toLocaleString("es") : "—"}</span>
      </button>`).join("");
  } catch (e) {
    podium.innerHTML = '<p class="empty">El top se mostrará cuando el leaderboard de The Finals tenga datos.</p>';
  }
  armCounters();
}
async function openFinalsPlayer(name){
  openGame("THE FINALS");
  const box = document.getElementById("fbName");
  box.value = String(name).split("#")[0];
  const wait = () => new Promise(r => setTimeout(r, 120));
  for (let i = 0; i < 40 && !fbRows.length; i++) await wait();
  fbPage = 0; fbDraw();
}

function setAllGameFilters(on){
  document.querySelectorAll('#gameFilterMenu input[type="checkbox"]').forEach(c => c.checked = on);
  searchPlayers();
}

/* ---------- Deadlock leaderboard ---------- */
let dlIndex = [], dlRows = [], dlPage = 0, dlRegion = null;
async function dlInit(){
  const st = document.getElementById("dlStatus");
  if (!window.DEADLOCK_INDEX) {
    try { await fbScript("data/deadlock/index.js"); }
    catch (e) { st.textContent = "Todavía no hay datos. Corre descargar_deadlock.py y vuelve a abrir esta página."; return; }
  }
  dlIndex = window.DEADLOCK_INDEX || [];
  document.getElementById("dlRegions").innerHTML = dlIndex.map(r =>
    `<button type="button" role="tab" data-r="${esc(r.id)}" onclick="dlLoad('${jsq(r.id)}')">${esc(r.region)}</button>`).join("");
  if (dlIndex.length) dlLoad(dlIndex[0].id);
}
async function dlLoad(id){
  dlRegion = id; dlPage = 0;
  document.querySelectorAll("#dlRegions button").forEach(b => { const on = b.dataset.r === id; b.classList.toggle("active", on); b.setAttribute("aria-selected", on); });
  const st = document.getElementById("dlStatus");
  window.DEADLOCK_DATA = window.DEADLOCK_DATA || {};
  if (!window.DEADLOCK_DATA[id]) {
    st.textContent = "Cargando…";
    document.getElementById("dlTable").innerHTML = "<tbody>" + Array.from({length: 8}, () => '<tr class="skel-row"><td colspan="3"><span></span></td></tr>').join("") + "</tbody>";
    try { await fbScript("data/deadlock/" + id + ".js"); }
    catch (e) { dlRows = []; dlDraw(); st.textContent = "No se pudo cargar esta región."; return; }
  }
  dlRows = window.DEADLOCK_DATA[id] || [];
  dlDraw();
}
function dlHeroes(ids){
  const names = window.DEADLOCK_HEROES || {};
  const list = (ids || []).map(i => names[String(i)]).filter(Boolean);
  return list.length ? list.map(n => `<span class="hero-chip">${esc(n)}</span>`).join("") : "—";
}
function dlDraw(){
  const q = document.getElementById("dlName").value.trim().toLowerCase();
  const rows = q ? dlRows.filter(r => String(r.name).toLowerCase().includes(q)) : dlRows;
  const size = 100, pages = Math.max(1, Math.ceil(rows.length / size));
  dlPage = Math.max(0, Math.min(dlPage, pages - 1));
  const slice = rows.slice(dlPage * size, dlPage * size + size);
  const hasHeroes = Object.keys(window.DEADLOCK_HEROES || {}).length > 0;
  document.getElementById("dlTable").innerHTML = rows.length
    ? "<thead><tr><th>#</th><th>Jugador</th>" + (hasHeroes ? "<th>Héroes principales</th>" : "") + "</tr></thead><tbody>" +
      slice.map(r => `<tr class="${r.rank <= 3 ? "fb-top" : ""}"><td>${esc(r.rank)}</td><td>${esc(r.name)}</td>${hasHeroes ? `<td>${dlHeroes(r.heroes)}</td>` : ""}</tr>`).join("") + "</tbody>"
    : "";
  const upd = window.DEADLOCK_UPDATED ? " · actualizado " + window.DEADLOCK_UPDATED : "";
  document.getElementById("dlStatus").textContent = rows.length.toLocaleString("es") + " jugadores" + (rows.length ? "" : " · sin resultados") + upd;
  const dis = n => n ? "" : " disabled";
  document.getElementById("dlPager").innerHTML = rows.length > size
    ? `<button class="back" onclick="dlPage=0;dlDraw()"${dis(dlPage)}>« Primera</button><button class="back" onclick="dlPage--;dlDraw()"${dis(dlPage)}>←</button>Página ${dlPage + 1} de ${pages}<button class="back" onclick="dlPage++;dlDraw()"${dis(dlPage < pages - 1)}>→</button><button class="back" onclick="dlPage=${pages - 1};dlDraw()"${dis(dlPage < pages - 1)}>Última »</button>`
    : "";
}
