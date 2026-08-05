import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const outputRoot = path.join(root, "docs", "readme");
const chromePath = process.env.CODEX_DIY_SKIN_CHROME
  || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const [skinCss, controllerSource, wallpaper] = await Promise.all([
  fs.readFile(path.join(root, "assets", "dream-skin.css"), "utf8"),
  fs.readFile(path.join(root, "assets", "skin-controller-inject.js"), "utf8"),
  fs.readFile(path.join(root, "assets", "green-mountains.jpg")),
]);
const artDataUrl = `data:image/jpeg;base64,${wallpaper.toString("base64")}`;
const config = {
  binding: "__codexDiySkinPreviewBinding",
  resultKey: "__codexDiySkinPreviewResult",
  token: "preview-token-2026",
  selectors: { shellMain: "main.main-surface", headerTint: "header.app-header-tint" },
};
const protocolGate = 'if (location.protocol !== "app:" || !bindingName || !resultKey || !requestToken) return;';
if (!controllerSource.includes(protocolGate)) {
  throw new Error("Controller protocol gate changed; update the preview adapter before rendering.");
}
const controllerPayload = controllerSource
  .replace(protocolGate, "if (!bindingName || !resultKey || !requestToken) return;")
  .replace("__DREAM_SKIN_CONTROLLER_CONFIG_JSON__", JSON.stringify(config));

const shellCss = `
  html, body { width: 100%; height: 100%; overflow: hidden; }
  body { margin: 0; }
  .app-shell-left-panel { position: fixed; inset: 0 auto 0 0; width: 248px; padding: 54px 16px 18px; z-index: 4; }
  .brand { display: flex; align-items: center; gap: 10px; margin: 0 8px 24px; font-size: 14px; font-weight: 760; }
  .brand-dot { width: 24px; height: 24px; display: grid; place-items: center; border-radius: 8px; background: rgb(var(--ds-accent-rgb) / .2); color: var(--ds-accent); }
  .nav-label { margin: 17px 9px 7px; color: var(--ds-muted); font-size: 10px; font-weight: 750; letter-spacing: .08em; }
  .nav-item { width: 100%; display: flex; gap: 10px; align-items: center; padding: 9px 10px; border: 0; border-radius: 9px; background: transparent; color: var(--ds-text); text-align: left; }
  .nav-item.active { background: rgb(var(--ds-accent-rgb) / .13); }
  .main-surface { position: fixed; inset: 0 0 0 248px; min-width: 0; }
  .app-header-tint { height: 42px; display: flex; align-items: center; justify-content: space-between; padding: 0 18px 0 22px; }
  .header-copy { color: var(--ds-muted); font-size: 12px; }
  .header-actions { display: flex; gap: 8px; }
  .header-actions button { width: 28px; height: 28px; border: 1px solid var(--ds-line); border-radius: 8px; background: rgb(var(--ds-panel-rgb) / .54); color: var(--ds-text); }
  [role="main"] { height: calc(100% - 42px); display: grid; place-items: center; padding: 34px; }
  .home { width: min(870px, calc(100vw - 390px)); display: grid; gap: 16px; }
  .eyebrow { color: var(--ds-accent); font-size: 11px; font-weight: 780; letter-spacing: .12em; }
  h1 { margin: 0; max-width: 540px; color: var(--ds-text); font-size: 42px; line-height: 1.08; letter-spacing: -.035em; text-shadow: 0 2px 20px rgb(var(--ds-bg-rgb) / .6); }
  .intro { margin: 0; max-width: 520px; color: var(--ds-muted); font-size: 14px; line-height: 1.65; }
  .group\\/home-suggestions { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  .group\\/home-suggestions button { min-width: 0; }
  .composer-wrap { display: grid; margin-top: 4px; }
  .mock-_homeUtilityBar_ { min-height: 45px; display: flex; align-items: center; padding: 0 16px; color: var(--ds-muted); }
  .composer-surface-chrome { min-height: 94px; padding: 17px 18px; color: var(--ds-muted); }
  .composer-row { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; }
  .send { width: 32px; height: 32px; border: 0; border-radius: 10px; background: var(--ds-accent); color: var(--ds-bg); font-weight: 800; }
  .project-selector { display: flex; gap: 8px; }
  .project-selector button { border: 1px solid var(--ds-line); border-radius: 8px; padding: 6px 10px; background: transparent; color: var(--ds-text); }
`;

const html = `<!doctype html>
<html data-dream-skin="active" data-dream-shell="dark" data-dream-art-wide="true" data-dream-art-safe="left">
<head><meta charset="utf-8"><style>
  :root {
    --dream-skin-art: url("${artDataUrl}");
    --dream-skin-name: "绿色山水 · Green Mountains";
    --dream-skin-brand-subtitle: "CODEX DIY SKIN";
    --dream-skin-tagline: "慢一点，专注眼前这一刻。";
    --dream-skin-quote: "LIVE THE MOMENT";
    --dream-skin-status: "GREEN MOUNTAINS ONLINE";
    --ds-bg: #071116; --ds-panel: #0b1a20; --ds-panel-2: #10272c;
    --ds-bg-rgb: 7 17 22; --ds-panel-rgb: 11 26 32; --ds-panel-2-rgb: 16 39 44;
    --ds-text: #e9fff1; --ds-muted: #9ebdb3; --ds-text-rgb: 233 255 241;
    --ds-muted-rgb: 158 189 179; --ds-accent: #7cff46; --ds-accent-rgb: 124 255 70;
    --ds-secondary-rgb: 54 215 232; --ds-highlight-rgb: 134 184 144;
    --ds-line: rgb(124 255 70 / .28); --ds-theme-surface-opacity: .82;
  }
  ${shellCss}
  ${skinCss}
</style></head>
<body>
  <aside class="app-shell-left-panel">
    <div class="brand"><span class="brand-dot">◇</span><span>Codex</span></div>
    <div class="nav-label">工作区</div>
    <button class="nav-item active">⌂ <span>新任务</span></button>
    <button class="nav-item">⌕ <span>搜索</span></button>
    <button class="nav-item">▣ <span>技能</span></button>
    <div class="nav-label">最近任务</div>
    <button class="nav-item">○ <span>Codex DIY Skin</span></button>
    <button class="nav-item">○ <span>README 展示</span></button>
  </aside>
  <main class="main-surface" data-app-shell-main-surface>
    <header class="app-header-tint"><span class="header-copy">Codex DIY Skin</span><div class="header-actions"><button aria-label="通知">·</button><button aria-label="设置">⌘</button></div></header>
    <div role="main">
      <div class="home">
        <span data-testid="home-icon" hidden></span>
        <div class="eyebrow">绿色山水 · GREEN MOUNTAINS</div>
        <h1>把喜欢的画面，变成真正能工作的 Codex。</h1>
        <p class="intro">原生侧栏、任务内容与输入框继续工作。右上角的「皮肤」按钮打开一个紧凑小窗口，随时换图、暂停或调整内容玻璃层。</p>
        <div class="group/home-suggestions">
          <button><span>◌</span><span>整理今天的任务</span></button>
          <button><span>◇</span><span>继续当前项目</span></button>
          <button><span>⌁</span><span>检查代码变化</span></button>
          <button><span>＋</span><span>创建一个 Skill</span></button>
        </div>
        <div class="composer-wrap">
          <div class="mock-_homeUtilityBar_"><div class="horizontal-scroll-fade-mask"><div class="group/project-selector project-selector"><button>Codex-DIY-Skin</button><button>本地</button></div></div></div>
          <div class="composer-surface-chrome"><div class="composer-row"><span>让 Codex 帮你完成接下来的工作…</span><button class="send">↑</button></div></div>
        </div>
      </div>
    </div>
  </main>
</body></html>`;

await fs.mkdir(outputRoot, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: chromePath });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(({ binding, resultKey, token }) => {
    const state = {
      session: "active",
      activeTheme: { id: "preset-green-mountains", name: "绿色山水 · Green Mountains" },
      surfaceOpacity: .82,
      themes: [
        { id: "preset-green-mountains", name: "绿色山水 · Green Mountains", accent: "#7CFF46", active: true, bundled: true },
      ],
    };
    window[binding] = (raw) => {
      const envelope = JSON.parse(raw);
      if (envelope.token !== token) return;
      if (envelope.action === "set-surface-opacity") state.surfaceOpacity = envelope.payload.value;
      const message = envelope.action === "set-surface-opacity"
        ? `内容玻璃层已调整为 ${Math.round(state.surfaceOpacity * 100)}%。` : "";
      queueMicrotask(() => window[resultKey]?.(envelope.id, { ok: true, message, state }));
    };
  }, config);
  await page.addScriptTag({ content: controllerPayload });
  await page.waitForFunction(() => document.querySelector("#codex-dream-skin-controller")?.shadowRoot?.querySelector(".launcher"));
  await page.screenshot({
    path: path.join(outputRoot, "codex-diy-skin-green-overview.jpg"),
    type: "jpeg",
    quality: 90,
  });
  await page.evaluate(() => document.querySelector("#codex-dream-skin-controller").shadowRoot.querySelector(".launcher").click());
  await page.waitForFunction(() => {
    const host = document.querySelector("#codex-dream-skin-controller");
    return host?.dataset.open === "true" && host.shadowRoot.querySelector(".surface-opacity")?.value === "82";
  });
  await page.screenshot({
    path: path.join(outputRoot, "codex-diy-skin-green-panel.jpg"),
    type: "jpeg",
    quality: 90,
  });
} finally {
  await browser.close();
}
