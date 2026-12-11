import { generateFileTree } from '../fileTreeGenerator.js';
import { generateTechBadges } from '../techBadgeGenerator.js';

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

export function generateProfessionalReadme(metadata, dir) {
  const {
    name = 'Project',
    description = '',
    version = '',
    author = '',
    license = '',
    languages = [],
    suggestedCommands = [],
  } = metadata;
  const badges = generateTechBadges(metadata.dependencies);
  const fileTree = generateFileTree(dir);

  return `# ${name}

${badges.join(' ')}

${description || '> Add a short description of this project.'}

${languages.length ? `## Built with\n\n${languages.map((language) => `- ${language}`).join('\n')}\n\n` : ''}## Installation

\`\`\`bash
${getInstallCommand(metadata) || '# Add installation instructions for this project'}
\`\`\`

${suggestedCommands.length ? `## Usage\n\n\`\`\`bash\n${suggestedCommands.join('\n')}\n\`\`\`\n\n` : ''}${fileTree ? `## Project structure\n\n\`\`\`text\n${fileTree}\n\`\`\`\n\n` : ''}${version ? `## Version\n\n${version}\n\n` : ''}${author ? `## Author\n\n${author}\n\n` : ''}${license ? `## License\n\n${license}\n` : '> Add a license before distributing this project.\n'}
`;
}
