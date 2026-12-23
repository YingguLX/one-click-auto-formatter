#!/usr/bin/env node
/**
 * Validates localization consistency for the extension:
 * - every %key% reference in package.json exists in package.nls.json and all locales;
 * - every vscode.l10n.t() key has a default English entry;
 * - every locale bundle has the same keys and placeholder set as the default bundle.
 */
const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..');
const errors = [];

function report(message) {
    errors.push(message);
}

function readJson(relativePath) {
    const fullPath = path.join(repoRoot, relativePath);
    try {
        return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    } catch (error) {
        report(`Cannot read or parse ${relativePath}: ${error.message}`);
        return null;
    }
}

function collectManifestKeys(value, target) {
    if (typeof value === 'string') {
        const match = value.match(/^%(.+)%$/);
        if (match) {
            target.add(match[1]);
        }
        return;
    }
    if (Array.isArray(value)) {
        for (const item of value) {
            collectManifestKeys(item, target);
        }
        return;
    }
    if (value && typeof value === 'object') {
        for (const item of Object.values(value)) {
            collectManifestKeys(item, target);
        }
    }
}

function sameKeys(left, right) {
    return left.length === right.length && left.every((key, index) => key === right[index]);
}

function placeholders(message) {
    return [...String(message).matchAll(/\{\d+\}/g)]
        .map(match => match[0])
        .sort()
        .join(',');
}

const packageJson = readJson('package.json');
if (packageJson) {
    const manifestKeys = new Set();
    collectManifestKeys(packageJson, manifestKeys);
    const expectedManifestKeys = [...manifestKeys].sort();
    const manifestLocales = ['', '.zh-cn', '.zh-tw', '.ja', '.ko'];
    const manifestLocalesSeen = [];

    for (const suffix of manifestLocales) {
        const file = `package.nls${suffix}.json`;
        const data = readJson(file);
        if (!data) {
            continue;
        }
        manifestLocalesSeen.push(`package.nls${suffix}.json`);
        const keys = Object.keys(data).sort();
        if (!sameKeys(keys, expectedManifestKeys)) {
            const missing = expectedManifestKeys.filter(key => !keys.includes(key));
            const extra = keys.filter(key => !expectedManifestKeys.includes(key));
            report(`${file} key mismatch (missing: ${missing.join(', ') || 'none'}; extra: ${extra.join(', ') || 'none'})`);
        }
    }
    if (manifestLocalesSeen.length !== manifestLocales.length) {
        report(`Expected ${manifestLocales.length} manifest locale files, found ${manifestLocalesSeen.length}`);
    }
}

const sourcePath = path.join(repoRoot, 'src', 'extension.ts');
let source = '';
try {
    source = fs.readFileSync(sourcePath, 'utf8');
} catch (error) {
    report(`Cannot read src/extension.ts: ${error.message}`);
}

const runtimeKeys = new Set();
const runtimeKeyPattern = /l10n\.t\(\s*'((?:[^'\\]|\\.)*)'/g;
let match;
while ((match = runtimeKeyPattern.exec(source))) {
    runtimeKeys.add(match[1]);
}
const expectedRuntimeKeys = [...runtimeKeys].sort();

const defaultBundle = readJson('l10n/bundle.l10n.json');
if (defaultBundle) {
    const defaultKeys = Object.keys(defaultBundle).sort();
    const missing = expectedRuntimeKeys.filter(key => !defaultKeys.includes(key));
    const unused = defaultKeys.filter(key => !expectedRuntimeKeys.includes(key));
    if (missing.length) {
        report(`l10n/bundle.l10n.json missing keys: ${missing.join(', ')}`);
    }
    if (unused.length) {
        report(`l10n/bundle.l10n.json has unused keys: ${unused.join(', ')}`);
    }

    for (const locale of ['zh-cn', 'zh-tw', 'ja', 'ko']) {
        const file = `l10n/bundle.l10n.${locale}.json`;
        const data = readJson(file);
        if (!data) {
            continue;
        }
        const keys = Object.keys(data).sort();
        if (!sameKeys(keys, defaultKeys)) {
            const missingKeys = defaultKeys.filter(key => !keys.includes(key));
            const extraKeys = keys.filter(key => !defaultKeys.includes(key));
            report(`${file} key mismatch (missing: ${missingKeys.join(', ') || 'none'}; extra: ${extraKeys.join(', ') || 'none'})`);
            continue;
        }
        for (const key of defaultKeys) {
            if (placeholders(key) !== placeholders(data[key])) {
                report(`${file} placeholder mismatch for: ${key}`);
            }
        }
    }
}

if (errors.length > 0) {
    console.error('Localization validation failed:');
    for (const error of errors) {
        console.error(`- ${error}`);
    }
    process.exitCode = 1;
} else {
    console.log(`Localization validation passed: ${runtimeKeys.size} runtime keys, 5 locales.`);
}
