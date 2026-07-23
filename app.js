const teams = window.NBA_DATA.teams;

const grid = document.querySelector("#teamGrid");
const search = document.querySelector("#teamSearch");
const filters = document.querySelectorAll(".filter");
const visibleCount = document.querySelector("#visibleCount");

let selectedFilter = "all";
let selectedTeam = teams.find((team) => team.abbr === "LAL") || teams[0];
let selectedPlayer = selectedTeam.players[0];

function playerId(team, player) {
  return `${team.abbr}-${player.name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function currency(value) {
  if (!value) return "待補";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function avatarMarkup(player, className) {
  const fallback = initials(player.name);
  if (!player.headshot) {
    return `<span class="${className}" aria-label="${player.name}">${fallback}</span>`;
  }
  return `<span class="${className}"><img src="${player.headshot}" alt="${player.name} headshot" onerror="this.parentElement.textContent='${fallback}'" /></span>`;
}

function renderCards() {
  const query = search.value.trim().toLowerCase();
  const visibleTeams = teams.filter((team) => {
    const matchesFilter = selectedFilter === "all" || team.conference === selectedFilter || team.division === selectedFilter;
    const playerHit = team.players.some((player) => player.name.toLowerCase().includes(query));
    const haystack = `${team.name} ${team.city} ${team.abbr} ${team.conference} ${team.division}`.toLowerCase();
    return matchesFilter && (haystack.includes(query) || playerHit);
  });

  visibleCount.textContent = visibleTeams.length;
  grid.innerHTML = "";

  for (const team of visibleTeams) {
    const salaryPlayers = team.players.filter((player) => player.salaries.length).length;
    const button = document.createElement("button");
    button.className = `team-card${team.abbr === selectedTeam.abbr ? " is-selected" : ""}`;
    button.type = "button";
    button.style.setProperty("--team-primary", team.color);
    button.innerHTML = `
      <img class="team-logo" src="${team.logo}" alt="${team.name} logo" />
      <h3>${team.name}</h3>
      <p>${team.city}</p>
      <div class="tag-row">
        <span class="tag">${team.conference}</span>
        <span class="tag">${team.division}</span>
        <span class="tag">${team.players.length} players</span>
        <span class="tag">${salaryPlayers} salaries</span>
      </div>
    `;
    button.addEventListener("click", () => {
      selectedTeam = team;
      selectedPlayer = team.players[0];
      renderPanel();
      renderCards();
    });
    grid.appendChild(button);
  }
}

function renderPanel() {
  document.documentElement.style.setProperty("--panel-color", selectedTeam.color);
  document.querySelector("#panelLogo").src = selectedTeam.logo;
  document.querySelector("#panelLogo").alt = `${selectedTeam.name} logo`;
  document.querySelector("#panelConference").textContent = `${selectedTeam.conference} · ${selectedTeam.division}`;
  document.querySelector("#panelName").textContent = selectedTeam.name;
  document.querySelector("#panelCity").textContent = selectedTeam.city;
  document.querySelector("#panelDivision").textContent = selectedTeam.division;
  document.querySelector("#panelStatus").textContent = "ESPN current roster snapshot；點球員可看完整頁";
  document.querySelector("#playerCount").textContent = selectedTeam.players.length;
  renderPlayers();
  renderPlayerDetail();
}

function renderPlayers() {
  const list = document.querySelector("#playerList");
  list.innerHTML = "";

  for (const player of selectedTeam.players) {
    const link = document.createElement("a");
    link.className = `player-button${player === selectedPlayer ? " is-active" : ""}`;
    link.href = `./player.html?id=${encodeURIComponent(playerId(selectedTeam, player))}`;
    link.innerHTML = `
      <span class="player-number">${player.jersey || "—"}</span>
      ${avatarMarkup(player, "player-thumb")}
      <span class="player-name">${player.name}</span>
      <span class="player-position">${player.position || "—"}</span>
    `;
    link.addEventListener("mouseenter", () => {
      selectedPlayer = player;
      renderPlayerDetail();
      document.querySelectorAll(".player-button").forEach((item) => item.classList.toggle("is-active", item === link));
    });
    list.appendChild(link);
  }
}

function renderPlayerDetail() {
  const box = document.querySelector("#playerDetail");
  if (!selectedPlayer) {
    box.innerHTML = "<p>沒有球員資料</p>";
    return;
  }

  const currentSalary = selectedPlayer.salaries[0];
  const salaryRows = currentSalary
    ? `<div class="salary-row"><span>${currentSalary.season} 當前薪資</span><strong>${currency(currentSalary.amount)}</strong></div>`
    : `<div class="salary-row"><span>目前薪資</span><strong>待補</strong></div>`;

  box.innerHTML = `
    <div class="player-detail-top">
      ${avatarMarkup(selectedPlayer, "player-portrait")}
      <div class="player-detail-title">
        <h3>${selectedPlayer.name}</h3>
        <p>#${selectedPlayer.jersey || "—"} · ${selectedPlayer.position || "—"} · ${selectedTeam.name}</p>
      </div>
    </div>
    <div class="detail-grid">
      <div class="detail-item">
        <span class="detail-label">身高</span>
        <span class="detail-value">${selectedPlayer.height || "待補"}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">來源</span>
        <span class="detail-value">${selectedPlayer.from || "Unknown"}</span>
      </div>
    </div>
    <div class="salary-list">${salaryRows}</div>
    <a class="open-player-link" href="./player.html?id=${encodeURIComponent(playerId(selectedTeam, selectedPlayer))}">打開完整球員頁</a>
  `;
}

filters.forEach((button) => {
  button.addEventListener("click", () => {
    selectedFilter = button.dataset.filter;
    filters.forEach((item) => item.classList.toggle("is-active", item === button));
    renderCards();
  });
});

search.addEventListener("input", renderCards);

renderPanel();
renderCards();
