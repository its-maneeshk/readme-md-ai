#!/usr/bin/env node

import { program } from 'commander';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import run from '../src/run.js';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packageJson = JSON.parse(readFileSync(path.join(packageRoot, 'package.json'), 'utf8'));

program
  .name('readme-md-ai')
  .description('Generate a project README from local project metadata')
  .version(packageJson.version)
  .option('-d, --dir <path>', 'Project directory to analyze', '.')
  .option('-t, --template <type>', 'Minimal, Professional, or Modern AI-Style')
  .option('-o, --output <path>', 'Output file path inside the project directory', 'README.md')
  .option('-f, --force', 'Overwrite the output file without prompting')
  .option('--provider <provider>', 'AI provider: openai or openrouter', 'openrouter')
  .option('-m, --model <model>', 'AI model ID (provider-specific)')
  .showHelpAfterError()
  .parse();

const options = program.opts();

try {
  await run({
    dir: path.resolve(process.cwd(), options.dir),
    templateType: options.template,
    output: options.output,
    force: options.force,
    provider: options.provider.toLowerCase(),
    model: options.model,
  });
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}
