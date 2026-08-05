// macOS-only controller plane. It intentionally stays separate from the
// canonical cross-platform skin renderer so pause can remove the skin while
// this authenticated control surface remains available.
((controllerConfig) => {
  const HOST_ID = "codex-dream-skin-controller";
  const STATE_KEY = "__CODEX_DREAM_SKIN_CONTROLLER_STATE__";
  const CONFIG = controllerConfig && typeof controllerConfig === "object"
    ? controllerConfig : {};
  const bindingName = typeof CONFIG.binding === "string" ? CONFIG.binding : "";
  const resultKey = typeof CONFIG.resultKey === "string" ? CONFIG.resultKey : "";
  const requestToken = typeof CONFIG.token === "string" ? CONFIG.token : "";
  const selectors = CONFIG.selectors && typeof CONFIG.selectors === "object"
    ? CONFIG.selectors : {};
  if (location.protocol !== "app:" || !bindingName || !resultKey || !requestToken) return;

  const previous = window[STATE_KEY];
  if (typeof previous?.dispose === "function") previous.dispose();

  const pending = new Map();
  let host = null;
  let shadow = null;
  let launcher = null;
  let panel = null;
  let statusNode = null;
  let toggleButton = null;
  let themeList = null;
  let uploadInput = null;
  let colorInput = null;
  let surfaceOpacityInput = null;
  let surfaceOpacityOutput = null;
  let refreshButton = null;
  let open = false;
  let busy = false;
  let snapshot = { session: "unknown", activeTheme: null, surfaceOpacity: 1, themes: [] };
  let surfaceOpacityPreview = null;
  let requestSequence = 0;
  let layoutFrame = null;
  let resizeObserver = null;
  let mutationObserver = null;

  const text = (value, fallback = "") => {
    const normalized = String(value ?? fallback)
      .replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/gu, " ")
      .trim();
    return Array.from(normalized).slice(0, 120).join("") || fallback;
  };

  const controllerCss = `
    :host {
      all: initial;
      position: fixed;
      inset: 0;
      z-index: 2147483000;
      pointer-events: none;
      color-scheme: light dark;
      --controller-right: 118px;
      --controller-top: 7px;
      --controller-panel-top: 49px;
      --controller-accent: #7aa69d;
      --controller-bg: rgb(24 27 29 / .94);
      --controller-bg-soft: rgb(39 43 45 / .92);
      --controller-line: rgb(255 255 255 / .13);
      --controller-text: #f4f6f5;
      --controller-muted: #b7c0bd;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
    }
    :host([data-tone="light"]) {
      --controller-bg: rgb(247 249 248 / .96);
      --controller-bg-soft: rgb(232 237 234 / .95);
      --controller-line: rgb(36 48 43 / .13);
      --controller-text: #202724;
      --controller-muted: #66726d;
    }
    *, *::before, *::after { box-sizing: border-box; }
    button, input { font: inherit; }
    button { -webkit-app-region: no-drag; }
    .launcher {
      position: fixed;
      top: var(--controller-top);
      right: var(--controller-right);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-width: 70px;
      height: 30px;
      padding: 0 11px;
      border: 1px solid var(--controller-line);
      border-radius: 9px;
      background: var(--controller-bg);
      color: var(--controller-text);
      box-shadow: 0 7px 24px rgb(0 0 0 / .18);
      cursor: pointer;
      pointer-events: auto;
      font-size: 12px;
      font-weight: 650;
      letter-spacing: .01em;
      backdrop-filter: blur(18px) saturate(1.08);
      transition: transform 140ms ease, border-color 140ms ease, background 140ms ease;
    }
    .launcher:hover { transform: translateY(-1px); border-color: color-mix(in srgb, var(--controller-accent) 55%, transparent); }
    .launcher:focus-visible, button:focus-visible, input:focus-visible {
      outline: 2px solid color-mix(in srgb, var(--controller-accent) 82%, white);
      outline-offset: 2px;
    }
    .launcher svg { width: 15px; height: 15px; }
    .panel {
      position: fixed;
      top: var(--controller-panel-top);
      right: var(--controller-right);
      width: min(344px, calc(100vw - 24px));
      max-height: min(620px, calc(100vh - var(--controller-panel-top) - 12px));
      display: none;
      flex-direction: column;
      overflow: hidden;
      border: 1px solid var(--controller-line);
      border-radius: 15px;
      background: var(--controller-bg);
      color: var(--controller-text);
      box-shadow: 0 20px 60px rgb(0 0 0 / .28);
      pointer-events: auto;
      backdrop-filter: blur(24px) saturate(1.12);
    }
    :host([data-open="true"]) .panel { display: flex; }
    .panel-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 16px 16px 12px; }
    .title { margin: 0; font-size: 16px; font-weight: 730; line-height: 1.2; }
    .subtitle { margin: 5px 0 0; color: var(--controller-muted); font-size: 11px; line-height: 1.35; }
    .icon-button {
      flex: 0 0 auto; width: 28px; height: 28px; display: grid; place-items: center;
      border: 0; border-radius: 8px; background: transparent; color: var(--controller-muted); cursor: pointer;
    }
    .icon-button:hover { background: var(--controller-bg-soft); color: var(--controller-text); }
    .status { margin: 0 16px 12px; padding: 9px 11px; border-radius: 10px; background: var(--controller-bg-soft); color: var(--controller-muted); font-size: 11px; line-height: 1.4; }
    .status[data-kind="error"] { color: #ffaaa2; }
    .status[data-kind="success"] { color: color-mix(in srgb, var(--controller-accent) 70%, var(--controller-text)); }
    .glass-control {
      display: grid; gap: 8px; margin: 0 16px 13px; padding: 11px 12px 10px;
      border: 1px solid var(--controller-line); border-radius: 11px; background: rgb(0 0 0 / .08);
    }
    .glass-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
    .glass-label { color: var(--controller-text); font-size: 12px; font-weight: 680; }
    .glass-value { color: var(--controller-accent); font-size: 12px; font-variant-numeric: tabular-nums; font-weight: 720; }
    .glass-help { margin: 0; color: var(--controller-muted); font-size: 10px; line-height: 1.35; }
    .surface-opacity {
      width: 100%; height: 18px; margin: 0; padding: 0; border: 0; background: transparent;
      accent-color: var(--controller-accent); cursor: pointer; pointer-events: auto;
    }
    .surface-opacity:disabled { opacity: .48; cursor: not-allowed; }
    .actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 0 16px 13px; }
    .action {
      min-height: 35px; border: 1px solid var(--controller-line); border-radius: 10px;
      background: var(--controller-bg-soft); color: var(--controller-text); cursor: pointer;
      font-size: 12px; font-weight: 630;
    }
    .action.primary { background: color-mix(in srgb, var(--controller-accent) 28%, var(--controller-bg-soft)); }
    .action:disabled, .theme-button:disabled, .delete-button:disabled { opacity: .48; cursor: not-allowed; }
    .library-head { display: flex; align-items: center; justify-content: space-between; padding: 0 16px 8px; }
    .library-title { font-size: 11px; font-weight: 700; color: var(--controller-muted); letter-spacing: .04em; text-transform: uppercase; }
    .refresh { border: 0; background: transparent; color: var(--controller-muted); cursor: pointer; font-size: 11px; }
    .refresh:hover { color: var(--controller-text); }
    .themes { min-height: 72px; overflow: auto; display: grid; gap: 7px; padding: 0 16px 16px; scrollbar-width: thin; }
    .theme-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; align-items: center; }
    .theme-button {
      min-width: 0; min-height: 38px; display: flex; align-items: center; gap: 9px;
      padding: 7px 10px; border: 1px solid var(--controller-line); border-radius: 10px;
      background: transparent; color: var(--controller-text); cursor: pointer; text-align: left;
    }
    .theme-button:hover { background: var(--controller-bg-soft); }
    .theme-button[data-active="true"] { border-color: color-mix(in srgb, var(--controller-accent) 66%, transparent); background: color-mix(in srgb, var(--controller-accent) 16%, transparent); }
    .swatch { flex: 0 0 auto; width: 16px; height: 16px; border-radius: 50%; background: var(--swatch, var(--controller-accent)); box-shadow: inset 0 0 0 1px rgb(255 255 255 / .24); }
    .theme-copy { min-width: 0; display: grid; gap: 2px; }
    .theme-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 620; }
    .theme-meta { color: var(--controller-muted); font-size: 10px; }
    .delete-button {
      width: 31px; height: 31px; display: grid; place-items: center; border: 0; border-radius: 9px;
      background: transparent; color: var(--controller-muted); cursor: pointer;
    }
    .delete-button:hover:not(:disabled) { background: rgb(223 74 65 / .15); color: #ff8f87; }
    .empty { padding: 18px 10px; text-align: center; color: var(--controller-muted); font-size: 11px; }
    .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
    @media (prefers-reduced-motion: reduce) { .launcher { transition: none; } }
  `;

  const paletteIcon = `
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8">
      <path d="M12 3a9 9 0 1 0 0 18h1.3a2.2 2.2 0 0 0 0-4.4h-.7a1.7 1.7 0 0 1 0-3.4H15A6 6 0 0 0 21 7.3C19.2 4.6 15.9 3 12 3Z"/>
      <circle cx="7.5" cy="10" r="1" fill="currentColor" stroke="none"/><circle cx="10" cy="6.8" r="1" fill="currentColor" stroke="none"/><circle cx="14.2" cy="6.7" r="1" fill="currentColor" stroke="none"/>
    </svg>`;

  const nextRequestId = () => {
    requestSequence += 1;
    const random = typeof crypto?.randomUUID === "function"
      ? crypto.randomUUID() : `${Date.now().toString(16)}-${requestSequence.toString(16)}`;
    return `ctl-${random}`;
  };

  const request = (action, payload = {}) => new Promise((resolve, reject) => {
    if (typeof window[bindingName] !== "function") {
      reject(new Error("皮肤控制连接暂时不可用，请重新打开 Codex。"));
      return;
    }
    const id = nextRequestId();
    const timeout = setTimeout(() => {
      pending.delete(id);
      reject(new Error("操作超时，请重试。"));
    }, action === "upload-theme" ? 120000 : 45000);
    pending.set(id, { resolve, reject, timeout });
    try {
      window[bindingName](JSON.stringify({ id, token: requestToken, action, payload }));
    } catch (error) {
      clearTimeout(timeout);
      pending.delete(id);
      reject(error);
    }
  });

  const receiveResult = (id, result) => {
    const waiter = pending.get(id);
    if (!waiter) return false;
    clearTimeout(waiter.timeout);
    pending.delete(id);
    if (result && result.ok === true) waiter.resolve(result);
    else waiter.reject(new Error(text(result?.message, "操作失败，请重试。")));
    return true;
  };
  window[resultKey] = receiveResult;

  const setMessage = (message, kind = "info") => {
    if (!statusNode) return;
    statusNode.textContent = text(message, "准备就绪");
    statusNode.dataset.kind = kind;
  };

  const setBusy = (value) => {
    busy = Boolean(value);
    if (toggleButton) toggleButton.disabled = busy;
    if (refreshButton) refreshButton.disabled = busy;
    if (uploadInput) uploadInput.disabled = busy;
    if (colorInput) colorInput.disabled = busy;
    if (surfaceOpacityInput) surfaceOpacityInput.disabled = busy;
    shadow?.querySelectorAll(".action").forEach((button) => { button.disabled = busy; });
    shadow?.querySelectorAll(".theme-button, .delete-button").forEach((button) => {
      button.disabled = busy || button.dataset.locked === "true";
    });
  };

  const normalizedSurfaceOpacity = (value) => {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return 1;
    return Math.min(1, Math.max(.65, Math.round(numeric * 100) / 100));
  };

  const applySurfaceOpacity = (value) => {
    const normalized = normalizedSurfaceOpacity(value);
    const percentage = Math.round(normalized * 100);
    const serialized = String(normalized);
    if (document.documentElement.style.getPropertyValue("--ds-theme-surface-opacity") !== serialized) {
      document.documentElement.style.setProperty("--ds-theme-surface-opacity", serialized);
    }
    if (surfaceOpacityInput) {
      surfaceOpacityInput.value = String(percentage);
      surfaceOpacityInput.setAttribute("aria-valuetext", `${percentage}%`);
    }
    if (surfaceOpacityOutput) surfaceOpacityOutput.textContent = `${percentage}%`;
    return normalized;
  };

  const render = () => {
    if (!themeList || !toggleButton) return;
    applySurfaceOpacity(surfaceOpacityPreview ?? snapshot.surfaceOpacity);
    const enabled = snapshot.session === "active";
    toggleButton.textContent = enabled ? "暂停皮肤" : "开启皮肤";
    toggleButton.dataset.action = enabled ? "pause-skin" : "enable-skin";
    themeList.replaceChildren();
    const themes = Array.isArray(snapshot.themes) ? snapshot.themes : [];
    if (!themes.length) {
      const empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = "还没有可切换的主题";
      themeList.append(empty);
      return;
    }
    for (const theme of themes) {
      const row = document.createElement("div");
      row.className = "theme-row";
      const choose = document.createElement("button");
      choose.type = "button";
      choose.className = "theme-button";
      choose.dataset.themeId = text(theme.id);
      choose.dataset.active = theme.active === true ? "true" : "false";
      const swatch = document.createElement("span");
      swatch.className = "swatch";
      if (/^#[0-9a-f]{6}$/i.test(String(theme.accent || ""))) {
        swatch.style.setProperty("--swatch", String(theme.accent));
      }
      const copy = document.createElement("span");
      copy.className = "theme-copy";
      const name = document.createElement("span");
      name.className = "theme-name";
      name.textContent = text(theme.name, text(theme.id, "主题"));
      const meta = document.createElement("span");
      meta.className = "theme-meta";
      meta.textContent = theme.active === true ? "当前主题" : theme.bundled === true ? "内置主题" : "已保存";
      copy.append(name, meta);
      choose.append(swatch, copy);
      choose.disabled = busy || theme.active === true;
      choose.addEventListener("click", () => perform("switch-theme", { themeId: theme.id }, "正在切换主题…"));
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "delete-button";
      remove.dataset.locked = theme.active === true || theme.bundled === true ? "true" : "false";
      remove.disabled = busy || remove.dataset.locked === "true";
      remove.setAttribute("aria-label", `删除 ${text(theme.name, "主题")}`);
      remove.textContent = "×";
      remove.addEventListener("click", () => {
        const label = text(theme.name, "这个主题");
        if (!window.confirm(`把“${label}”移到可恢复的已删除主题目录？`)) return;
        perform("delete-theme", { themeId: theme.id }, "正在移除主题…");
      });
      row.append(choose, remove);
      themeList.append(row);
    }
  };

  const applyState = (result) => {
    if (result?.state && typeof result.state === "object") snapshot = result.state;
    surfaceOpacityPreview = null;
    render();
  };

  const refresh = async ({ quiet = false } = {}) => {
    if (!quiet) setMessage("正在读取主题…");
    setBusy(true);
    try {
      const result = await request("get-state", {});
      applyState(result);
      const enabled = snapshot.session === "active";
      const current = text(snapshot.activeTheme?.name, "当前主题");
      setMessage(
        result.message || (enabled ? `正在使用：${current}` : "皮肤已暂停，控制按钮仍可使用。"),
        result.message ? "success" : "info",
      );
    } catch (error) {
      setMessage(error.message, "error");
    } finally {
      setBusy(false);
      render();
    }
  };

  async function perform(action, payload, progressMessage) {
    if (busy) return;
    setBusy(true);
    setMessage(progressMessage);
    try {
      const result = await request(action, payload);
      applyState(result);
      setMessage(result.message || "操作完成", "success");
    } catch (error) {
      setMessage(error.message, "error");
    } finally {
      setBusy(false);
      render();
    }
  }

  async function persistSurfaceOpacity() {
    if (busy || !surfaceOpacityInput) return;
    const previous = normalizedSurfaceOpacity(snapshot.surfaceOpacity);
    const value = normalizedSurfaceOpacity(Number(surfaceOpacityInput.value) / 100);
    surfaceOpacityPreview = value;
    applySurfaceOpacity(value);
    setBusy(true);
    setMessage("正在保存内容玻璃层透明度…");
    try {
      const result = await request("set-surface-opacity", { value });
      applyState(result);
      setMessage(result.message || "透明度已保存", "success");
    } catch (error) {
      surfaceOpacityPreview = null;
      applySurfaceOpacity(previous);
      setMessage(error.message, "error");
    } finally {
      setBusy(false);
      render();
    }
  }

  const setOpen = (value) => {
    open = Boolean(value);
    if (!host || !launcher) return;
    host.dataset.open = open ? "true" : "false";
    launcher.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      refresh({ quiet: true });
      setTimeout(() => panel?.querySelector("button:not(:disabled)")?.focus(), 0);
    }
  };

  const scheduleLayout = () => {
    if (layoutFrame !== null) return;
    layoutFrame = requestAnimationFrame(() => {
      layoutFrame = null;
      if (!host) return;
      applySurfaceOpacity(surfaceOpacityPreview ?? snapshot.surfaceOpacity);
      const width = Math.max(0, Number(innerWidth) || document.documentElement.clientWidth || 0);
      const shell = selectors.shellMain ? document.querySelector(selectors.shellMain) : null;
      const shellBox = shell?.getBoundingClientRect?.() ?? { left: 0, width };
      const header = (selectors.headerTint ? document.querySelector(selectors.headerTint) : null)
        ?? shell?.querySelector?.("header") ?? document.querySelector("header");
      const controls = header ? [...header.querySelectorAll("button, [role=button], a")]
        .filter((node) => {
          if (node.closest?.('[aria-hidden="true"], [inert]')) return false;
          const style = getComputedStyle(node);
          const rect = node.getBoundingClientRect();
          return style.display !== "none" && style.visibility !== "hidden" && style.pointerEvents !== "none"
            && Number(style.opacity || 1) > .05 && rect.width > 0 && rect.height > 0
            && rect.left >= shellBox.left + shellBox.width * .48 && rect.top < shellBox.top + 48;
        }).map((node) => node.getBoundingClientRect()) : [];
      const leftmost = controls.length ? Math.min(...controls.map((rect) => rect.left)) : width - 96;
      let right = Math.max(12, width - leftmost + 10);
      const narrow = width - right < 104;
      if (narrow) right = 12;
      host.style.setProperty("--controller-right", `${Math.round(right)}px`);
      host.style.setProperty("--controller-top", narrow ? "51px" : `${Math.max(6, Math.round(shellBox.top + 6))}px`);
      host.style.setProperty("--controller-panel-top", narrow ? "91px" : `${Math.max(48, Math.round(shellBox.top + 48))}px`);
      host.dataset.narrow = narrow ? "true" : "false";
      const tone = document.documentElement.getAttribute("data-dream-shell")
        || (matchMedia?.("(prefers-color-scheme: light)")?.matches ? "light" : "dark");
      host.dataset.tone = tone === "light" ? "light" : "dark";
    });
  };

  const install = () => {
    if (!document.body || host) return false;
    host = document.createElement("div");
    host.id = HOST_ID;
    host.dataset.open = "false";
    shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = `
      <style>${controllerCss}</style>
      <button class="launcher" type="button" aria-expanded="false" aria-controls="skin-controller-panel">${paletteIcon}<span>皮肤</span></button>
      <section class="panel" id="skin-controller-panel" role="dialog" aria-modal="false" aria-labelledby="skin-controller-title">
        <div class="panel-head">
          <div><h1 class="title" id="skin-controller-title">皮肤</h1><p class="subtitle">壁纸与原生界面控制</p></div>
          <button class="icon-button close" type="button" aria-label="关闭皮肤面板">×</button>
        </div>
        <p class="status" role="status" aria-live="polite">准备就绪</p>
        <div class="glass-control">
          <div class="glass-head"><label class="glass-label" for="surface-opacity">内容玻璃层</label><output class="glass-value" for="surface-opacity">100%</output></div>
          <input class="surface-opacity" id="surface-opacity" type="range" min="65" max="100" step="1" value="100" aria-describedby="surface-opacity-help">
          <p class="glass-help" id="surface-opacity-help">65%–100%，只调整内容底板，不会让文字一起变淡。</p>
        </div>
        <div class="actions">
          <button class="action primary toggle" type="button">暂停皮肤</button>
          <button class="action upload" type="button">添加壁纸</button>
          <button class="action color" type="button">纯色背景</button>
          <input class="sr-only upload-input" type="file" accept="image/png,image/jpeg,image/webp,image/heic,image/heif,image/tiff">
          <input class="sr-only color-input" type="color" value="#7aa69d" aria-label="选择纯色背景">
        </div>
        <div class="library-head"><span class="library-title">已保存主题</span><button class="refresh" type="button">刷新</button></div>
        <div class="themes"></div>
      </section>`;
    document.body.append(host);
    launcher = shadow.querySelector(".launcher");
    panel = shadow.querySelector(".panel");
    statusNode = shadow.querySelector(".status");
    toggleButton = shadow.querySelector(".toggle");
    themeList = shadow.querySelector(".themes");
    uploadInput = shadow.querySelector(".upload-input");
    colorInput = shadow.querySelector(".color-input");
    surfaceOpacityInput = shadow.querySelector(".surface-opacity");
    surfaceOpacityOutput = shadow.querySelector(".glass-value");
    refreshButton = shadow.querySelector(".refresh");
    setBusy(true);
    launcher.addEventListener("click", () => setOpen(!open));
    shadow.querySelector(".close").addEventListener("click", () => setOpen(false));
    refreshButton.addEventListener("click", () => refresh());
    toggleButton.addEventListener("click", () => {
      const action = toggleButton.dataset.action || "pause-skin";
      perform(action, {}, action === "pause-skin" ? "正在暂停皮肤…" : "正在开启皮肤…");
    });
    shadow.querySelector(".upload").addEventListener("click", () => uploadInput.click());
    shadow.querySelector(".color").addEventListener("click", () => colorInput.click());
    surfaceOpacityInput.addEventListener("input", () => {
      if (busy) return;
      surfaceOpacityPreview = normalizedSurfaceOpacity(Number(surfaceOpacityInput.value) / 100);
      applySurfaceOpacity(surfaceOpacityPreview);
    });
    surfaceOpacityInput.addEventListener("change", persistSurfaceOpacity);
    colorInput.addEventListener("change", () => {
      const color = /^#[0-9a-f]{6}$/i.test(colorInput.value) ? colorInput.value.toUpperCase() : null;
      if (!color) { setMessage("纯色值无效，请重新选择。", "error"); return; }
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const context = canvas.getContext("2d");
      if (!context) { setMessage("无法生成纯色背景。", "error"); return; }
      context.fillStyle = color;
      context.fillRect(0, 0, 64, 64);
      perform("upload-theme", {
        name: `纯色 ${color}`,
        mime: "image/png",
        dataUrl: canvas.toDataURL("image/png"),
      }, "正在生成纯色主题…");
    });
    uploadInput.addEventListener("change", () => {
      const file = uploadInput.files?.[0];
      uploadInput.value = "";
      if (!file) return;
      const allowed = new Set(["image/png", "image/jpeg", "image/webp", "image/heic", "image/heif", "image/tiff"]);
      if (!allowed.has(file.type)) { setMessage("请选择 PNG、JPEG、WebP、HEIC 或 TIFF 图片。", "error"); return; }
      if (file.size < 1 || file.size > 50 * 1024 * 1024) { setMessage("图片必须小于 50 MB。", "error"); return; }
      const reader = new FileReader();
      reader.onerror = () => setMessage("图片读取失败，请重试。", "error");
      reader.onload = () => perform("upload-theme", {
        name: text(file.name.replace(/\.[^.]+$/u, ""), "我的主题"),
        mime: file.type,
        dataUrl: String(reader.result || ""),
      }, "正在处理壁纸…");
      reader.readAsDataURL(file);
    });
    resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(scheduleLayout) : null;
    const shell = selectors.shellMain ? document.querySelector(selectors.shellMain) : null;
    if (shell) resizeObserver?.observe(shell);
    mutationObserver = new MutationObserver(scheduleLayout);
    mutationObserver.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-dream-shell", "aria-hidden", "style"] });
    window.addEventListener("resize", scheduleLayout);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onDocumentPointerDown, true);
    document.addEventListener("click", onNativeHeaderClick, true);
    scheduleLayout();
    render();
    return true;
  };

  const onKeyDown = (event) => {
    if (event.key === "Escape" && open) {
      setOpen(false);
      launcher?.focus();
    }
  };
  const onDocumentPointerDown = (event) => {
    if (!open || event.composedPath().includes(host)) return;
    setOpen(false);
  };
  const onNativeHeaderClick = (event) => {
    if (!open || event.composedPath().includes(host)) return;
    const control = event.target?.closest?.("header button, header [role=button], header a");
    if (control) setOpen(false);
  };

  const dispose = () => {
    if (layoutFrame !== null) cancelAnimationFrame(layoutFrame);
    layoutFrame = null;
    resizeObserver?.disconnect();
    mutationObserver?.disconnect();
    window.removeEventListener("resize", scheduleLayout);
    document.removeEventListener("keydown", onKeyDown, true);
    document.removeEventListener("pointerdown", onDocumentPointerDown, true);
    document.removeEventListener("click", onNativeHeaderClick, true);
    for (const waiter of pending.values()) {
      clearTimeout(waiter.timeout);
      waiter.reject(new Error("皮肤控制器已重新载入。"));
    }
    pending.clear();
    if (window[resultKey] === receiveResult) delete window[resultKey];
    host?.remove();
    host = null;
  };

  window[STATE_KEY] = { dispose, refresh: () => refresh({ quiet: true }) };
  if (!install()) {
    document.addEventListener("DOMContentLoaded", install, { once: true });
    setTimeout(install, 0);
  }
})(__DREAM_SKIN_CONTROLLER_CONFIG_JSON__);
