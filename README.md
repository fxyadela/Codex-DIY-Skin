<div align="center">

# Codex DIY Skin

### 把你喜欢的壁纸，变成一个真正能工作的 Codex 界面。

一个可安装的 Codex Skill：给 macOS 官方 Codex 桌面端加上可恢复的全窗皮肤，
以及应用内的 **「皮肤」按钮**。

**[一键安装](#一键安装)** · [皮肤按钮](#皮肤按钮能做什么) · [安全边界](#安全与隐私边界) · [常见问题](#常见问题)

[![Skill](https://img.shields.io/badge/Codex_Skill-codex--diy--skin-111827.svg)](#一键安装)
[![macOS](https://img.shields.io/badge/macOS-13%2B-111827.svg)](#系统要求)
[![Skill CI](https://github.com/fxyadela/Codex-DIY-Skin/actions/workflows/skill-ci.yml/badge.svg)](https://github.com/fxyadela/Codex-DIY-Skin/actions/workflows/skill-ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-111827.svg)](LICENSE)

</div>

<p align="center">
  <img src="docs/readme/codex-diy-skin-green-panel.jpg" width="100%" alt="Codex DIY Skin 绿色山水功能预览：右上角皮肤按钮打开紧凑小窗口，窗口内显示内容玻璃层 82% 透明度滑杆" />
</p>

**绿色山水功能预览**：一张壁纸连续铺满窗口，右上角「皮肤」按钮会打开紧凑小窗口，里面可以换图、暂停皮肤，并把内容玻璃层调到 **65%–100%**。上图由本仓库当前的控制器与皮肤 CSS 直接渲染，用来如实展示交互形态；它不是已经重启后的官方 Codex 实拍。

## 不是把一张图片盖在 Codex 上

Codex DIY Skin 不做整窗假截图，也不替换官方应用。它把背景放到真实界面下面，再根据首页、任务页和弹层调整可读性。

### 原生控件继续工作

侧栏、任务内容、项目选择器、输入框和标题栏按钮仍由 Codex 自己渲染。皮肤只负责背景、颜色和受约束的表面样式。

### 一张图铺满整个工作区

同一张壁纸延伸到侧栏和主区域，不需要为每块界面单独切图。任务页会自动降低背景干扰，避免正文被壁纸吃掉。

### 换图不用再碰脚本

安装后可以直接在 Codex 里打开「皮肤」按钮，切换主题、添加图片、生成纯色背景、调节内容玻璃层，或暂时关闭皮肤。

## 按钮、小窗口与透明度

### 1. 右上角「皮肤」按钮

<p align="center">
  <img src="docs/readme/codex-diy-skin-green-overview.jpg" width="100%" alt="Codex DIY Skin 绿色山水功能预览：皮肤小窗口关闭时，右上角保留独立的皮肤按钮" />
</p>

按钮会自动避开标题栏里已经存在的原生控件。它使用独立的 Shadow DOM 控制层；即使暂时暂停皮肤，当前已核验会话里的入口也可以继续保留。

### 2. 点击后打开紧凑小窗口

小窗口固定在按钮下方，不会整页跳转。点击空白处、标题栏其他按钮或按 `Esc` 都能关闭；窄窗口下会自动换位，避免和 Codex 自己的按钮重叠。

### 3. 内容玻璃层 65%–100%

滑动时即时预览，松手后保存。它只改变建议卡、项目区、输入框、任务卡与侧面内容面板的玻璃底板，不会把文字、图标和输入光标一起变淡。

- **65%**：更通透，能看到更多壁纸；
- **82%**：上方功能预览使用的平衡值；
- **100%**：内容底板完全不透明，也是兼容已有安装的默认值。

这个数值保存在本机私有偏好文件中，不写进主题包。换主题后仍会保留；偏好文件损坏或不合法时会安全回到 100%。

## 皮肤按钮能做什么

- **查看与刷新主题**：读取本机已保存主题，不从云端扫描私人图片；
- **切换主题**：经过主题锁、稳定暂存、内容指纹、Safe CSS 和真实渲染验证后再生效；
- **添加本地图片**：支持 PNG、JPEG、WebP、HEIC、HEIF 和 TIFF，单张最多 50 MB；
- **生成纯色壁纸**：选择颜色后在本机生成一个小型 PNG；
- **调节内容玻璃层**：在 65%–100% 之间即时预览并本地保存，不降低文字透明度；
- **暂停与恢复**：暂停时移除皮肤，控制入口在当前已核验会话中继续保留；
- **删除自建主题**：只允许处理非当前、非内置主题，并移动到可恢复目录，不直接永久删除。

按钮不会接受页面传入的文件路径、URL、脚本名或任意系统命令。

## 一键安装

把下面这句话发给 Codex：

```text
使用 $skill-installer 安装 https://github.com/fxyadela/Codex-DIY-Skin 仓库根目录的 Skill（path: .，name: codex-diy-skin）。
```

Skill 安装完成后，新开一个 Codex 任务，再发送：

```text
使用 $codex-diy-skin 安装并可见验证 Codex 里的「皮肤」按钮；关闭或重启 Codex 前先征得我的同意。
```

> 第一条指令安装的是可审计的 Skill，不会静默改动正在运行的 Codex。首次真正应用皮肤可能需要重启一次，所以它被保留为第二个、需要用户明确同意的动作。

## 使用流程

1. **安装 Skill**：Codex 从这个仓库下载并校验 `codex-diy-skin`；
2. **新开任务调用**：让 Skill 部署本机引擎，不直接修改官方应用包；
3. **确认首次应用**：Codex 正在运行时，关闭或重启前必须先询问你；
4. **可见验收**：同时确认当前主题生效、「皮肤」按钮可见，并且没有遮挡标题栏原生控件；
5. **日常换肤**：之后从应用内按钮切换、添加、暂停或恢复。

## 能力矩阵

| 能力 | 支持情况 |
|---|---|
| 全窗连续壁纸 | ✅ |
| 原生侧栏、任务与输入框交互 | ✅ |
| Codex 内「皮肤」按钮 | ✅ |
| 本地图片与纯色背景 | ✅ |
| 内容玻璃层 65%–100% | ✅ |
| 已保存主题切换 | ✅ |
| 暂停、恢复与官方外观还原 | ✅ |
| 修改 `.app`、`app.asar` 或代码签名 | ❌ |
| 自动上传私人壁纸 | ❌ |
| Windows | 暂不支持，本仓库为 macOS Skill |

## 安全与隐私边界

### 它会做的

- 使用官方 Codex 应用内已经签名的 Node.js，不要求全局安装 Node；
- 通过只绑定 `127.0.0.1` 的 CDP 会话注入皮肤；
- 核验 Codex 签名、Team ID、进程、端口、目标页面、主题与版本；
- 对图片大小、像素、媒体类型、主题结构和 Safe CSS 做有界校验；
- 用权限为 `0600` 的独立本机偏好保存玻璃层数值，并拒绝符号链接或越界值；
- 在失败时保留旧引擎、旧主题或回滚证据，不把“无法确认”写成“已经恢复”。

### 它不会做的

- 不修改官方 Codex 安装目录、`app.asar`、系统 ACL 或代码签名；
- 不关闭 Gatekeeper，也不要求使用不安全的执行策略；
- 不改写 API Key、模型供应商、账号、任务或插件，也不把聊天内容作为皮肤数据上传或长期记录；
- 不把本地壁纸上传到 GitHub、主题库或其他云端；
- 不在未询问的情况下关闭或重启已经运行的 Codex。

CDP 本身是能力很强的本机调试接口。皮肤运行期间，不要同时运行来源不明、可能连接本机调试端口的软件；不再使用时可以恢复官方外观并关闭该会话。

## 兼容已有安装

公开项目名是 `Codex DIY Skin`，Skill 名是 `codex-diy-skin`。底层仍保留以下历史标识：

```text
~/.codex/codex-dream-skin-studio
~/Library/Application Support/CodexDreamSkinStudio
com.openai.codex-dream-skin-studio.*
```

这些不是漏改。保留旧路径可以让早期安装原地升级，继续使用原来的主题、回滚状态和进程身份，而不是在同一台 Mac 上生成第二套引擎。

## 壁纸与公开素材

这个公开 Skill 只保留一张独特壁纸：**绿色山水 · Green Mountains**。维护者已明确确认，这张图是自己创作/生成的，或已获得公开再分发授权，并允许上传本 GitHub 仓库。现有元数据不能区分这两种来源，所以项目不会编造更具体的作者或来源结论。

为了同时支持默认主题和干净安装时播种预设，仓库中保存了两个字节完全相同的副本：`assets/green-mountains.jpg` 与 `presets/preset-green-mountains/background.jpg`，SHA-256 都是 `b2dcb290f22f405d1ddcb76c55706aadb9f3544e65a01db97b3492dde1c28021`。旧的 Gothic 壁纸、抽象默认图和旧展示图已从当前树删除。

完整说明见 [`NOTICE.md`](./NOTICE.md) 与 [`references/asset-provenance.md`](./references/asset-provenance.md)。添加自己的壁纸前，请自行确认图片、人物、IP 和商标的使用权。

## 系统要求

- macOS 13 Ventura 或更新版本；
- 官方 Codex 桌面端已安装，并至少正常启动过一次；
- 需要允许 Codex 在首次应用时执行一次经过确认的重启；
- 不需要另装 Node.js。

## 常见问题

<details>
<summary><strong>Skill 已经安装，为什么还没有出现皮肤按钮？</strong></summary>

安装 Skill 和应用皮肤是两个动作。安装完成后需要新开一个 Codex 任务，再调用 `$codex-diy-skin`。只有完成引擎部署、启动和可见验收后，才能确认按钮真的可用。

</details>

<details>
<summary><strong>为什么第一次可能需要重启 Codex？</strong></summary>

皮肤需要通过经过核验的本机 CDP 端口连接真实 Codex 渲染进程。正在运行的普通会话没有这条连接时，需要在得到你的同意后重新启动。Skill 不会把这一步伪装成无感操作。

</details>

<details>
<summary><strong>普通方式重新打开 Codex 后，按钮不见了怎么办？</strong></summary>

普通启动没有建立已核验的本机控制会话时，需要再次使用 Codex DIY Skin 启动入口。你的主题和图片仍保存在本机，不需要重新导入。

</details>

<details>
<summary><strong>能不能直接用我自己的图片？</strong></summary>

可以。通过「皮肤」按钮添加图片，或使用 Finder 定制入口。图片会复制到本机主题库，不会自动上传。请不要把没有再分发权的图片提交到公开仓库。

</details>

<details>
<summary><strong>透明度为什么只允许 65%–100%？</strong></summary>

低于 65% 时，复杂壁纸很容易穿透内容底板，明显降低正文和输入区可读性。这个范围只作用于内容玻璃层；如果想让壁纸本身更淡，应换一张处理过的图片，而不是把整个界面一起降透明。

</details>

<details>
<summary><strong>怎么恢复官方外观？</strong></summary>

可以先在「皮肤」按钮中暂停；需要完全恢复时，再调用 Skill 的 Restore 流程。涉及重启时仍会先征得你的同意。

</details>

## 本地验证

```bash
python3 ~/.codex/skills/.system/skill-creator/scripts/quick_validate.py .
npm test
```

完整引擎回归还需要 macOS、官方 Codex 内置运行时，以及上游双端共享测试环境。复制文件成功或进程启动成功，都不能代替真实界面验收。

## 上游、作者与许可

Codex DIY Skin 基于 [Fei-Away/Codex-Dream-Skin](https://github.com/Fei-Away/Codex-Dream-Skin) 开发，保留原项目的 MIT 许可、作者信息与素材归属。它是第三方衍生项目，不代表 OpenAI 或上游作者提供官方背书、维护或售后。

这个 Skill 由 **捏捏番茄** 整理、扩展和维护：

| | |
|---|---|
| X（Twitter） | [@iamcora13](https://x.com/iamcora13) |
| 小红书 | [捏捏番茄](https://www.xiaohongshu.com/user/profile/67952aba000000000e01356a) |
| 抖音 | [捏捏番茄](https://www.douyin.com/user/MS4wLjABAAAA8HEddoRiC7edoHeoDC48MvCoZuZMcY_EPjBv551akE8) |
| GitHub | [@fxyadela](https://github.com/fxyadela) |

欢迎通过 [Issues](https://github.com/fxyadela/Codex-DIY-Skin/issues) 或 Pull Requests 提交最小复现、预期结果、实际结果和相关截图。

[MIT License](LICENSE) © 2026 Codex Dream Skin Studio contributors、Codex DIY Skin contributors

<details>
<summary><strong>English quick start</strong></summary>

Ask Codex:

```text
Use $skill-installer to install the Skill at the repository root of https://github.com/fxyadela/Codex-DIY-Skin with path . and name codex-diy-skin.
```

Open a new Codex task after installation, then ask:

```text
Use $codex-diy-skin to install and visibly verify the in-app Skin button; ask before closing or restarting Codex.
```

Skill installation and live application are separate actions. This is an unofficial, MIT-licensed derivative of [Fei-Away/Codex-Dream-Skin](https://github.com/Fei-Away/Codex-Dream-Skin) for macOS.

</details>
