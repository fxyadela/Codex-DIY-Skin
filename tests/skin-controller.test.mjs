import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import {
  buildControllerPayload,
  controllerEarlyPayloadFor,
  decodeControllerUpload,
  loadControllerPreferences,
  loadControllerState,
  normalizeControllerSurfaceOpacity,
  writeControllerSurfaceOpacity,
} from "../scripts/injector.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const macosRoot = path.resolve(here, "..");
const controllerPath = path.join(macosRoot, "assets", "skin-controller-inject.js");
const skinCssPath = path.join(macosRoot, "assets", "dream-skin.css");
const injectorPath = path.join(macosRoot, "scripts", "injector.mjs");
const commonPath = path.join(macosRoot, "scripts", "common-macos.sh");
const deletePath = path.join(macosRoot, "scripts", "delete-theme-macos.sh");
const execFileAsync = promisify(execFile);

test("controller payload is separate, parsable, and substitution-safe", async () => {
  const config = {
    binding: "__controller_$&_$'",
    resultKey: "__result_$`_$$",
    token: "token-$&-$'-$`-$$",
    selectors: { shellMain: "main", headerTint: "header" },
  };
  const payload = await buildControllerPayload(config);
  assert.doesNotMatch(payload, /__DREAM_SKIN_CONTROLLER_CONFIG_JSON__/);
  assert.match(payload, /token-\$&-\$'-\$`-\$\$/);
  assert.doesNotThrow(() => new Function(payload));
  assert.doesNotThrow(() => new Function(controllerEarlyPayloadFor(payload, "revision")));
});

test("upload envelope rejects shape and MIME confusion before local writes", async () => {
  const jpeg = await fs.readFile(path.join(
    macosRoot,
    "presets",
    "preset-green-mountains",
    "background.jpg",
  ));
  const decoded = decodeControllerUpload({
    name: "山水",
    mime: "image/jpeg",
    dataUrl: `data:image/jpeg;base64,${jpeg.toString("base64")}`,
  });
  assert.equal(decoded.extension, ".jpg");
  assert.equal(decoded.name, "山水");
  assert.deepEqual(decoded.bytes, jpeg);
  assert.throws(() => decodeControllerUpload({
    name: "bad",
    mime: "image/png",
    dataUrl: "data:image/jpeg;base64,YQ==",
  }), /does not match/);
  assert.throws(() => decodeControllerUpload({
    name: "bad",
    mime: "image/jpeg",
    dataUrl: "data:image/jpeg;base64,YQ==",
    path: "/tmp/not-allowed",
  }), /unsupported shape/);
});

test("catalog keeps distinct packages and marks active and bundled entries", async (t) => {
  const temporary = await fs.mkdtemp(path.join(os.tmpdir(), "dream-skin-controller-"));
  t.after(() => fs.rm(temporary, { recursive: true, force: true }));
  const themeDir = path.join(temporary, "theme");
  const themesRoot = path.join(temporary, "themes");
  await fs.mkdir(themeDir, { recursive: true });
  await fs.mkdir(themesRoot, { recursive: true });
  const activeConfig = JSON.parse(await fs.readFile(path.join(macosRoot, "assets", "theme.json"), "utf8"));
  await fs.copyFile(path.join(macosRoot, "assets", "green-mountains.jpg"), path.join(themeDir, "green-mountains.jpg"));
  await fs.writeFile(path.join(themeDir, "theme.json"), `${JSON.stringify(activeConfig)}\n`);
  await fs.writeFile(path.join(temporary, "state.json"), `${JSON.stringify({ session: "active" })}\n`, { mode: 0o600 });

  const entries = [
    { directory: "active-copy", id: activeConfig.id, name: "Current copy", css: "[data-ds-part=main]{opacity:.9}" },
    { directory: "same-art-a", id: "same-art-a", name: "Same art A", css: "[data-ds-part=main]{opacity:.8}" },
    { directory: "same-art-b", id: "same-art-b", name: "Same art B", css: "[data-ds-part=main]{opacity:.7}" },
    { directory: "preset-safe", id: "preset-safe", name: "Built in", css: "" },
  ];
  for (const entry of entries) {
    const directory = path.join(themesRoot, entry.directory);
    await fs.mkdir(directory);
    await fs.writeFile(path.join(directory, "theme.json"), `${JSON.stringify({
      ...activeConfig,
      id: entry.id,
      name: entry.name,
    })}\n`);
    if (entry.css) await fs.writeFile(path.join(directory, "theme.css"), entry.css);
  }

  const state = await loadControllerState(themeDir);
  assert.equal(state.session, "active");
  assert.equal(state.surfaceOpacity, 1);
  assert.equal(state.themes.length, 4, "same artwork with different package CSS must not be deduplicated");
  assert.equal(state.themes.filter((entry) => entry.active).length, 1);
  assert.equal(state.themes.find((entry) => entry.id === "preset-safe")?.bundled, true);
});

test("content glass opacity persists privately between 65% and 100%", async (t) => {
  const temporary = await fs.mkdtemp(path.join(os.tmpdir(), "dream-skin-opacity-"));
  t.after(() => fs.rm(temporary, { recursive: true, force: true }));
  const themeDir = path.join(temporary, "theme");
  await fs.mkdir(themeDir, { recursive: true });
  assert.equal((await loadControllerPreferences(themeDir)).surfaceOpacity, 1);
  assert.equal(normalizeControllerSurfaceOpacity(.65), .65);
  assert.equal(normalizeControllerSurfaceOpacity(1), 1);
  assert.throws(() => normalizeControllerSurfaceOpacity(.64), /65%/);
  assert.throws(() => normalizeControllerSurfaceOpacity(.649), /65%/);
  assert.throws(() => normalizeControllerSurfaceOpacity(1.01), /65%/);

  await writeControllerSurfaceOpacity(themeDir, .82);
  assert.deepEqual(await loadControllerPreferences(themeDir), { surfaceOpacity: .82 });
  const preferencePath = path.join(temporary, "controller-preferences.json");
  assert.equal((await fs.stat(preferencePath)).mode & 0o777, 0o600);
  await fs.chmod(preferencePath, 0o644);
  await assert.rejects(loadControllerPreferences(themeDir), /private single-link file/);
  await writeControllerSurfaceOpacity(themeDir, .79);
  assert.equal((await fs.stat(preferencePath)).mode & 0o777, 0o600);

  await fs.rm(preferencePath);
  const outside = path.join(temporary, "outside.json");
  await fs.writeFile(outside, "{}\n");
  await fs.symlink(outside, preferencePath);
  await assert.rejects(writeControllerSurfaceOpacity(themeDir, .75), /private regular file/);
  assert.equal(await fs.readFile(outside, "utf8"), "{}\n");
});

test("controller plane is narrow, authenticated, and survives real pause", async () => {
  const [controller, skinCss, injector, common, deletion] = await Promise.all([
    fs.readFile(controllerPath, "utf8"),
    fs.readFile(skinCssPath, "utf8"),
    fs.readFile(injectorPath, "utf8"),
    fs.readFile(commonPath, "utf8"),
    fs.readFile(deletePath, "utf8"),
  ]);
  assert.match(controller, /attachShadow\(\{ mode: "open" \}\)/);
  assert.match(controller, />皮肤<|<span>皮肤<\/span>/);
  assert.match(controller, /-webkit-app-region:\s*no-drag/);
  assert.match(controller, /getBoundingClientRect/);
  assert.match(controller, /50 \* 1024 \* 1024/);
  assert.match(controller, /image\/png,image\/jpeg,image\/webp,image\/heic,image\/heif,image\/tiff/);
  assert.match(controller, /type="color"/);
  assert.match(controller, /type="range" min="65" max="100" step="1"/);
  assert.match(controller, /set-surface-opacity/);
  assert.match(controller, /--ds-theme-surface-opacity/);
  assert.match(controller, /canvas\.toDataURL\("image\/png"\)/);
  assert.doesNotMatch(controller, /get-turn-usage|renderTasks|renderSkills|open-thread|WebSocket|XMLHttpRequest|fetch\(/);
  assert.match(controller, /name\.textContent = text\(theme\.name/,
    "theme names must be rendered as text, never interpolated into HTML");
  assert.match(skinCss, /--ds-content-glass:\s*rgb\(var\(--ds-panel-rgb\) \/ var\(--ds-theme-surface-opacity\)\)/);
  assert.match(skinCss, /\.composer-surface-chrome[\s\S]{0,260}background:\s*var\(--ds-content-glass\)/);

  assert.match(injector, /waitForCodexProbe\(session\)[\s\S]{0,900}ensureControllerSession\(record\)/,
    "the binding must be registered only after the target probe passes");
  assert.match(injector, /envelope\.token !== controllerToken/);
  assert.match(injector, /assertControllerKeys\([\s\S]{0,300}\["id", "token", "action", "payload"\]/);
  assert.match(injector, /let controllerActionChain = Promise\.resolve\(\)/,
    "all renderer windows must share one serialized mutation queue");
  assert.match(injector, /operation\.status === "paused"[\s\S]{0,700}invalidateEarly/);
  assert.doesNotMatch(
    injector.match(/else if \(operation\.status === "paused"\)[\s\S]*?\n      \}/)?.[0] ?? "",
    /releaseControlSessions/,
    "pause must retain the verified controller session",
  );
  assert.match(injector, /resumeControlSessions\(operation\)/);
  assert.match(common, /wait_for_injector_mode_ack "\$operation_token" "\$inj_pid" full/);

  assert.match(deletion, /preset-\*\) fail "Bundled presets cannot be deleted/);
  assert.match(deletion, /TARGET_CONTENT_ID" != "\$ACTIVE_CONTENT_ID/);
  assert.match(deletion, /\/bin\/mv "\$target_real" "\$DESTINATION"/);
  assert.doesNotMatch(deletion, /rm -rf "\$target_real"/);
});

test("delete helper moves only non-active custom themes recoverably", async (t) => {
  if (process.env.CODEX_DREAM_SKIN_SKIP_SIGNED_RUNTIME_TESTS === "1") {
    t.skip("requires the installed signed Codex Node runtime");
    return;
  }
  const temporary = await fs.mkdtemp(path.join(os.tmpdir(), "dream-skin-delete-"));
  t.after(() => fs.rm(temporary, { recursive: true, force: true }));
  const home = path.join(temporary, "home");
  const stateRoot = path.join(home, "Library", "Application Support", "CodexDreamSkinStudio");
  const activeRoot = path.join(stateRoot, "theme");
  const themesRoot = path.join(stateRoot, "themes");
  await fs.mkdir(activeRoot, { recursive: true });
  await fs.mkdir(themesRoot, { recursive: true });
  const base = JSON.parse(await fs.readFile(path.join(macosRoot, "assets", "theme.json"), "utf8"));
  const image = await fs.readFile(path.join(macosRoot, "assets", "green-mountains.jpg"));
  const writeTheme = async (directory, id, name) => {
    await fs.mkdir(directory, { recursive: true });
    await fs.writeFile(path.join(directory, "green-mountains.jpg"), image);
    await fs.writeFile(path.join(directory, "theme.json"), `${JSON.stringify({ ...base, id, name })}\n`);
  };
  await writeTheme(activeRoot, "active-theme", "Active");
  await writeTheme(path.join(themesRoot, "delete-me"), "delete-me", "Delete me");
  await writeTheme(path.join(themesRoot, "active-copy"), "active-theme", "Active copy");
  await writeTheme(path.join(themesRoot, "preset-protected"), "preset-protected", "Preset");
  const runDelete = (id) => execFileAsync("/bin/bash", [deletePath, "--id", id], {
    env: { ...process.env, HOME: home },
    encoding: "utf8",
    timeout: 30000,
    maxBuffer: 256 * 1024,
  });

  await runDelete("delete-me");
  await assert.rejects(fs.lstat(path.join(themesRoot, "delete-me")), { code: "ENOENT" });
  const deleted = await fs.readdir(path.join(stateRoot, "deleted-themes"));
  assert.equal(deleted.length, 1);
  assert.match(deleted[0], /^delete-me-/);

  await assert.rejects(runDelete("active-copy"), /active theme cannot be deleted/);
  await fs.access(path.join(themesRoot, "active-copy", "theme.json"));
  await assert.rejects(runDelete("preset-protected"), /Bundled presets cannot be deleted/);
  await fs.access(path.join(themesRoot, "preset-protected", "theme.json"));

  const outside = path.join(temporary, "outside-theme");
  await writeTheme(outside, "outside", "Outside");
  await fs.symlink(outside, path.join(themesRoot, "linked-theme"));
  await assert.rejects(runDelete("linked-theme"), /not found or is redirected/);
  await fs.access(path.join(outside, "theme.json"));
});

test("the macOS-only controller remains outside the shared skin renderer", async () => {
  const renderer = await fs.readFile(path.join(macosRoot, "assets", "renderer-inject.js"), "utf8");
  assert.doesNotMatch(renderer, /skin-controller|Runtime\.addBinding|set-surface-opacity/);
});
