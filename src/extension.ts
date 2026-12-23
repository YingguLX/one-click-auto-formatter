/**
 * One-Click Auto Formatter
 *
 * Formats and automatically saves all open text documents using VS Code's default
 * formatter. The extension intentionally activates each document in turn because the
 * built-in `editor.action.formatDocument` command operates on the active editor.
 */
import * as vscode from 'vscode';

/** Command registered in package.json and invoked by the status bar item. */
const commandId = 'oneClickAutoFormatter.formatSaveAll';

/** Name of the Output panel channel that receives detailed batch reports. */
const outputName = 'One-Click Auto Formatter';

/** A unique file-backed document to process, including its original editor group. */
type Target = {
    uri: vscode.Uri;
    viewColumn: vscode.ViewColumn;
};

/** A file-level skip or failure entry displayed in the report. */
type Failure = {
    file: string;
    reason: string;
};

/** Aggregated results for one batch run. */
type Outcome = {
    changed: string[];
    unchanged: string[];
    skipped: Failure[];
    failed: Failure[];
    cancelled: boolean;
    remaining: number;
};

/** Result of processing a single document. */
type ItemResult =
    | { kind: 'changed' }
    | { kind: 'unchanged' }
    | { kind: 'failed'; reason: string }
    | { kind: 'skipped'; reason: string };

/** Extracts a readable message from an unknown thrown value for localized reports. */
function errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}

/** Returns the path used in reports; untitled buffers fall back to their generated name. */
function displayName(uri: vscode.Uri): string {
    if (uri.scheme === 'untitled') {
        return uri.path || 'untitled';
    }
    return vscode.workspace.asRelativePath(uri, false);
}

/**
 * Collects unique file-backed text tabs across all editor groups.
 * Untitled documents are recorded as skipped once, and non-text tabs such as terminals,
 * output panels, and custom editors are ignored.
 */
function collectTargets(outcome: Outcome): Target[] {
    const targets = new Map<string, Target>();
    const skippedUntitled = new Set<string>();

    for (const group of vscode.window.tabGroups.all) {
        for (const tab of group.tabs) {
            // Only regular text editor tabs can be formatted and saved by this extension.
            if (!(tab.input instanceof vscode.TabInputText)) {
                continue;
            }

            const uri = tab.input.uri;
            const key = uri.toString();

            // Untitled buffers have no file path to save, so record them once and skip them.
            if (uri.scheme === 'untitled') {
                if (!skippedUntitled.has(key)) {
                    skippedUntitled.add(key);
                    outcome.skipped.push({
                        file: displayName(uri),
                        reason: vscode.l10n.t('Untitled document')
                    });
                }
                continue;
            }

            // Keep the first tab for a URI so duplicate tabs are formatted only once.
            if (!targets.has(key)) {
                targets.set(key, { uri, viewColumn: group.viewColumn });
            }
        }
    }

    return [...targets.values()];
}

/** Saves one document and returns true only when it is clean afterward. */
async function saveDocument(doc: vscode.TextDocument): Promise<boolean> {
    try {
        const saved = await doc.save();
        return saved && !doc.isDirty;
    } catch {
        return false;
    }
}

/**
 * Activates the target document in its original editor group and confirms that it became
 * the active editor, because Format Document always targets the active editor.
 */
async function activateDocument(
    doc: vscode.TextDocument,
    viewColumn: vscode.ViewColumn
): Promise<boolean> {
    try {
        const editor = await vscode.window.showTextDocument(doc, {
            viewColumn,
            preserveFocus: false,
            preview: false
        });
        return editor.document.uri.toString() === doc.uri.toString();
    } catch {
        return false;
    }
}

/**
 * Processes one document: open, pre-save unsaved edits, activate, await Format Document,
 * save formatted changes, and classify the outcome. Every failure is converted into a
 * per-file result so one broken document does not abort the rest of the batch.
 */
async function processDocument(target: Target): Promise<ItemResult> {
    let doc: vscode.TextDocument;

    try {
        // Opening the URI returns the existing text document or loads it lazily.
        doc = await vscode.workspace.openTextDocument(target.uri);
    } catch (error) {
        return {
            kind: 'failed',
            reason: vscode.l10n.t('Failed to open: {0}', errorMessage(error))
        };
    }

    // Persist unsaved edits before formatting so they are never lost if formatting fails.
    if (doc.isDirty && !(await saveDocument(doc))) {
        return { kind: 'failed', reason: vscode.l10n.t('Pre-save failed') };
    }

    // Format Document only targets the active editor, so focus the target tab first.
    if (!(await activateDocument(doc, target.viewColumn))) {
        return {
            kind: 'failed',
            reason: vscode.l10n.t('Failed to activate target editor')
        };
    }

    // Capture the model version so a real text change can be distinguished from a no-op.
    const versionBefore = doc.version;

    try {
        // Await completion so formatting edits are fully applied before the save check.
        await vscode.commands.executeCommand('editor.action.formatDocument');
    } catch (error) {
        return {
            kind: 'failed',
            reason: vscode.l10n.t('Formatting failed: {0}', errorMessage(error))
        };
    }

    // Saving may fail for read-only files or filesystems; leave such documents open.
    if (doc.isDirty && !(await saveDocument(doc))) {
        return {
            kind: 'failed',
            reason: vscode.l10n.t('Save after formatting failed')
        };
    }

    if (doc.isDirty) {
        return {
            kind: 'failed',
            reason: vscode.l10n.t('Document remained unsaved')
        };
    }

    // A formatter may succeed without changing text (already formatted or no formatter).
    return doc.version !== versionBefore
        ? { kind: 'changed' }
        : { kind: 'unchanged' };
}

/** Restores the editor that was active before the batch, including its group and selection. */
async function restoreEditor(
    originalUri: string | undefined,
    originalViewColumn: vscode.ViewColumn | undefined,
    originalSelection: vscode.Range | undefined
): Promise<void> {
    if (!originalUri) {
        return;
    }

    // The original document may have been closed while the batch was running.
    const doc = vscode.workspace.textDocuments.find(
        item => item.uri.toString() === originalUri
    );

    if (!doc) {
        return;
    }

    try {
        await vscode.window.showTextDocument(doc, {
            ...(originalViewColumn === undefined ? {} : { viewColumn: originalViewColumn }),
            preserveFocus: false,
            preview: false,
            ...(originalSelection === undefined ? {} : { selection: originalSelection })
        });
    } catch {
        return;
    }
}

/** Writes the localized per-file outcome and summary to the Output channel. */
function writeReport(output: vscode.OutputChannel, outcome: Outcome): void {
    // Log a timestamped header so multiple batch runs are easy to distinguish.
    output.appendLine(`[${new Date().toISOString()}] One-Click Auto Formatter`);

    for (const file of outcome.changed) {
        output.appendLine(vscode.l10n.t('[formatted] {0}', file));
    }
    for (const file of outcome.unchanged) {
        output.appendLine(vscode.l10n.t('[unchanged] {0}', file));
    }
    for (const item of outcome.skipped) {
        output.appendLine(vscode.l10n.t('[skipped] {0} - {1}', item.file, item.reason));
    }
    for (const item of outcome.failed) {
        output.appendLine(vscode.l10n.t('[failed] {0} - {1}', item.file, item.reason));
    }
    if (outcome.cancelled) {
        output.appendLine(
            vscode.l10n.t('[cancelled] {0} document(s) remaining', outcome.remaining)
        );
    }

    output.appendLine(
        vscode.l10n.t(
            'Summary: {0} changed, {1} unchanged, {2} skipped, {3} failed',
            outcome.changed.length,
            outcome.unchanged.length,
            outcome.skipped.length,
            outcome.failed.length
        )
    );
    output.appendLine(
        vscode.l10n.t(
            'Note: An unchanged result may mean the file was already formatted, no formatter was available, or the formatter picker was cancelled.'
        )
    );
}

/**
 * Coordinates one full batch run: collect targets, process them sequentially, restore the
 * original editor, write the detailed report, and show a localized summary notification.
 */
async function formatAllOpenDocuments(output: vscode.OutputChannel): Promise<void> {
    // Remember the user's editor so it can be restored after all tab switches.
    const originalEditor = vscode.window.activeTextEditor;
    const originalUri = originalEditor?.document.uri.toString();
    const originalViewColumn = originalEditor?.viewColumn;
    const originalSelection = originalEditor?.selection;

    const outcome: Outcome = {
        changed: [],
        unchanged: [],
        skipped: [],
        failed: [],
        cancelled: false,
        remaining: 0
    };

    try {
        await vscode.window.withProgress(
            {
                location: vscode.ProgressLocation.Notification,
                title: 'One-Click Auto Formatter',
                cancellable: true
            },
            async (progress, token) => {
                const targets = collectTargets(outcome);
                const total = targets.length;
                let processed = 0;

                for (let index = 0; index < targets.length; index++) {
                    // Check cancellation between documents instead of interrupting a formatter.
                    if (token.isCancellationRequested) {
                        outcome.cancelled = true;
                        outcome.remaining = total - index;
                        break;
                    }

                    const target = targets[index];
                    const file = displayName(target.uri);
                    progress.report({
                        message: `${index + 1}/${total} ${file}`,
                        increment: total === 0 ? 0 : 100 / total
                    });

                    const result = await processDocument(target);
                    processed++;

                    if (result.kind === 'changed') {
                        outcome.changed.push(file);
                    } else if (result.kind === 'unchanged') {
                        outcome.unchanged.push(file);
                    } else if (result.kind === 'skipped') {
                        outcome.skipped.push({ file, reason: result.reason });
                    } else {
                        outcome.failed.push({ file, reason: result.reason });
                    }
                }

                // A cancellation requested during the last document still counts as cancelled.
                if (token.isCancellationRequested && !outcome.cancelled) {
                    outcome.cancelled = true;
                    outcome.remaining = total - processed;
                }
            }
        );
    } finally {
        // Restore the user's editor even when an unexpected error interrupts the batch.
        await restoreEditor(originalUri, originalViewColumn, originalSelection);
    }

    writeReport(output, outcome);

    let summary = vscode.l10n.t(
        'Formatting complete: {0} changed, {1} unchanged, {2} skipped, {3} failed',
        outcome.changed.length,
        outcome.unchanged.length,
        outcome.skipped.length,
        outcome.failed.length
    );
    if (outcome.cancelled) {
        summary = `${summary} ${vscode.l10n.t('Cancelled with {0} document(s) remaining.', outcome.remaining)}`;
    }
    const action = vscode.l10n.t('View Report');
    const message = outcome.failed.length > 0 || outcome.skipped.length > 0 || outcome.cancelled
        ? vscode.window.showWarningMessage(summary, action)
        : vscode.window.showInformationMessage(summary, action);

    // Do not await the notification: the command should finish when formatting is done,
    // regardless of when the user dismisses the summary.
    void message.then(choice => {
        if (choice === action) {
            output.show(true);
        }
    });
}

/** Creates the output channel and status bar entry, then registers the batch command. */
export function activate(context: vscode.ExtensionContext): void {
    const output = vscode.window.createOutputChannel(outputName);
    const statusBar = vscode.window.createStatusBarItem(
        vscode.StatusBarAlignment.Right,
        100
    );
    const idleText = `$(edit) ${vscode.l10n.t('Format All')}`;

    // The status bar button doubles as the primary one-click entry point.
    statusBar.name = 'One-Click Auto Formatter';
    statusBar.text = idleText;
    statusBar.tooltip = vscode.l10n.t(
        'Format and save all open documents using their default formatters'
    );
    statusBar.command = commandId;

    // Keep the status bar entry optional without disabling the command palette action.
    const syncStatusBarVisibility = (): void => {
        const visible = vscode.workspace
            .getConfiguration('oneClickAutoFormatter')
            .get<boolean>('showStatusBarItem', true);
        if (visible) {
            statusBar.show();
        } else {
            statusBar.hide();
        }
    };

    syncStatusBarVisibility();

    context.subscriptions.push(
        output,
        statusBar,
        vscode.workspace.onDidChangeConfiguration(event => {
            if (event.affectsConfiguration('oneClickAutoFormatter.showStatusBarItem')) {
                syncStatusBarVisibility();
            }
        })
    );

    // Guards against overlapping runs triggered by repeated clicks or multiple entry points.
    let running = false;

    context.subscriptions.push(
        vscode.commands.registerCommand(commandId, async () => {
            if (running) {
                return;
            }

            running = true;
            statusBar.text = `$(sync~spin) ${vscode.l10n.t('Formatting...')}`;

            try {
                await formatAllOpenDocuments(output);
            } finally {
                // Always return the button to its idle state, even if the batch throws.
                statusBar.text = idleText;
                running = false;
            }
        })
    );
}

/** All extension resources are disposed through context.subscriptions. */
export function deactivate(): void {
    return;
}
