const teams = window.NBA_DATA.teams;
const page = document.querySelector("#playerPage");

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

function findPlayer() {
  const id = new URLSearchParams(window.location.search).get("id");
  for (const team of teams) {
    for (const player of team.players) {
      if (playerId(team, player) === id) {
        return { team, player };
      }
    }
  }
  return null;
}

function salaryTypeLabel(salary) {
  return salary.option || "一般薪資";
}

function pathSteps(player) {
  const source = player.pathSummary || player.from || "Unknown";
  return [
    { label: "進 NBA 前來源", value: source, meta: player.pathType || "Unknown" },
    { label: "目前 NBA 球隊", value: player.team, meta: "2026-27 roster snapshot" },
  ];
}

const result = findPlayer();

if (!result) {
  page.innerHTML = `
    <section class="not-found-card">
      <h1>找不到球員</h1>
      <p>可能是網址被改過，回到總覽重新選一位球員。</p>
      <a class="back-link" href="./index.html">回到 30 隊總覽</a>
    </section>
  `;
} else {
  const { team, player } = result;
  const currentSalary = player.salaries[0] || null;
  document.title = `${player.name} · NBA 球員資料`;
  document.documentElement.style.setProperty("--panel-color", team.color);

  const salaryRows = player.salaries.length
    ? player.salaries.map((salary) => `
      <tr>
        <td>${salary.season}</td>
        <td>${salary.team}</td>
        <td>${salaryTypeLabel(salary)}</td>
        <td>${currency(salary.amount)}</td>
      </tr>
    `).join("")
    : `<tr><td colspan="4">目前薪資資料待補</td></tr>`;

  const timeline = pathSteps(player).map((step, index) => `
    <div class="path-step">
      <span class="path-index">${index + 1}</span>
      <div>
        <p>${step.label}</p>
        <strong>${step.value}</strong>
        <small>${step.meta}</small>
      </div>
    </div>
  `).join("");

  page.innerHTML = `
    <section class="player-hero-card">
      <div class="player-hero-portrait">
        ${avatarMarkup(player, "player-page-portrait")}
      </div>
      <div class="player-hero-copy">
        <p class="eyebrow">${team.name} · ${team.conference} · ${team.division}</p>
        <h1>${player.name}</h1>
        <p class="hero-text">#${player.jersey || "—"} · ${player.position || "—"} · ${player.height || "身高待補"} · ${player.weight || "體重待補"}</p>
      </div>
      <div class="current-salary-badge">
        <span>當前薪資</span>
        <strong>${currency(currentSalary?.amount)}</strong>
        <p>${currentSalary?.season || "2026-27"} · ${currentSalary?.team || team.name}</p>
      </div>
      <img class="player-team-mark" src="${team.logo}" alt="${team.name} logo" />
    </section>

    <section class="player-page-grid">
      <article class="info-card">
        <h2>基本資料</h2>
        <div class="info-list">
          <div><span>球隊</span><strong>${team.name}</strong></div>
          <div><span>城市</span><strong>${team.city}</strong></div>
          <div><span>位置</span><strong>${player.position || "待補"}</strong></div>
          <div><span>背號</span><strong>${player.jersey || "待補"}</strong></div>
          <div><span>年齡</span><strong>${player.age || "待補"}</strong></div>
          <div><span>狀態</span><strong>${player.flags || "Roster"}</strong></div>
        </div>
      </article>

      <article class="info-card salary-highlight-card">
        <h2>當前薪資</h2>
        <div class="salary-highlight">
          <span>${currentSalary?.season || "2026-27"}</span>
          <strong>${currency(currentSalary?.amount)}</strong>
          <p>${currentSalary ? `${currentSalary.team} · ESPN roster salary 欄位` : "此球員目前薪資欄位待補"}</p>
        </div>
      </article>

      <article class="info-card path-full-card">
        <h2>進 NBA 前路徑</h2>
        <div class="path-timeline">
          ${timeline}
        </div>
        <p class="source-note">目前這是 ESPN roster 的 College/來源欄位建立的 starter path。下一階段可以再補高中、大學、海外或 G League 的完整逐季資料。</p>
      </article>

      <article class="info-card salary-card">
        <h2>薪資表格</h2>
        <table>
          <thead>
            <tr>
              <th>賽季</th>
              <th>球隊</th>
              <th>類型</th>
              <th>薪資</th>
            </tr>
          </thead>
          <tbody>${salaryRows}</tbody>
        </table>
      </article>
    </section>
  `;
}
