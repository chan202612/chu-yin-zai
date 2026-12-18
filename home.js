(() => {
  const { loadState, monthStampCount, todayKey } = window.ChuYin;
  const { sealMarkup } = window.ChuYinSeals;

  const listEl = document.getElementById("goal-list");

  const state = loadState();
  const today = new Date();
  const key = todayKey(today);

  function render() {
    listEl.innerHTML = "";

    if (!state.goals.length) {
      const empty = document.createElement("div");
      empty.className = "goal-empty";
      empty.innerHTML = `
        <p>未有目標</p>
        <p class="goal-empty__hint">撳右下角 + ，開一個新目標</p>
      `;
      listEl.appendChild(empty);
      return;
    }

    state.goals.forEach((goal) => {
      const stampedToday = Boolean(goal.stamps[key]);
      const monthCount = monthStampCount(
        goal.stamps,
        today.getFullYear(),
        today.getMonth()
      );
      const sealId = goal.sealId || "lek";

      const card = document.createElement("a");
      card.className = "goal-card";
      card.href = `stamp.html?id=${encodeURIComponent(goal.id)}`;

      card.innerHTML = `
        <div class="goal-card__seal ${stampedToday ? "is-on" : ""}" aria-hidden="true">
          ${sealMarkup(sealId)}
        </div>
        <div class="goal-card__body">
          <h3 class="goal-card__title"></h3>
          <p class="goal-card__meta"></p>
        </div>
        <span class="goal-card__arrow" aria-hidden="true">→</span>
      `;

      card.querySelector(".goal-card__title").textContent = goal.title;
      card.querySelector(".goal-card__meta").textContent = stampedToday
        ? `今日已蓋 · 本月 ${monthCount} 印`
        : `今日未蓋 · 本月 ${monthCount} 印`;

      listEl.appendChild(card);
    });
  }

  render();
})();
