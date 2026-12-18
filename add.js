(() => {
  const { loadState, addGoal } = window.ChuYin;
  const { SEALS, sealMarkup } = window.ChuYinSeals;

  const inputEl = document.getElementById("new-goal");
  const addBtn = document.getElementById("add-goal-btn");
  const sealPickEl = document.getElementById("add-seal-pick");

  const state = loadState();
  let selectedSeal = "square";

  function renderSealPick() {
    sealPickEl.innerHTML = "";
    SEALS.forEach((seal) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `seal-pick__btn${selectedSeal === seal.id ? " is-selected" : ""}`;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", selectedSeal === seal.id ? "true" : "false");
      btn.setAttribute("aria-label", seal.name);
      btn.innerHTML = `
        ${sealMarkup(seal.id)}
        <span class="seal-pick__name">${seal.name}</span>
      `;
      btn.addEventListener("click", () => {
        selectedSeal = seal.id;
        renderSealPick();
      });
      sealPickEl.appendChild(btn);
    });
  }

  function createGoal() {
    const title = inputEl.value.trim();
    if (!title) {
      inputEl.focus();
      return;
    }
    const goal = addGoal(state, title, selectedSeal);
    window.location.href = `stamp.html?id=${encodeURIComponent(goal.id)}`;
  }

  addBtn.addEventListener("click", createGoal);
  inputEl.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      createGoal();
    }
  });

  renderSealPick();
  inputEl.focus();
})();
