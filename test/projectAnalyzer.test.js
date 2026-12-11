import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { analyzeProject } from '../src/analyzer/projectAnalyzer.js';

function makeProject(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'readme-md-ai-'));
  for (const [name, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, name), content);
  }
  return dir;
}

test('analyzes a Python repository without package.json', () => {
  const dir = makeProject({
    'pyproject.toml': '[project]\nname = "sample-python"',
    'requirements.txt': 'requests',
    'main.py': 'print("hello")',
  });

  try {
    const metadata = analyzeProject(dir);
    assert.equal(metadata.name, path.basename(dir));
    assert.deepEqual(metadata.languages, ['Python']);
    assert.deepEqual(metadata.suggestedCommands, [
      'python -m pip install -r requirements.txt',
      'python main.py',
    ]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('uses package metadata and the detected package manager', () => {
  const dir = makeProject({
    'package.json': JSON.stringify({
      name: 'sample-app',
      description: 'A sample application',
      scripts: { start: 'node index.js' },
    }),
    'pnpm-lock.yaml': 'lockfileVersion: 9',
  });

  try {
    const metadata = analyzeProject(dir);
    assert.equal(metadata.name, 'sample-app');
    assert.equal(metadata.packageManager, 'pnpm');
    assert.deepEqual(metadata.suggestedCommands, ['pnpm start']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('reports malformed package.json instead of silently ignoring it', () => {
  const dir = makeProject({ 'package.json': '{invalid json' });

  try {
    assert.throws(() => analyzeProject(dir), /Could not parse package\.json/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
