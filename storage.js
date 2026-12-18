(() => {
  const STORAGE_KEY = "chu-yin-zai-v2";
  const LEGACY_KEY = "chu-yin-zai-v1";

  function uid() {
    return `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function emptyState() {
    return { version: 2, goals: [] };
  }

  const DEFAULT_SEAL = "lek";
  const VALID_SEALS = new Set([
    "lek",
    "square",
    "circle",
    "triangle",
    "star",
    "heart",
  ]);
  const LEGACY_SEAL = { bath: "square", veggie: "circle" };

  function normalizeSealId(id) {
    const mapped = LEGACY_SEAL[id] || id;
    return VALID_SEALS.has(mapped) ? mapped : DEFAULT_SEAL;
  }

  function migrateLegacy(parsed) {
    const title =
      typeof parsed.goal === "string" && parsed.goal.trim()
        ? parsed.goal.trim()
        : "我的目標";
    const stamps =
      parsed.stamps && typeof parsed.stamps === "object" ? parsed.stamps : {};
    return {
      version: 2,
      goals: [
        {
          id: uid(),
          title,
          sealId: DEFAULT_SEAL,
          createdAt: new Date().toISOString(),
          stamps,
        },
      ],
    };
  }

  function normalize(parsed) {
    if (!parsed || typeof parsed !== "object") return emptyState();

    if (Array.isArray(parsed.goals)) {
      return {
        version: 2,
        goals: parsed.goals
          .filter((g) => g && typeof g === "object")
          .map((g) => ({
            id: typeof g.id === "string" ? g.id : uid(),
            title: typeof g.title === "string" ? g.title : "未命名目標",
            sealId: normalizeSealId(g.sealId),
            createdAt:
              typeof g.createdAt === "string"
                ? g.createdAt
                : new Date().toISOString(),
            stamps:
              g.stamps && typeof g.stamps === "object" && !Array.isArray(g.stamps)
                ? g.stamps
                : {},
          })),
      };
    }

    if ("goal" in parsed || "stamps" in parsed) {
      return migrateLegacy(parsed);
    }

    return emptyState();
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const state = normalize(JSON.parse(raw));
        saveState(state);
        return state;
      }

      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        const state = normalize(JSON.parse(legacy));
        saveState(state);
        return state;
      }
    } catch {
      /* ignore */
    }
    return emptyState();
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function getGoal(state, id) {
    return state.goals.find((g) => g.id === id) || null;
  }

  function addGoal(state, title, sealId = DEFAULT_SEAL) {
    const goal = {
      id: uid(),
      title: title.trim() || "未命名目標",
      sealId: normalizeSealId(sealId),
      createdAt: new Date().toISOString(),
      stamps: {},
    };
    state.goals.unshift(goal);
    saveState(state);
    return goal;
  }

  function updateGoal(state, id, patch) {
    const goal = getGoal(state, id);
    if (!goal) return null;
    if (typeof patch.title === "string") goal.title = patch.title;
    if (typeof patch.sealId === "string") goal.sealId = normalizeSealId(patch.sealId);
    if (patch.stamps && typeof patch.stamps === "object") goal.stamps = patch.stamps;
    saveState(state);
    return goal;
  }

  function deleteGoal(state, id) {
    state.goals = state.goals.filter((g) => g.id !== id);
    saveState(state);
  }

  function monthStampCount(stamps, year, month) {
    const prefix = `${year}-${String(month + 1).padStart(2, "0")}-`;
    return Object.keys(stamps || {}).filter((k) => k.startsWith(prefix)).length;
  }

  function todayKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  window.ChuYin = {
    loadState,
    saveState,
    getGoal,
    addGoal,
    updateGoal,
    deleteGoal,
    monthStampCount,
    todayKey,
  };
})();
