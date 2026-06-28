function createToaster(config = {}) {
  /* ── Defaults ─────────────────────────────────────────────── */
  const {
    positionX  = "right",
    positionY  = "top",
    theme      = "light",
    duration   = 3,
    maxToasts  = 5,
  } = config;

  /* ── Container (singleton) ────────────────────────────────── */
  const CONTAINER_ID = "toast-root";
  let container = document.getElementById(CONTAINER_ID);

  if (!container) {
    container = document.createElement("div");
    container.id = CONTAINER_ID;
    document.body.appendChild(container);
  }

  /* Position */
  const xClass = positionX === "left"   ? "left-4"  : "right-4";
  const yClass = positionY === "bottom" ? "bottom-4" : "top-4";
  const flexDir = positionY === "bottom" ? "flex-col-reverse" : "flex-col";

  container.className = `fixed ${xClass} ${yClass} flex ${flexDir} gap-2 z-50 pointer-events-none`;

  /* ── Style maps ───────────────────────────────────────────── */
  const BASE_CLASSES =
    "flex items-center gap-3 px-4 py-3 rounded-lg shadow-xl text-sm font-medium max-w-xs w-full";

  const THEME = {
    dark:  "bg-gray-800 text-white",
    light: "bg-white   text-gray-900 border border-gray-200",
  };

  const TYPE_ICON = {
    success: { icon: "✓", accent: "text-emerald-400" },
    error:   { icon: "✕", accent: "text-red-400"     },
    info:    { icon: "ℹ", accent: "text-blue-400"    },
    default: { icon: null, accent: null               },
  };

  /* ── Active toast tracker ─────────────────────────────────── */
  const activeToasts = [];

  /* ── Factory ──────────────────────────────────────────────── */
  return function toast(message, options = {}) {
    const { type = "default" } = options;

    /* Evict oldest if at cap */
    if (activeToasts.length >= maxToasts) {
      activeToasts[0]?.dismiss();
    }

    /* Build element */
    const el = document.createElement("div");
    const themeClass = THEME[theme] ?? THEME.light;
    const { icon, accent } = TYPE_ICON[type] ?? TYPE_ICON.default;

    el.className = `${BASE_CLASSES} ${themeClass} toast-enter`;
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");

    if (icon) {
      const badge = document.createElement("span");
      badge.textContent = icon;
      badge.className = `shrink-0 font-bold ${accent}`;
      el.appendChild(badge);
    }

    const text = document.createElement("span");
    text.className = "flex-1 leading-snug";
    text.textContent = message;
    el.appendChild(text);

    container.appendChild(el);

    /* ── Dismiss logic ────────────────────────────────────────── */
    let dismissTimer;

    const dismiss = () => {
      clearTimeout(dismissTimer);

      /* Remove from tracker */
      const idx = activeToasts.findIndex(t => t.el === el);
      if (idx !== -1) activeToasts.splice(idx, 1);

      /* Animate out, then remove */
      el.classList.replace("toast-enter", "toast-exit");
      el.addEventListener("animationend", () => el.remove(), { once: true });
    };

    dismissTimer = setTimeout(dismiss, duration * 1000);

    /* Register so we can evict if needed */
    activeToasts.push({ el, dismiss });
  };
}