# Beginner guide: Windows PowerShell 5.1

This walkthrough uses the same commands as the project and starts with the no-cost, no-API-key templates. Run commands in a PowerShell window; do not paste your API key into a command.

## 1. Check Node.js

The tool requires Node.js 20 or newer. In PowerShell, check your version:

```powershell
node --version
```

If the command is missing or reports a version below 20, install a current Node.js LTS release, open a new PowerShell window, and check again.

## 2. Open the tool folder and install its dependencies

Change to the folder where you cloned or downloaded this repository. Quotes matter when a path contains spaces:

```powershell
Set-Location "D:\1. Working Projects\readme-md-ai"
npm ci
```

`npm ci` installs the tool's dependencies. You normally only need to do this after first getting the repository or after its dependencies change.

## 3. Choose the project to document

Set a variable to the folder of the project whose README you want to generate. Change this example path to your actual project:

```powershell
$tool = (Resolve-Path .\bin\cli.js).Path
$project = "C:\Users\manee\OneDrive\Desktop\test-project"
```

The tool folder and the project folder are separate: `$tool` points to this generator, while `$project` points to the project that will receive the README.

## 4. Generate a README without AI

Start with Minimal. It is local and does not need an account, API key, or internet connection:

```powershell
node $tool --dir $project --template Minimal
```

For a fuller README with project structure and detected technologies:

```powershell
node $tool --dir $project --template Professional
```

If a README already exists, the tool will ask before replacing it in an interactive terminal. To replace it without the prompt, add `--force`:

```powershell
node $tool --dir $project --template Professional --force
```

Open the generated `README.md` in your project and review it. Generated install and run commands are suggestions; correct them for your project before sharing.

To keep the existing README and create a separate draft instead:

```powershell
node $tool --dir $project --template Professional --output README.generated.md
```

## 5. Optional: use an AI provider

AI is optional. Start with one provider's own API key. OpenAI keys and OpenRouter keys are different and cannot be used interchangeably.

### OpenRouter

1. Create a key in your OpenRouter account at [openrouter.ai/keys](https://openrouter.ai/keys).
2. Leave `OPENROUTER_API_KEY` unset if you want the tool to ask for it securely.
3. Select OpenRouter as the provider:

```powershell
node $tool --dir $project --template "Modern AI-Style" --provider openrouter
```

When prompted, type or paste the key into the hidden prompt. PowerShell will not display the characters. The default model is selected by the tool; to request OpenRouter's free-model router instead, add:

```powershell
--model "openrouter/free"
```

For example:

```powershell
node $tool --dir $project --template "Modern AI-Style" --provider openrouter --model "openrouter/free"
```

Free model availability, usage limits, and provider terms can change. Check OpenRouter's current model and usage pages; a free-model route is not a guarantee of uninterrupted service.

### OpenAI

OpenAI API access is separate from ChatGPT subscriptions and may require API billing or available credits. Create an API key in the [OpenAI Platform](https://platform.openai.com/api-keys), check API billing, and run:

```powershell
node $tool --dir $project --template "Modern AI-Style" --provider openai
```

Enter the OpenAI key only at the hidden prompt. If the account has no API credits, a `429` billing/credits error must be resolved in the provider account; changing the README command will not add credits.

## Common errors

| Message | What to check |
| --- | --- |
| `Project directory does not exist` | Confirm `$project` is the folder you intend to document. |
| `Output already exists` | Review the current README; use `--force` only if you intend to replace it. |
| `Missing API key` | Use the correct provider option and enter that provider's key at the hidden prompt. |
| `401 Incorrect API key` | The key is invalid or belongs to a different provider. OpenRouter keys require `--provider openrouter`; OpenAI keys require `--provider openai`. Create a new key with the selected provider if needed. |
| `429 ... no credits remaining` | The selected provider account has no API credits or available quota. Check its billing/usage settings or use Minimal/Professional instead. |
| Model not found or unavailable | Check that the model ID is supported by the selected provider. Model IDs are provider-specific. |

## Keep keys safe

- Never put a real key directly in a PowerShell command, README, source file, screenshot, or support post. Commands containing secrets may be saved in shell history.
- The interactive prompt hides the key and the CLI does not save it.
- If you previously pasted a key into chat, a terminal screenshot, an issue, or another shared place, revoke it in the provider dashboard and create a replacement. Removing the text later does not make the old key safe.
- See [privacy and API-key handling](PRIVACY.md) for what the AI provider receives.
