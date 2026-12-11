import fs from 'node:fs';
import path from 'node:path';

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
const maxEntries = 80;
const maxDepth = 3;

function listEntries(dir) {
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((entry) => !entry.name.startsWith('.') && !ignoredEntries.has(entry.name))
    .sort((left, right) => left.name.localeCompare(right.name))
    .slice(0, maxEntries);
}

function buildTree(dir, prefix, depth) {
  if (depth > maxDepth) return [];

  const entries = listEntries(dir);
  const lines = [];
  entries.forEach((entry, index) => {
    const isLast = index === entries.length - 1;
    const pointer = isLast ? '└── ' : '├── ';
    const isDirectory = entry.isDirectory();
    lines.push(`${prefix}${pointer}${entry.name}${isDirectory ? '/' : ''}`);

    if (isDirectory && depth < maxDepth) {
      const childPrefix = prefix + (isLast ? '    ' : '│   ');
      lines.push(...buildTree(path.join(dir, entry.name), childPrefix, depth + 1));
    }
  });

  return lines;
}

export function generateFileTree(dir) {
  if (!fs.existsSync(dir)) return '';
  return buildTree(dir, '', 0).join('\n');
}
