import fs from 'node:fs';
import path from 'node:path';
import chalk from 'chalk';
import inquirer from 'inquirer';
import { analyzeProject } from './analyzer/projectAnalyzer.js';
import { generateReadmeContent } from './generator/readmeGenerator.js';
import { getProviderConfig } from './services/openaiService.js';

const templates = ['Minimal', 'Professional', 'Modern AI-Style'];

function resolveOutputPath(dir, output) {
  const projectPath = path.resolve(dir);
  const outputPath = path.resolve(projectPath, output);
  const relativePath = path.relative(projectPath, outputPath);
  if (
    relativePath === '..' ||
    relativePath.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativePath)
  ) {
    throw new Error('Output path must be inside the project directory.');
  }
  if (!relativePath) throw new Error('Output path must name a file inside the project directory.');

  const parts = relativePath.split(path.sep);
  let currentPath = projectPath;
  for (const part of parts.slice(0, -1)) {
    currentPath = path.join(currentPath, part);
    const stat = fs.lstatSync(currentPath, { throwIfNoEntry: false });
    if (stat?.isSymbolicLink()) {
      throw new Error('Output path cannot traverse a symbolic link.');
    }
  }
  const outputStat = fs.lstatSync(outputPath, { throwIfNoEntry: false });
  if (outputStat?.isSymbolicLink()) {
    throw new Error('Output file cannot be a symbolic link.');
  }
  return outputPath;
}

export default async function run({
  dir = process.cwd(),
  templateType,
  model,
  provider = 'openrouter',
  output = 'README.md',
  force = false,
  isInteractive = Boolean(process.stdin.isTTY),
}) {
  const targetDir = path.resolve(dir);
  if (!fs.existsSync(targetDir) || !fs.statSync(targetDir).isDirectory()) {
    throw new Error(`Project directory does not exist: ${targetDir}`);
  }

  const metadata = analyzeProject(targetDir);
  let template = templateType;

  if (template) {
    const selected = templates.find((item) => item.toLowerCase() === template.trim().toLowerCase());
    if (!selected) {
      throw new Error(`Unknown template "${template}". Choose ${templates.join(', ')}.`);
    }
    template = selected;
  } else if (isInteractive) {
    ({ selectedTemplate: template } = await inquirer.prompt([
      {
        type: 'list',
        name: 'selectedTemplate',
        message: 'Choose a README template:',
        choices: templates,
      },
    ]));
  } else {
    template = 'Professional';
  }

  let apiKey;
  if (template === 'Modern AI-Style') {
    const providerConfig = getProviderConfig(provider);
    apiKey = process.env[providerConfig.keyVariable];
    if (!apiKey && isInteractive) {
      ({ apiKey } = await inquirer.prompt([
        {
          type: 'password',
          name: 'apiKey',
          message: `Enter your ${provider} API key (used for this run only):`,
          mask: '*',
        },
      ]));
    }
    if (!apiKey) {
      throw new Error(
        `Missing API key. Set ${providerConfig.keyVariable} or run in an interactive terminal to enter it.`
      );
    }
  }

  const outputPath = resolveOutputPath(targetDir, output);
  if (fs.existsSync(outputPath) && !force) {
    if (!isInteractive) {
      throw new Error(`Output already exists: ${outputPath}. Use --force to replace it.`);
    }
    const { overwrite } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'overwrite',
        message: `${path.relative(targetDir, outputPath)} already exists. Overwrite?`,
        default: false,
      },
    ]);
    if (!overwrite) {
      console.log(chalk.yellow('Aborted. Existing file was not modified.'));
      return;
    }
  }

  const content = await generateReadmeContent(metadata, template, targetDir, model, apiKey, provider);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, content, 'utf8');
  console.log(chalk.green(`README generated: ${outputPath}`));
  console.log(chalk.gray(`Template: ${template}`));
  return outputPath;
}
