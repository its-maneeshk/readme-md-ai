import fs from 'node:fs';
import path from 'node:path';

const manifestLanguages = new Map([
  ['package.json', 'JavaScript/TypeScript'],
  ['pyproject.toml', 'Python'],
  ['requirements.txt', 'Python'],
  ['Cargo.toml', 'Rust'],
  ['go.mod', 'Go'],
  ['pom.xml', 'Java'],
  ['build.gradle', 'Java/Kotlin'],
  ['build.gradle.kts', 'Kotlin'],
  ['composer.json', 'PHP'],
  ['Gemfile', 'Ruby'],
]);

const ignoredEntries = new Set([
  '.git',
  'node_modules',
  'vendor',
  'build',
  'dist',
  'coverage',
  'target',
  '.next',
  '.venv',
  'venv',
]);

function readJsonManifest(filePath) {
  if (!fs.existsSync(filePath)) return {};

  try {
    const manifest = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
      throw new Error('expected a JSON object');
    }
    return manifest;
  } catch (error) {
    throw new Error(`Could not parse ${path.basename(filePath)}: ${error.message}`);
  }
}

function getSuggestedCommands(dir, projectFiles, scripts, packageManager) {
  if (scripts.start) return [`${packageManager} start`];
  if (scripts.dev) return [`${packageManager} run dev`];
  if (projectFiles.includes('requirements.txt')) {
    return ['python -m pip install -r requirements.txt', 'python main.py'];
  }
  if (projectFiles.includes('pyproject.toml')) return ['python -m pip install .'];
  if (projectFiles.includes('Cargo.toml')) return ['cargo run'];
  if (projectFiles.includes('go.mod')) return ['go run .'];
  if (projectFiles.includes('pom.xml')) return ['mvn package'];
  if (projectFiles.includes('build.gradle') || projectFiles.includes('build.gradle.kts')) return [];
  if (projectFiles.includes('composer.json')) return ['composer install'];
  if (projectFiles.includes('Gemfile')) return ['bundle install'];
  if (fs.existsSync(path.join(dir, 'main.py'))) return ['python main.py'];
  if (fs.existsSync(path.join(dir, 'index.js'))) return ['node index.js'];
  return [];
}

/**
 * Collects project metadata from common manifests without reading source files.
 */
export function analyzeProject(dir) {
  const resolvedDir = path.resolve(dir);
  if (!fs.existsSync(resolvedDir) || !fs.statSync(resolvedDir).isDirectory()) {
    throw new Error(`Project directory does not exist: ${resolvedDir}`);
  }

  const entries = fs.readdirSync(resolvedDir);
  const projectFiles = entries.filter((entry) => manifestLanguages.has(entry));
  const packageJsonPath = path.join(resolvedDir, 'package.json');
  const packageJson = readJsonManifest(packageJsonPath);
  const packageManager = entries.includes('pnpm-lock.yaml')
    ? 'pnpm'
    : entries.includes('yarn.lock')
      ? 'yarn'
      : entries.includes('bun.lockb') || entries.includes('bun.lock')
        ? 'bun'
        : 'npm';
  const languages = [...new Set(projectFiles.map((file) => manifestLanguages.get(file)))];

  return {
    name: packageJson.name || path.basename(resolvedDir),
    version: packageJson.version || '',
    description: packageJson.description || '',
    author: typeof packageJson.author === 'string'
      ? packageJson.author
      : packageJson.author?.name || '',
    license: packageJson.license || '',
    scripts: packageJson.scripts || {},
    dependencies: packageJson.dependencies || {},
    devDependencies: packageJson.devDependencies || {},
    keywords: Array.isArray(packageJson.keywords) ? packageJson.keywords : [],
    repository: packageJson.repository || '',
    packageManager,
    languages,
    projectFiles,
    rootFiles: entries
      .filter((entry) => !entry.startsWith('.') && !ignoredEntries.has(entry))
      .slice(0, 100),
    suggestedCommands: getSuggestedCommands(
      resolvedDir,
      projectFiles,
      packageJson.scripts || {},
      packageManager
    ),
  };
}
