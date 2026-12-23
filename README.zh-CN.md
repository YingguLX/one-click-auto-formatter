# ⚡ One-Click Auto Formatter for Visual Studio Code

[English](README.md) | **简体中文** | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md)

[仓库](https://github.com/YingguLX/one-click-auto-formatter) | [问题反馈](https://github.com/YingguLX/one-click-auto-formatter/issues) | [更新日志](CHANGELOG.md) | [许可证](LICENSE)

> 🪄 一次点击，清理并保存所有打开的标签页。

One-Click Auto Formatter 是一个轻量的 Visual Studio Code 扩展：使用每个文件自己的默认格式化程序，一键格式化并自动保存所有打开的文本文件，同时保持标签页打开并汇报结果。

## ✨ 功能

- 🎯 **尊重默认格式化程序**：调用 VS Code 内置的“格式化文档”命令，语言级和工作区格式化设置照常生效。
- 💾 **安全保存**：格式化前先保存未保存的修改，格式化产生改动后自动保存。
- 🗂️ **处理整个标签页列表**：遍历所有打开的文本文件，同一文件打开多个标签页时只格式化一次。
- 🪟 **不破坏工作区**：不会关闭标签页，批次结束后恢复原来的活动编辑器和选区。
- 🧹 **跳过不支持的内容**：自动跳过未命名文档和非文本标签页。
- 🧾 **清晰且可取消的报告**：显示实时进度，并在 **One-Click Auto Formatter** 输出面板中汇总有改动、无改动、跳过和失败的文档。
- 🎛️ **可选状态栏入口**：可以通过 `oneClickAutoFormatter.showStatusBarItem` 隐藏 **全部格式化** 按钮，同时保留命令面板命令。
- 🌍 **多语言界面**：为英文、简体中文、繁体中文、日文和韩文本地化命令标题、状态栏文字、通知和报告。
- 🔒 **本地运行**：不内置格式化器、不收集遥测、不发起网络请求、无运行时依赖。

## 📋 环境要求

- Visual Studio Code 1.80 或更高版本。
- 已为所用语言安装并启用格式化扩展。
- 如果某种语言有多个格式化器，建议在设置中明确默认格式化器：

```json
{
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

## 🚀 快速开始

### 方式一：状态栏

VS Code 启动后，点击右下角状态栏的 **全部格式化**。批量处理期间按钮会变为 **正在格式化...**，当前批次结束前的重复点击会被忽略。

### 方式二：命令面板

1. 按 `Ctrl+Shift+P` 打开命令面板。
2. 运行 **一键自动格式化: 格式化并保存所有打开的文档**。
3. 查看通知汇总，或打开 **One-Click Auto Formatter** 输出面板查看详情。

### 方式三：快捷键

为避免冲突，扩展没有绑定默认快捷键。可以在 **键盘快捷方式** 中搜索 `oneClickAutoFormatter.formatSaveAll` 并绑定自己的快捷键，或在 `keybindings.json` 中添加：

```json
{
  "key": "ctrl+alt+shift+f",
  "command": "oneClickAutoFormatter.formatSaveAll"
}
```

## ⚙️ 设置

| 设置 | 默认值 | 说明 |
| --- | --- | --- |
| `oneClickAutoFormatter.showStatusBarItem` | `true` | 在状态栏显示 **全部格式化** 按钮。隐藏后仍可通过命令面板运行。 |

## 🛠️ 工作方式

| 步骤 | 作用 |
| --- | --- |
| 1. 收集 | 枚举所有编辑器组中的文本标签页，按 URI 去重，并跳过未命名和非文本标签页。 |
| 2. 预保存 | 在格式化前保存目标文档中未保存的修改。 |
| 3. 格式化 | 激活文档并等待 VS Code 内置的“格式化文档”命令完成。 |
| 4. 保存 | 文档发生变化时自动保存格式化结果。 |
| 5. 报告 | 恢复原来的编辑器和选区，保持标签页打开，并显示汇总报告。 |

扩展使用 VS Code 自己的“格式化文档”命令，因此处理期间会依次激活文档；全部完成后会恢复原来的活动编辑器和选区。

## 🌐 本地化

扩展跟随 VS Code 的显示语言。命令标题、状态栏文字、进度消息、通知和报告字符串支持：

- 英文（`en`）— [README.md](README.md)
- 简体中文（`zh-cn`）— 本文件
- 繁体中文（`zh-tw`）— [README.zh-TW.md](README.zh-TW.md)
- 日文（`ja`）— [README.ja.md](README.ja.md)
- 韩文（`ko`）— [README.ko.md](README.ko.md)

为了保持 Marketplace 展示一致，扩展显示名和商店简介固定为英文。测试其他语言时，安装对应的 VS Code 语言包，执行 **Configure Display Language**，然后重新加载窗口。

## ⚠️ 已知限制

- 如果某种语言有多个格式化器且未配置 `editor.defaultFormatter`，VS Code 可能弹出自己的格式化器选择框，扩展无法提前选择。
- “无改动”可能表示文件本身已格式化、没有可用的格式化器，或格式化器选择被取消。
- 只会处理当前窗口中基于文件的文本标签页；未命名文档会被跳过，标签页不会关闭。
- 格式化错误和保存失败仅在 VS Code 将其暴露给扩展时才会进入报告；格式化错误也可能只出现在 VS Code 自己的通知中。

## 🧪 开发

安装依赖、校验本地化字符串并编译：

```powershell
npm install
npm run validate:l10n
npm run compile
```

在 VS Code 中按 `F5` 启动加载了此扩展的 Extension Development Host。

运行集成测试：

```powershell
npm test
```

`npm test` 会使用本机 VS Code，或在设置 `VSCODE_EXECUTABLE` 时使用指定路径，在隔离环境中运行 `test/runTest.js`。

构建 VSIX 包：

```powershell
npm run package
```

在扩展视图使用 **Install from VSIX...** 安装生成的 VSIX，或运行：

```powershell
code --install-extension one-click-auto-formatter-0.0.1.vsix
```

## 💬 问题与反馈

- **发现问题或有功能建议？** [提交 Issue](https://github.com/YingguLX/one-click-auto-formatter/issues)。
- **查看近期修改？** 阅读 [更新日志](CHANGELOG.md)。
- **需要用法帮助？** 查看上面的 **快速开始** 和 **工作方式** 章节。

## 🤝 贡献

欢迎贡献。较大的改动请先提交 Issue 讨论；Pull Request 请保持改动聚焦，并在可行时补充测试。

## 🔒 数据、隐私与遥测

One-Click Auto Formatter 完全在本地运行，不收集遥测、不向外部服务发送数据，也不会修改你的格式化器配置。

## 📄 许可证

[MIT](LICENSE) © 2026 Aries Shaw
