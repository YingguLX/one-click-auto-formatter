# ⚡ One-Click Auto Formatter for Visual Studio Code

[English](README.md) | [简体中文](README.zh-CN.md) | **繁體中文** | [日本語](README.ja.md) | [한국어](README.ko.md)

[儲存庫](https://github.com/YingguLX/one-click-auto-formatter) | [問題回報](https://github.com/YingguLX/one-click-auto-formatter/issues) | [更新日誌](CHANGELOG.md) | [授權條款](LICENSE)

> 🪄 一次點擊，整理並儲存所有開啟的分頁。

One-Click Auto Formatter 是一個輕量的 Visual Studio Code 擴充功能：使用每個文件自己的預設格式化程式，一鍵格式化並自動儲存所有開啟的文字檔，同時保留分頁並回報結果。

## ✨ 功能

- 🎯 **尊重預設格式化程式**：呼叫 VS Code 內建的「格式化文件」命令，語言與工作區的格式化設定照常生效。
- 💾 **安全儲存**：格式化前先儲存未儲存的修改，格式化產生變更後自動儲存。
- 🗂️ **處理整個分頁清單**：逐一處理所有開啟的文字檔，同一檔案開啟多個分頁時只格式化一次。
- 🪟 **不破壞工作區**：不會關閉分頁，批次結束後還原原本的作用中編輯器與選取範圍。
- 🧹 **略過不支援的內容**：自動略過未命名文件與非文字分頁。
- 🧾 **清楚且可取消的報告**：顯示即時進度，並在 **One-Click Auto Formatter** 輸出面板彙總有變更、無變更、略過與失敗的文件。
- 🎛️ **可選的狀態列入口**：可透過 `oneClickAutoFormatter.showStatusBarItem` 隱藏 **全部格式化** 按鈕，同時保留命令面板命令。
- 🌍 **多語言介面**：為英文、簡體中文、繁體中文、日文與韓文本地化命令標題、狀態列文字、通知與報告。
- 🔒 **本機執行**：不內建格式化器、不收集遙測、不發起網路請求、無執行階段相依套件。

## 📋 環境需求

- Visual Studio Code 1.80 或更新版本。
- 已為使用的語言安裝並啟用格式化擴充功能。
- 若某種語言有多個格式化程式，建議在設定中指定預設格式化程式：

```json
{
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

## 🚀 快速開始

### 方式一：狀態列

VS Code 啟動後，點擊右下角狀態列的 **全部格式化**。批次處理期間按鈕會變成 **正在格式化...**，目前批次結束前的重複點擊會被忽略。

### 方式二：命令面板

1. 按 `Ctrl+Shift+P` 開啟命令面板。
2. 執行 **一鍵自動格式化: 格式化並儲存所有開啟的文件**。
3. 查看通知摘要，或開啟 **One-Click Auto Formatter** 輸出面板查看詳情。

### 方式三：鍵盤快速鍵

為避免衝突，擴充功能沒有綁定預設快速鍵。可在 **鍵盤快速鍵** 搜尋 `oneClickAutoFormatter.formatSaveAll` 並綁定自己的組合鍵，或在 `keybindings.json` 加入：

```json
{
  "key": "ctrl+alt+shift+f",
  "command": "oneClickAutoFormatter.formatSaveAll"
}
```

## ⚙️ 設定

| 設定 | 預設值 | 說明 |
| --- | --- | --- |
| `oneClickAutoFormatter.showStatusBarItem` | `true` | 在狀態列顯示 **全部格式化** 按鈕。隱藏後仍可從命令面板執行。 |

## 🛠️ 運作方式

| 步驟 | 作用 |
| --- | --- |
| 1. 收集 | 列舉所有編輯器群組中的文字分頁，依 URI 去重，並略過未命名與非文字分頁。 |
| 2. 預先儲存 | 格式化前先儲存目標文件中未儲存的修改。 |
| 3. 格式化 | 啟用文件並等待 VS Code 內建的「格式化文件」命令完成。 |
| 4. 儲存 | 文件發生變更時自動儲存格式化結果。 |
| 5. 報告 | 還原原本的編輯器與選取範圍，保留分頁，並顯示摘要報告。 |

擴充功能使用 VS Code 自己的「格式化文件」命令，因此處理期間會依序啟用文件；全部完成後會還原原本的作用中編輯器與選取範圍。

## 🌐 本地化

擴充功能跟隨 VS Code 的顯示語言。命令標題、狀態列文字、進度訊息、通知與報告字串支援：

- 英文（`en`）— [README.md](README.md)
- 簡體中文（`zh-cn`）— [README.zh-CN.md](README.zh-CN.md)
- 繁體中文（`zh-tw`）— 本文件
- 日文（`ja`）— [README.ja.md](README.ja.md)
- 韓文（`ko`）— [README.ko.md](README.ko.md)

為維持 Marketplace 展示一致，擴充功能顯示名稱與商店簡介固定為英文。測試其他語言時，請安裝對應的 VS Code 語言套件，執行 **Configure Display Language**，然後重新載入視窗。

## ⚠️ 已知限制

- 若某種語言有多個格式化程式且未設定 `editor.defaultFormatter`，VS Code 可能顯示自己的格式化程式選擇視窗，擴充功能無法預先選擇。
- 「無變更」可能表示文件本身已格式化、沒有可用的格式化程式，或格式化程式選擇被取消。
- 只會處理目前視窗中基於檔案的文字分頁；未命名文件會被略過，分頁不會關閉。
- 格式化錯誤與儲存失敗僅在 VS Code 將其暴露給擴充功能時才會列入報告；格式化錯誤也可能只出現在 VS Code 自己的通知中。

## 🧪 開發

安裝相依套件、驗證本地化字串並編譯：

```powershell
npm install
npm run validate:l10n
npm run compile
```

在 VS Code 中按 `F5` 啟動載入此擴充功能的 Extension Development Host。

執行整合測試：

```powershell
npm test
```

`npm test` 會使用本機 VS Code，或在設定 `VSCODE_EXECUTABLE` 時使用指定路徑，在隔離環境中執行 `test/runTest.js`。

建置 VSIX 套件：

```powershell
npm run package
```

在擴充功能檢視使用 **Install from VSIX...** 安裝產生的 VSIX，或執行：

```powershell
code --install-extension one-click-auto-formatter-0.0.1.vsix
```

## 💬 問題與回饋

- **發現問題或有功能建議？** [提交 Issue](https://github.com/YingguLX/one-click-auto-formatter/issues)。
- **查看近期修改？** 閱讀 [更新日誌](CHANGELOG.md)。
- **需要用法說明？** 查看上方的 **快速開始** 與 **運作方式** 章節。

## 🤝 貢獻

歡迎貢獻。較大的變更請先提交 Issue 討論；Pull Request 請保持改動聚焦，並在可行時補充測試。

## 🔒 資料、隱私與遙測

One-Click Auto Formatter 完全在本機執行，不收集遙測、不向外部服務傳送資料，也不會修改你的格式化程式設定。

## 📄 授權條款

[MIT](LICENSE) © 2026 Aries Shaw
