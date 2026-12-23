#!/usr/bin/env node
/**
 * Launches the extension integration test in an isolated VS Code instance.
 * Set VSCODE_EXECUTABLE to override the detected VS Code executable.
 */
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..');
const testRunner = path.join(__dirname, 'runTest.js');

function findVsCodeExecutable() {
    const configured = process.env.VSCODE_EXECUTABLE;
    if (configured && fs.existsSync(configured)) {
        return configured;
    }

    const candidates = [];
    if (process.platform === 'win32') {
        if (process.env.LOCALAPPDATA) {
            candidates.push(path.join(process.env.LOCALAPPDATA, 'Programs', 'Microsoft VS Code', 'Code.exe'));
        }
        if (process.env.ProgramFiles) {
            candidates.push(path.join(process.env.ProgramFiles, 'Microsoft Visual Studio Code', 'Code.exe'));
        }
        if (process.env['ProgramFiles(x86)']) {
            candidates.push(path.join(process.env['ProgramFiles(x86)'], 'Microsoft Visual Studio Code', 'Code.exe'));
        }
    } else if (process.platform === 'darwin') {
        candidates.push('/Applications/Visual Studio Code.app/Contents/MacOS/Electron');
        candidates.push('/Applications/Visual Studio Code - Insiders.app/Contents/MacOS/Electron');
    } else {
        candidates.push('/usr/share/code/code');
        candidates.push('/usr/bin/code');
        candidates.push('/snap/bin/code');
        candidates.push('/opt/visual-studio-code/code');
    }

    for (const candidate of candidates) {
        if (candidate && fs.existsSync(candidate)) {
            return candidate;
        }
    }

    return process.platform === 'win32' ? null : 'code';
}

const vscodeExecutable = findVsCodeExecutable();
if (!vscodeExecutable) {
    console.error('VS Code executable was not found. Set VSCODE_EXECUTABLE to the Code executable path.');
    process.exit(1);
}

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'one-click-auto-formatter-test-'));
const userDataDir = path.join(tempRoot, 'user-data');
const extensionsDir = path.join(tempRoot, 'extensions');
const workspaceDir = path.join(tempRoot, 'workspace');
const resultFile = path.join(workspaceDir, 'test-result.json');
let exitCode = 0;

try {
    fs.mkdirSync(userDataDir, { recursive: true });
    fs.mkdirSync(extensionsDir, { recursive: true });
    fs.mkdirSync(workspaceDir, { recursive: true });

    const args = [
        `--extensionDevelopmentPath=${repoRoot}`,
        `--extensionTestsPath=${testRunner}`,
        `--user-data-dir=${userDataDir}`,
        `--extensions-dir=${extensionsDir}`,
        '--disable-workspace-trust',
        '--skip-welcome',
        '--skip-release-notes',
        '--disable-gpu',
        '--wait',
        workspaceDir
    ];

    const launch = spawnSync(vscodeExecutable, args, {
        stdio: 'inherit',
        timeout: 180000
    });

    if (launch.error) {
        console.error(`Failed to launch VS Code: ${launch.error.message}`);
        exitCode = 1;
    }
    if (launch.status !== 0) {
        console.error(`VS Code exited with code ${launch.status ?? 'null'}${launch.signal ? ` (signal ${launch.signal})` : ''}`);
        exitCode = 1;
    }

    if (fs.existsSync(resultFile)) {
        const result = JSON.parse(fs.readFileSync(resultFile, 'utf8'));
        if (result.ok !== true) {
            console.error(result.error || 'Integration test failed without an error message.');
            exitCode = 1;
        }
    } else {
        console.error('Integration test did not produce test-result.json.');
        exitCode = 1;
    }

    if (exitCode === 0) {
        console.log('Integration tests passed.');
    }
} finally {
    try {
        fs.rmSync(tempRoot, { recursive: true, force: true });
    } catch {
        // Best-effort cleanup; the OS will eventually remove the temporary directory.
    }
}

process.exitCode = exitCode;
