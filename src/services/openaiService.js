import OpenAI from 'openai';

const providerConfig = {
  openai: {
    baseURL: undefined,
    defaultModel: 'gpt-4o-mini',
    keyVariable: 'OPENAI_API_KEY',
  },
  openrouter: {
    baseURL: 'https://openrouter.ai/api/v1',
    defaultModel: 'openai/gpt-4o-mini',
    keyVariable: 'OPENROUTER_API_KEY',
  },
};

export async function askOpenAI(metadata, apiKey, model, provider = 'openrouter') {
  const config = providerConfig[provider];
  if (!config) throw new Error(`Unsupported AI provider "${provider}". Use openai or openrouter.`);
  if (!apiKey) throw new Error(`Missing API key. Set ${config.keyVariable} or enter it when prompted.`);

  const client = new OpenAI({
    apiKey,
    baseURL: config.baseURL,
  });
  const response = await client.chat.completions.create({
    model: model || config.defaultModel,
    messages: [
      {
        role: 'system',
        content: [
          'Write accurate, useful Markdown documentation for software projects.',
          'Use only facts present in the supplied project metadata and file names.',
          'Do not invent features, APIs, installation steps, or capabilities.',
          'When important information is missing, add a clearly marked TODO instead.',
          'Return only the README content, without surrounding Markdown fences.',
        ].join(' '),
      },
      {
        role: 'user',
        content: `Create a README for this project using only the supplied metadata:\n\n${JSON.stringify(metadata, null, 2)}`,
      },
    ],
  });

  const content = response.choices[0]?.message?.content?.trim();
  if (!content) throw new Error('The AI provider returned an empty README response.');
  return content;
}

export function getProviderConfig(provider) {
  const config = providerConfig[provider];
  if (!config) throw new Error(`Unsupported AI provider "${provider}". Use openai or openrouter.`);
  return config;
}
