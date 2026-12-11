function getInstallCommand(metadata) {
  if (metadata.projectFiles?.includes('requirements.txt')) return 'python -m pip install -r requirements.txt';
  if (metadata.projectFiles?.includes('pyproject.toml')) return 'python -m pip install .';
  if (metadata.projectFiles?.includes('Cargo.toml')) return 'cargo build';
  if (metadata.projectFiles?.includes('go.mod')) return 'go build ./...';
  if (metadata.projectFiles?.includes('pom.xml')) return 'mvn install';
  if (metadata.projectFiles?.includes('composer.json')) return 'composer install';
  if (metadata.projectFiles?.includes('Gemfile')) return 'bundle install';
  if (metadata.projectFiles?.includes('package.json')) {
    return `${metadata.packageManager || 'npm'} install`;
  }
  return '';
}

export function generateMinimalReadme(metadata) {
  const {
    name = 'Project',
    description = '',
    version = '',
    author = '',
    license = '',
    suggestedCommands = [],
  } = metadata;
  const runCommand = suggestedCommands[suggestedCommands.length - 1];

  return `# ${name}

${description || '> Add a short description of this project.'}

## Getting started

\`\`\`bash
${[getInstallCommand(metadata), runCommand].filter(Boolean).join('\n') || '# Add install and run instructions for this project'}
\`\`\`

${version ? `## Version\n\n${version}\n\n` : ''}${author ? `## Author\n\n${author}\n\n` : ''}${license ? `## License\n\n${license}\n` : ''}
`;
}
