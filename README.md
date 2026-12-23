# ⚡ One-Click Auto Formatter for Visual Studio Code

**English** | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md)

[Repository](https://github.com/YingguLX/one-click-auto-formatter) | [Issues](https://github.com/YingguLX/one-click-auto-formatter/issues) | [Changelog](CHANGELOG.md) | [License](LICENSE)

> 🪄 One click. Every open tab. Clean and saved.

One-Click Auto Formatter is a lightweight Visual Studio Code extension that formats and automatically saves all open text documents in one click using each file's default formatter, while keeping tabs open and reporting the results.

## ✨ Features

- 🎯 **Respects your default formatter** — uses VS Code's built-in Format Document command, so language-specific and workspace formatter settings keep working as usual.
- 💾 **Saves safely** — pre-saves unsaved edits before formatting and automatically saves formatted changes afterward.
- 🗂️ **Handles the whole tab stack** — walks through every open text document and formats a file only once even when it is open in several tabs.
- 🪟 **Keeps your workspace intact** — never closes tabs and restores your original active editor and selection when the batch finishes.
- 🧹 **Skips what it cannot handle** — leaves untitled documents and non-text tabs alone.
- 🧾 **Clear, cancellable reporting** — shows live progress and summarizes changed, unchanged, skipped, and failed documents in the **One-Click Auto Formatter** Output channel.
- 🎛️ **Optional status bar entry** — hide the **Format All** button with `oneClickAutoFormatter.showStatusBarItem` while keeping the Command Palette command available.
- 🌍 **Speaks your language** — localizes command titles, status bar text, notifications, and reports for English, Simplified Chinese, Traditional Chinese, Japanese, and Korean.
- 🔒 **Local by design** — no custom formatter, no telemetry, no network requests, and no runtime dependencies.

## 📋 Requirements

- Visual Studio Code 1.80 or newer.
- A formatter extension installed and enabled for the languages you use.
- For the best results with languages that have multiple formatters, configure a default formatter in your settings:

```json
{
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

## 🚀 Quick Start

### Option 1: Status bar

After VS Code starts, click **Format All** on the right side of the status bar. While the batch is running, the button changes to **Formatting...** and further clicks are ignored until the current run finishes.

### Option 2: Command Palette

1. Press `Ctrl+Shift+P` to open the Command Palette.
2. Run **One-Click Auto Formatter: Format & Save All Open Documents**.
3. Check the summary notification or open the **One-Click Auto Formatter** Output channel for details.

### Option 3: Keyboard shortcut

No default keybinding is assigned to avoid conflicts. Bind your own shortcut in **Keyboard Shortcuts** by searching for `oneClickAutoFormatter.formatSaveAll`, or add an entry to `keybindings.json`:

```json
{
  "key": "ctrl+alt+shift+f",
  "command": "oneClickAutoFormatter.formatSaveAll"
}
```

## ⚙️ Settings

| Setting | Default | Description |
| --- | --- | --- |
| `oneClickAutoFormatter.showStatusBarItem` | `true` | Show the **Format All** button in the status bar. The Command Palette command remains available when hidden. |

## 🛠️ How It Works

| Step | What happens |
| --- | --- |
| 1. Collect | Enumerates text tabs across all editor groups, deduplicates files by URI, and skips untitled and non-text tabs. |
| 2. Pre-save | Saves any unsaved edits in the target document before formatting. |
| 3. Format | Activates the document and awaits VS Code's built-in Format Document command. |
| 4. Save | Saves the formatted result automatically if the document changed. |
| 5. Report | Restores the original editor and selection, keeps tabs open, and shows a summary report. |

The extension uses VS Code's own Format Document command, so it activates each document in turn while working. Your original active editor and selection are restored when the batch finishes.

## 🌐 Localization

The extension follows VS Code's display language. Command titles, status bar text, progress messages, notifications, and report strings are localized in:

- English (`en`) — this file
- Simplified Chinese (`zh-cn`) — [README.zh-CN.md](README.zh-CN.md)
- Traditional Chinese (`zh-tw`) — [README.zh-TW.md](README.zh-TW.md)
- Japanese (`ja`) — [README.ja.md](README.ja.md)
- Korean (`ko`) — [README.ko.md](README.ko.md)

The extension display name and listing description stay in English across locales for consistent Marketplace presentation. To test another language, install the corresponding VS Code language pack, run **Configure Display Language**, and reload the window.

## ⚠️ Known Limitations

- When a language has multiple formatters and no `editor.defaultFormatter` is configured, VS Code may show its own formatter picker. The extension cannot choose a formatter in advance.
- An unchanged result can mean the file was already formatted, no formatter was available, or the formatter picker was cancelled.
- Only file-backed text tabs in the current window are processed. Untitled documents are skipped, and tabs are not closed.
- Formatter errors and save failures are reported when VS Code exposes them to the extension. Formatter errors may also appear only in VS Code's own notifications.

## 🧪 Development

Install dependencies, validate localization strings, and compile:

```powershell
npm install
npm run validate:l10n
npm run compile
```

Press `F5` in VS Code to launch an Extension Development Host with this extension loaded.

Run the integration test suite:

```powershell
npm test
```

`npm test` uses the local VS Code executable, or `VSCODE_EXECUTABLE` when set, to run `test/runTest.js` in an isolated profile. The test verifies startup activation, pre-saving, formatting, automatic saving, tab retention, untitled skipping, and original editor restoration.

Build a VSIX package:

```powershell
npm run package
```

Install the generated VSIX from the Extensions view using **Install from VSIX...**, or run:

```powershell
code --install-extension one-click-auto-formatter-0.0.1.vsix
```

## 💬 Questions and Feedback

- **Found a bug or have a feature idea?** [Open an issue](https://github.com/YingguLX/one-click-auto-formatter/issues).
- **Want to check recent changes?** See the [Changelog](CHANGELOG.md).
- **Need usage help?** Start with the **Quick Start** and **How It Works** sections above.

## 🤝 Contributing

Contributions are welcome. Open an issue to discuss larger changes before submitting a pull request, and keep changes focused with tests where practical.

## 🔒 Data, Privacy, and Telemetry

One-Click Auto Formatter runs entirely locally. It does not collect telemetry, send data to external services, or modify your formatter configuration.

## 📄 License

[MIT](LICENSE) © 2026 Aries Shaw
