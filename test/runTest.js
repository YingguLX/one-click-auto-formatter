/**
 * Integration test executed inside an isolated VS Code Extension Development Host.
 * The result is written to test-result.json so the outer launcher can verify pass/fail
 * independently of stdout redirection.
 */
const vscode = require('vscode');
const assert = require('assert');
const fs = require('fs');
const path = require('path');

/** Reads a fixture file and normalizes line endings for assertions. */
function read(root, name) {
    return fs.readFileSync(path.join(root, name), 'utf8').replace(/\r\n/g, '\n');
}

/** Returns true when at least one text tab is open for the given URI. */
function hasTextTab(uri) {
    const key = uri.toString();
    return vscode.window.tabGroups.all.some(group =>
        group.tabs.some(tab =>
            tab.input instanceof vscode.TabInputText &&
            tab.input.uri.toString() === key
        )
    );
}

/** Counts text tabs for a URI so duplicate-tab regressions can be detected. */
function countTextTabs(uri) {
    const key = uri.toString();
    let count = 0;
    for (const group of vscode.window.tabGroups.all) {
        for (const tab of group.tabs) {
            if (tab.input instanceof vscode.TabInputText &&
                tab.input.uri.toString() === key) {
                count++;
            }
        }
    }
    return count;
}

/** Entry point invoked by VS Code's extension test host. */
exports.run = async function run() {
    assert.ok(vscode.workspace.workspaceFolders?.length, 'workspace folder is required');
    const root = vscode.workspace.workspaceFolders[0].uri.fsPath;
    const resultFile = path.join(root, 'test-result.json');

    try {
        await runChecks(root);
        fs.writeFileSync(resultFile, JSON.stringify({ ok: true }, null, 2));
    } catch (error) {
        fs.writeFileSync(resultFile, JSON.stringify({
            ok: false,
            error: error instanceof Error ? error.stack : String(error)
        }, null, 2));
        throw error;
    }
};

/**
 * Verifies startup activation, pre-saving, formatting, automatic saving, tab retention,
 * untitled skipping, and restoration of the original editor.
 */
async function runChecks(root) {
    // Resolve the extension ID from package.json so a publisher change does not break tests.
    const packageJson = JSON.parse(
        fs.readFileSync(path.resolve(__dirname, '..', 'package.json'), 'utf8')
    );
    const extensionId = `${packageJson.publisher}.${packageJson.name}`;
    const extension = vscode.extensions.getExtension(extensionId);
    assert.ok(extension, `extension ${extensionId} should be discoverable`);

    // Wait for onStartupFinished activation, which is what creates the status bar button.
    let activated = extension.isActive;
    for (let attempt = 0; attempt < 50 && !activated; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 100));
        activated = extension.isActive;
    }
    assert.strictEqual(activated, true, 'extension should activate on startup for the status bar item');

    // Create fixtures covering dirty, unformatted, already formatted, unsupported, and untitled cases.
    fs.writeFileSync(path.join(root, 'dirty.ts'), 'const x=1;\n');
    fs.writeFileSync(path.join(root, 'clean.ts'), 'const y=2;\n');
    fs.writeFileSync(path.join(root, 'formatted.ts'), 'const ok = 1;\n');
    fs.writeFileSync(path.join(root, 'plain.txt'), 'hello  world\n');

    const dirtyDoc = await vscode.workspace.openTextDocument(vscode.Uri.file(path.join(root, 'dirty.ts')));
    const cleanDoc = await vscode.workspace.openTextDocument(vscode.Uri.file(path.join(root, 'clean.ts')));
    const formattedDoc = await vscode.workspace.openTextDocument(vscode.Uri.file(path.join(root, 'formatted.ts')));
    const plainDoc = await vscode.workspace.openTextDocument(vscode.Uri.file(path.join(root, 'plain.txt')));
    const untitledDoc = await vscode.workspace.openTextDocument({
        language: 'typescript',
        content: 'const u=1;\n'
    });

    await vscode.window.showTextDocument(cleanDoc, { preview: false });
    const dirtyEditor = await vscode.window.showTextDocument(dirtyDoc, { preview: false });
    const dirtyChange = await dirtyEditor.edit(builder => {
        builder.insert(new vscode.Position(0, 0), '// keep\n');
    });
    assert.strictEqual(dirtyChange, true, 'dirty edit should apply');
    assert.strictEqual(dirtyDoc.isDirty, true, 'dirty document should be dirty');

    await vscode.window.showTextDocument(formattedDoc, { preview: false });
    await vscode.window.showTextDocument(untitledDoc, { preview: false });
    await vscode.window.showTextDocument(plainDoc, { preview: false });

    // Leave cleanDoc as the original active editor so restoration can be asserted later.
    const originalEditor = await vscode.window.showTextDocument(cleanDoc, { preview: false });
    const originalColumn = originalEditor.viewColumn;

    // Invoke the same command used by the status bar item and Command Palette.
    await vscode.commands.executeCommand('oneClickAutoFormatter.formatSaveAll');

    // Verify disk contents: the comment was pre-saved, formatting ran, and saves completed.
    const dirtyText = read(root, 'dirty.ts');
    assert.ok(dirtyText.includes('// keep'), 'dirty document should have been pre-saved');
    assert.ok(dirtyText.includes('const x = 1;'), 'dirty document should be formatted and saved');
    assert.ok(!dirtyText.includes('const x=1;'), 'dirty document should not retain unformatted code');
    assert.strictEqual(dirtyDoc.isDirty, false, 'dirty document should be clean');

    const cleanText = read(root, 'clean.ts');
    assert.ok(cleanText.includes('const y = 2;'), 'clean document should be formatted and saved');
    assert.ok(!cleanText.includes('const y=2;'), 'clean document should not retain unformatted code');
    assert.strictEqual(cleanDoc.isDirty, false, 'clean document should be clean');

    // Already formatted, plain-text, and untitled documents must stay untouched.
    assert.strictEqual(read(root, 'formatted.ts'), 'const ok = 1;\n', 'formatted document should stay unchanged');
    assert.strictEqual(read(root, 'plain.txt'), 'hello  world\n', 'plain text document should stay unchanged');

    // Every tab must remain open after the batch completes.
    assert.ok(hasTextTab(dirtyDoc.uri), 'dirty tab should remain open');
    assert.ok(hasTextTab(cleanDoc.uri), 'clean tab should remain open');
    assert.ok(hasTextTab(formattedDoc.uri), 'formatted tab should remain open');
    assert.ok(hasTextTab(plainDoc.uri), 'plain tab should remain open');
    assert.ok(hasTextTab(untitledDoc.uri), 'untitled tab should remain open');
    assert.strictEqual(untitledDoc.getText(), 'const u=1;\n', 'untitled document should stay untouched');

    // The original active editor and view column must be restored without duplicate tabs.
    const active = vscode.window.activeTextEditor;
    assert.ok(active, 'an active editor should exist');
    assert.strictEqual(active.document.uri.toString(), cleanDoc.uri.toString(), 'original active editor should be restored');
    assert.strictEqual(active.viewColumn, originalColumn, 'original view column should be restored');
    assert.strictEqual(countTextTabs(cleanDoc.uri), 1, 'no duplicate tab should be created');
}
