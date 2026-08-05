import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

test("Skill metadata is valid and describes the two-step install boundary", async () => {
  const [skill, openai, packageText] = await Promise.all([
    fs.readFile(path.join(root, "SKILL.md"), "utf8"),
    fs.readFile(path.join(root, "agents", "openai.yaml"), "utf8"),
    fs.readFile(path.join(root, "package.json"), "utf8"),
  ]);
  const frontmatter = /^---\n([\s\S]*?)\n---\n/.exec(skill)?.[1] ?? "";
  const keys = [...frontmatter.matchAll(/^([a-z_]+):/gm)].map((match) => match[1]);
  assert.deepEqual(keys, ["name", "description"]);
  assert.match(frontmatter, /^name: codex-diy-skin$/m);
  assert.doesNotMatch(frontmatter, /^compatibility:/m);
  assert.match(skill, /Installing this Skill and applying the live skin are separate actions/);
  assert.match(skill, /\/bin\/bash "\/absolute\/skill\/root\/scripts\/install-dream-skin-macos\.sh" --no-launch/);
  assert.match(skill, /explicit permission before closing or restarting/);
  assert.match(skill, /visible, non-overlapping \*\*皮肤\*\* launcher/);
  assert.doesNotMatch(skill, /users do not need to install it as a Skill/i);

  const shortDescription = /short_description:\s*"([^"]+)"/.exec(openai)?.[1] ?? "";
  const defaultPrompt = /default_prompt:\s*"([^"]+)"/.exec(openai)?.[1] ?? "";
  assert.match(openai, /^\s*display_name: "Codex DIY Skin"$/m);
  assert.ok(shortDescription.length >= 25 && shortDescription.length <= 64);
  assert.match(defaultPrompt, /\$codex-diy-skin/);
  assert.match(skill, /historical `~\/\.codex\/codex-dream-skin-studio` engine path/);
  assert.equal(JSON.parse(packageText).name, "codex-diy-skin");
});

test("downloaded Skill subtree contains the controller but no restricted portrait preset", async () => {
  const required = [
    "assets/skin-controller-inject.js",
    "scripts/controller-upload-theme-macos.sh",
    "scripts/delete-theme-macos.sh",
    "scripts/resume-dream-skin-macos.sh",
    "scripts/install-dream-skin-macos.sh",
    "assets/green-mountains.jpg",
    "presets/preset-green-mountains/background.jpg",
    "docs/readme/codex-diy-skin-green-overview.jpg",
    "docs/readme/codex-diy-skin-green-panel.jpg",
  ];
  for (const relative of required) await fs.access(path.join(root, relative));
  await assert.rejects(
    fs.access(path.join(root, "presets", "preset-arina-hashimoto", "background.jpg")),
    { code: "ENOENT" },
  );
  await assert.rejects(
    fs.access(path.join(root, "presets", "preset-gothic-void-crusade", "background.jpg")),
    { code: "ENOENT" },
  );
  const installer = await fs.readFile(path.join(root, "scripts", "install-dream-skin-macos.sh"), "utf8");
  const readme = await fs.readFile(path.join(root, "README.md"), "utf8");
  assert.match(installer, /chmod 700 "\$temporary"\/\*\.command "\$temporary"\/scripts\/\*\.sh/,
    "the bootstrap must restore executable bits after GitHub ZIP download");
  assert.match(readme, /内容玻璃层 65%–100%/);
  assert.match(readme, /按钮、小窗口与透明度/);
  assert.match(readme, /不是已经重启后的官方 Codex 实拍/);
});
