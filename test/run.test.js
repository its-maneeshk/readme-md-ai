import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import run from '../src/run.js';

function makeProject() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'readme-md-ai-run-'));
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'safe-project' }));
  return dir;
}

test('does not overwrite an existing README without --force in noninteractive mode', async () => {
  const dir = makeProject();
  const readme = path.join(dir, 'README.md');
  fs.writeFileSync(readme, 'keep this');

  try {
    await assert.rejects(run({ dir, isInteractive: false }), /Use --force to replace it/);
    assert.equal(fs.readFileSync(readme, 'utf8'), 'keep this');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('rejects output paths outside the project', async () => {
  const dir = makeProject();

  try {
    await assert.rejects(
      run({ dir, output: '..\\outside.md', force: true, isInteractive: false }),
      /inside the project directory/
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('writes a README when explicitly permitted to replace it', async () => {
  const dir = makeProject();
  const readme = path.join(dir, 'README.md');
  fs.writeFileSync(readme, 'old');

  try {
    await run({ dir, templateType: 'minimal', force: true, isInteractive: false });
    assert.match(fs.readFileSync(readme, 'utf8'), /^# safe-project/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('creates a requested output subdirectory', async () => {
  const dir = makeProject();

  try {
    await run({
      dir,
      templateType: 'minimal',
      output: 'docs/README.md',
      isInteractive: false,
    });
    assert.match(fs.readFileSync(path.join(dir, 'docs', 'README.md'), 'utf8'), /^# safe-project/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
