import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { generateFileTree } from '../src/generator/fileTreeGenerator.js';
import { generateMinimalReadme } from '../src/generator/templates/minimal.js';
import { generateProfessionalReadme } from '../src/generator/templates/professional.js';

test('generates Python commands instead of assuming npm', () => {
  const metadata = {
    name: 'python-tool',
    projectFiles: ['pyproject.toml'],
    suggestedCommands: ['python -m pip install .'],
    languages: ['Python'],
  };
  const minimal = generateMinimalReadme(metadata);
  const professional = generateProfessionalReadme(metadata, os.tmpdir());

  assert.match(minimal, /python -m pip install \./);
  assert.match(professional, /python -m pip install \./);
  assert.doesNotMatch(professional, /npm install/);
});

test('limits the project tree and excludes generated and hidden directories', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'readme-md-ai-tree-'));
  fs.mkdirSync(path.join(dir, 'node_modules'));
  fs.mkdirSync(path.join(dir, '.git'));
  fs.writeFileSync(path.join(dir, 'README.md'), 'existing');
  fs.writeFileSync(path.join(dir, 'node_modules', 'package.js'), '');
  fs.writeFileSync(path.join(dir, '.git', 'config'), '');

  try {
    const tree = generateFileTree(dir);
    assert.match(tree, /README\.md/);
    assert.doesNotMatch(tree, /node_modules|\.git|config/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
