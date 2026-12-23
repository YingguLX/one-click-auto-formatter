# One-Click Auto Formatter Changelog

## Version 0.0.1: December 23, 2026

### Initial Development

- Created a lightweight VS Code extension that formats and automatically saves all open text documents in one click using each document's default formatter.
- Added the **Format All** status bar item with startup activation, visibility setting, cancellable progress, busy indicator, and re-entry guard.
- Added sequential document handling that deduplicates open files by URI, skips untitled and non-text tabs, pre-saves unsaved edits, formats through VS Code's built-in Format Document command, and automatically saves changed documents.
- Kept all tabs open and restored the original active editor, view column, and selection after each batch.
- Added detailed reports in the **One-Click Auto Formatter** Output channel and summary notifications for changed, unchanged, skipped, and failed documents.
- Added English, Simplified Chinese, Traditional Chinese, Japanese, and Korean localization for command titles, status bar text, progress messages, notifications, and reports, with localized README files and a validation script.
- Added the transparent rounded-rectangle icon, Marketplace metadata, README documentation, MIT license, changelog, reproducible `npm test` launcher, and VSIX packaging.
