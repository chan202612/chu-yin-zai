(() => {
  const { loadState, getGoal, updateGoal, deleteGoal } = window.ChuYin;
  const { SEALS, getSeal, sealMarkup, mountSeal } = window.ChuYinSeals;

  const params = new URLSearchParams(window.location.search);
  const goalId = params.get("id");

  let state = loadState();
  let goal = goalId ? getGoal(state, goalId) : null;

  if (!goal) {
    window.location.replace("index.html");
    return;
  }

  if (!goal.sealId) goal.sealId = "lek";

  const els = {
    goalBlock: document.getElementById("goal-block"),
    goalTitle: document.getElementById("goal-title"),
    goal: document.getElementById("goal-input"),
    monthYear: document.getElementById("month-year"),
    monthNumber: document.getElementById("month-number"),
    monthStats: document.getElementById("month-stats"),
    calendar: document.getElementById("calendar"),
    prev: document.getElementById("prev-month"),
    next: document.getElementById("next-month"),
    stampToday: document.getElementById("stamp-today"),
    stampTodaySeal: document.getElementById("stamp-today-seal"),
    stampTodayLabel: document.querySelector(".stamp-today__label"),
    splash: document.getElementById("ink-splash"),
    undoToast: document.getElementById("undo-toast"),
    undoMsg: document.getElementById("undo-toast-msg"),
    undoBtn: document.getElementById("undo-toast-btn"),
    moreMenu: document.getElementById("more-menu"),
    moreBtn: document.getElementById("more-btn"),
    morePanel: document.getElementById("more-panel"),
    menuEdit: document.getElementById("menu-edit"),
    menuDelete: document.getElementById("menu-delete"),
    sealPick: document.getElementById("stamp-seal-pick"),
    sealPreview: document.getElementById("seal-preview"),
    sealName: document.getElementById("seal-name"),
    sealEdit: document.getElementById("seal-edit"),
    editActions: document.getElementById("edit-actions"),
    editCancel: document.getElementById("edit-cancel"),
    editSave: document.getElementById("edit-save"),
  };

  const today = startOfDay(new Date());
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let editing = false;
  let draftTitle = goal.title;
  let draftSealId = goal.sealId || "lek";
  let undoTimer = null;
  let undoState = null;

  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function keyFor(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function daysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
  }

  function randomSealStyle() {
    const rot = (Math.random() * 14 - 7).toFixed(1);
    const opacity = (0.82 + Math.random() * 0.16).toFixed(2);
    return { rot: `${rot}deg`, opacity };
  }

  function isSameDay(a, b) {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  function isFutureDay(date) {
    return date.getTime() > today.getTime();
  }

  function persist() {
    updateGoal(state, goal.id, {
      stamps: goal.stamps,
      title: goal.title,
      sealId: goal.sealId,
    });
  }

  function showSplash(clientX, clientY) {
    const splash = els.splash;
    splash.classList.remove("show");
    splash.style.left = `${clientX}px`;
    splash.style.top = `${clientY}px`;
    void splash.offsetWidth;
    splash.classList.add("show");
  }

  function hideUndoToast() {
    if (undoTimer) {
      window.clearTimeout(undoTimer);
      undoTimer = null;
    }
    undoState = null;
    els.undoToast.hidden = true;
  }

  function dayLabel(key) {
    const parts = key.split("-");
    return `${Number(parts[1])}月${Number(parts[2])}日`;
  }

  function showUndoToast(key, previous, didStamp) {
    if (undoTimer) window.clearTimeout(undoTimer);

    undoState = { key, previous };
    const label = dayLabel(key);
    els.undoMsg.textContent = didStamp
      ? `已蓋 ${label}`
      : `已取消 ${label}`;
    els.undoToast.hidden = false;

    undoTimer = window.setTimeout(() => {
      hideUndoToast();
    }, 4000);
  }

  function undoLastChange() {
    if (!undoState) return;

    const { key, previous } = undoState;
    if (previous) {
      goal.stamps[key] = previous;
    } else {
      delete goal.stamps[key];
    }
    persist();
    hideUndoToast();
    render();
  }

  function setMenuOpen(open) {
    els.morePanel.hidden = !open;
    els.moreBtn.setAttribute("aria-expanded", open ? "true" : "false");
    els.moreMenu.classList.toggle("is-open", open);
  }

  function setEditing(open) {
    editing = open;
    setMenuOpen(false);
    if (open) hideUndoToast();

    if (open) {
      draftTitle = goal.title;
      draftSealId = goal.sealId || "lek";
      els.goal.value = draftTitle;
    }

    document.querySelector(".app--stamp")?.classList.toggle("is-editing", open);
    els.goalBlock.classList.toggle("is-editing", open);
    els.goalTitle.hidden = open;
    els.goal.hidden = !open;
    els.sealEdit.hidden = !open;
    els.editActions.hidden = !open;
    els.moreBtn.disabled = open;

    if (open) {
      renderSealPick();
      window.scrollTo({ top: 0, behavior: "smooth" });
      els.goal.focus();
    }

    renderSealSummary();
    renderCalendar();
    renderTodayButton();
  }

  function toggleStamp(date, event) {
    if (isFutureDay(date) || editing) return;

    const key = keyFor(date);
    const cell = els.calendar.querySelector(`[data-date="${key}"]`);
    const previous = goal.stamps[key]
      ? { rot: goal.stamps[key].rot, opacity: goal.stamps[key].opacity }
      : null;

    if (previous) {
      delete goal.stamps[key];
      persist();
      render();
      showUndoToast(key, previous, false);
      return;
    }

    const style = randomSealStyle();
    goal.stamps[key] = style;
    persist();
    render();
    showUndoToast(key, null, true);

    const nextCell = els.calendar.querySelector(`[data-date="${key}"]`);
    if (nextCell) {
      nextCell.classList.add("just-stamped");
      window.setTimeout(() => nextCell.classList.remove("just-stamped"), 400);
    }

    if (event && "clientX" in event) {
      showSplash(event.clientX, event.clientY);
    }
  }

  function stampToday(event) {
    if (editing) return;
    const key = keyFor(today);
    if (goal.stamps[key]) return;

    const viewingToday =
      viewYear === today.getFullYear() && viewMonth === today.getMonth();
    if (!viewingToday) {
      viewYear = today.getFullYear();
      viewMonth = today.getMonth();
    }

    toggleStamp(today, event);
  }

  function renderMonthStats() {
    const total = daysInMonth(viewYear, viewMonth);
    let stamped = 0;
    let elapsed = 0;

    for (let day = 1; day <= total; day += 1) {
      const date = new Date(viewYear, viewMonth, day);
      if (isFutureDay(date)) continue;
      elapsed += 1;
      if (goal.stamps[keyFor(date)]) stamped += 1;
    }

    const isCurrentMonth =
      viewYear === today.getFullYear() && viewMonth === today.getMonth();

    els.monthStats.innerHTML = isCurrentMonth
      ? `已蓋 <strong>${stamped}</strong> 日 · 到今日共 ${elapsed} 日`
      : `呢個月蓋咗 <strong>${stamped}</strong> / ${total} 日`;
  }

  function activeSealId() {
    return editing ? draftSealId : goal.sealId || "lek";
  }

  function renderSealSummary() {
    const seal = getSeal(activeSealId());
    els.sealPreview.innerHTML = sealMarkup(seal.id);
    els.sealName.textContent = seal.name;
  }

  function renderSealPick() {
    els.sealPick.innerHTML = "";
    SEALS.forEach((seal) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `seal-pick__btn${draftSealId === seal.id ? " is-selected" : ""}`;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", draftSealId === seal.id ? "true" : "false");
      btn.setAttribute("aria-label", seal.name);
      btn.innerHTML = `
        ${sealMarkup(seal.id)}
        <span class="seal-pick__name">${seal.name}</span>
      `;
      btn.addEventListener("click", () => {
        draftSealId = seal.id;
        renderSealSummary();
        renderSealPick();
        renderCalendar();
        renderTodayButton();
      });
      els.sealPick.appendChild(btn);
    });
  }

  function renderCalendar() {
    els.monthYear.textContent = `${viewYear}`;
    els.monthNumber.textContent = `${viewMonth + 1}月`;
    els.calendar.innerHTML = "";

    const first = new Date(viewYear, viewMonth, 1);
    const leading = first.getDay();
    const total = daysInMonth(viewYear, viewMonth);
    const sealId = activeSealId();

    for (let i = 0; i < leading; i += 1) {
      const blank = document.createElement("button");
      blank.type = "button";
      blank.className = "day-cell";
      blank.disabled = true;
      blank.setAttribute("aria-hidden", "true");
      els.calendar.appendChild(blank);
    }

    for (let day = 1; day <= total; day += 1) {
      const date = new Date(viewYear, viewMonth, day);
      const key = keyFor(date);
      const stamp = goal.stamps[key];
      const future = isFutureDay(date);
      const isToday = isSameDay(date, today);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "day-cell";
      btn.dataset.date = key;
      btn.setAttribute(
        "aria-label",
        `${viewMonth + 1}月${day}日${stamp ? "，已蓋印" : "，未蓋印"}`
      );

      if (isToday) btn.classList.add("is-today");
      if (future) btn.classList.add("is-future");
      if (stamp) {
        btn.classList.add("is-stamped");
        btn.style.setProperty("--seal-rot", stamp.rot);
        btn.style.setProperty("--seal-opacity", stamp.opacity);
      }

      const num = document.createElement("span");
      num.className = "day-num";
      num.textContent = String(day);
      btn.appendChild(num);

      const seal = document.createElement("span");
      seal.className = `seal seal--${sealId}`;
      seal.innerHTML = sealMarkup(sealId);
      seal.setAttribute("aria-hidden", "true");
      btn.appendChild(seal);

      if (!future && !editing) {
        btn.addEventListener("click", (event) => toggleStamp(date, event));
      }

      els.calendar.appendChild(btn);
    }

    renderMonthStats();
  }

  function renderTodayButton() {
    const stamped = Boolean(goal.stamps[keyFor(today)]);
    els.stampToday.disabled = stamped || editing;
    els.stampToday.classList.toggle("is-done", stamped);
    els.stampTodayLabel.textContent = stamped ? "今日已蓋印" : "今日蓋印";
    mountSeal(els.stampTodaySeal, activeSealId());
  }

  function render() {
    els.goalTitle.textContent = goal.title || "未命名目標";
    document.title = `${goal.title || "目標"} · 儲印仔`;
    renderSealSummary();
    if (editing) renderSealPick();
    renderCalendar();
    renderTodayButton();
  }

  els.goal.addEventListener("input", () => {
    draftTitle = els.goal.value;
  });

  els.moreBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    setMenuOpen(els.morePanel.hidden);
  });

  els.menuEdit.addEventListener("click", () => {
    setEditing(true);
  });

  els.menuDelete.addEventListener("click", () => {
    setMenuOpen(false);
    const ok = window.confirm(`刪除「${goal.title || "呢個目標"}」？印仔會一齊清走。`);
    if (!ok) return;
    deleteGoal(state, goal.id);
    window.location.href = "index.html";
  });

  els.editCancel.addEventListener("click", () => {
    draftTitle = goal.title;
    draftSealId = goal.sealId || "lek";
    setEditing(false);
    render();
  });

  els.editSave.addEventListener("click", () => {
    const title = draftTitle.trim() || "未命名目標";
    goal.title = title;
    goal.sealId = draftSealId;
    els.goal.value = title;
    persist();
    setEditing(false);
    render();
  });

  document.addEventListener("click", (event) => {
    if (!els.moreMenu.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  els.prev.addEventListener("click", () => {
    viewMonth -= 1;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear -= 1;
    }
    render();
  });

  els.next.addEventListener("click", () => {
    viewMonth += 1;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear += 1;
    }
    render();
  });

  els.stampToday.addEventListener("click", (event) => stampToday(event));
  els.undoBtn.addEventListener("click", undoLastChange);

  setEditing(false);
  render();
})();
