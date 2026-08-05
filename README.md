# Codex DIY Skin

给 macOS 官方 Codex 桌面端安装一个可恢复的全窗皮肤，以及应用内的
**「皮肤」按钮**。按钮可以切换已保存主题、添加本地图片、生成纯色壁纸、
暂停或恢复皮肤，并可恢复地删除非当前、非内置主题。

> 本项目基于
> [Fei-Away/Codex-Dream-Skin](https://github.com/Fei-Away/Codex-Dream-Skin)
> 开发，保留原项目的 MIT 许可、作者信息和素材归属。它不是 OpenAI 官方产品。

## 安装

把下面这句话发给 Codex：

```text
使用 $skill-installer 安装 https://github.com/fxyadela/Codex-DIY-Skin 仓库根目录的 Skill（path: .，name: codex-diy-skin）。
```

安装完成后新开一个 Codex 任务，再发送：

```text
使用 $codex-diy-skin 安装并可见验证 Codex 里的「皮肤」按钮；关闭或重启 Codex 前先征得我的同意。
```

这里有一个刻意保留的安全边界：第一条指令只安装可审计的 Skill，不会静默修改
正在运行的 Codex；首次真正应用皮肤可能需要一次经过你同意的重启。

## 它会做什么

- 保持 Codex 原生侧栏、任务内容、项目选择器和输入框可交互。
- 通过仅绑定本机回环地址的 CDP 注入，不修改官方 `.app`、`app.asar` 或代码签名。
- 在 Codex 内提供经过约束的「皮肤」按钮，不接受网页传入的文件路径、URL 或任意命令。
- 切换、导入和删除继续经过锁、稳定暂存、内容指纹、Safe CSS 与可见渲染验证。
- 暂停皮肤后保留控制按钮；恢复时重新核对精确主题与版本。
- 用户选择的图片只保存在本机，不会自动上传到 GitHub 或主题库。

## 兼容已有安装

公开名称是 `Codex DIY Skin`，Skill 名称是 `codex-diy-skin`。底层仍保留以下
历史兼容路径和进程标识：

- `~/.codex/codex-dream-skin-studio`
- `~/Library/Application Support/CodexDreamSkinStudio`
- `com.openai.codex-dream-skin-studio.*`

这些旧标识不是漏改。保留它们可以让已有安装原地升级，并继续使用原来的主题、
回滚记录和已核验进程，而不是生成第二套引擎。

## 壁纸与素材

维护者当前使用的绿色山水壁纸只保留在其本机，未进入本仓库，因为公开再分发
授权没有得到确认。仓库只包含安装和测试所需、带有来源记录的默认素材；详见
[`NOTICE.md`](./NOTICE.md) 和
[`references/asset-provenance.md`](./references/asset-provenance.md)。

## 系统要求

- macOS 13 或更新版本。
- 官方 Codex 桌面端已安装并至少启动过一次。
- 无需另装 Node.js；安装器只使用通过签名核验的 Codex 内置 Node.js。

## 本地验证

```bash
python3 ~/.codex/skills/.system/skill-creator/scripts/quick_validate.py .
node --test tests/skill-package.test.mjs
```

完整引擎测试需要 macOS、官方 Codex 内置运行时以及仓库中的相应测试环境。

## English quick start

Ask Codex:

```text
Use $skill-installer to install the Skill at the repository root of https://github.com/fxyadela/Codex-DIY-Skin with path . and name codex-diy-skin.
```

Open a new Codex task after installation, then ask:

```text
Use $codex-diy-skin to install and visibly verify the in-app Skin button; ask before closing or restarting Codex.
```

Skill installation and live application are separate actions. The project is an
MIT-licensed derivative of
[Fei-Away/Codex-Dream-Skin](https://github.com/Fei-Away/Codex-Dream-Skin)
and is not affiliated with OpenAI.

## License

MIT. See [`LICENSE`](./LICENSE) and [`NOTICE.md`](./NOTICE.md). The original
copyright line and upstream attribution are retained.
