import { generateMinimalReadme } from './templates/minimal.js';
import { generateProfessionalReadme } from './templates/professional.js';
import { generateAIReadme } from './templates/aiTemplate.js';

/**
 * Generates README content based on metadata and chosen template.
 */
export async function generateReadmeContent(metadata, template, dir, model, apiKey, provider) {
  if (typeof template !== 'string') throw new Error('Template must be a string.');
  const normalizedTemplate = template.trim().toLowerCase();

  switch (normalizedTemplate) {
    case 'minimal':
      return Promise.resolve(generateMinimalReadme(metadata));

    case 'professional':
      return Promise.resolve(generateProfessionalReadme(metadata, dir));

    case 'modern ai-style':
    case 'ai':
      return await generateAIReadme(metadata, apiKey, model, provider);

    default:
      throw new Error(`❌ Unknown template type: "${template}"`);
  }
}
