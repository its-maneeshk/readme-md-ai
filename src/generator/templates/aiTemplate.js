import { askOpenAI } from '../../services/openaiService.js';

export async function generateAIReadme(metadata, apiKey, model, provider) {
  return askOpenAI(metadata, apiKey, model, provider);
}
