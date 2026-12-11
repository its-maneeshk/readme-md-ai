# readme-md-ai

Generate a useful README from project metadata and repository structure. Works as a local CLI, with deterministic templates that do not require an AI account.

[![npm version](https://img.shields.io/npm/v/readme-md-ai)](https://www.npmjs.com/package/readme-md-ai)
[![npm downloads](https://img.shields.io/npm/dm/readme-md-ai)](https://www.npmjs.com/package/readme-md-ai)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## What it does

- Detects common project manifests for JavaScript/TypeScript, Python, Rust, Go, Java/Kotlin, PHP, and Ruby.
- Reads `package.json` metadata and npm, pnpm, yarn, or Bun lockfiles when present.
- Creates a minimal or professional README locally, or asks an AI provider to draft one.
- Avoids traversing common generated and dependency directories when creating a project tree.
- Protects existing output by default; `--force` is required to overwrite in non-interactive use.

Generated instructions are suggestions. Review them for accuracy before publishing.

## Requirements and installation

Requires Node.js 20 or later.

New to PowerShell? Follow the [beginner guide for Windows PowerShell 5.1](docs/BEGINNER-GUIDE.md).

Run without a global install:

```bash
npx readme-md-ai --dir .
```

Or install it in your project:

```bash
npm install --save-dev readme-md-ai
npx readme-md-ai --dir .
```

The CLI can generate a README for projects without `package.json`; it uses the project directory name when no package name is available.

## Usage

```bash
# Interactive template selection
readme-md-ai --dir .

# Deterministic local generation (no AI key required)
readme-md-ai --dir . --template Professional
readme-md-ai --dir . --template Minimal --output docs/PROJECT.md

# Replace an existing output file deliberately
readme-md-ai --dir . --template Professional --force

# Draft with an AI provider
readme-md-ai --dir . --template "Modern AI-Style" --provider openrouter
```

The `--template` value must be one argument; quote it in shells that split on spaces:

```bash
readme-md-ai --template "Modern AI-Style"
```

Use `readme-md-ai --help` for the complete option list. Output paths must remain inside the target project directory.

## AI provider setup

AI generation is optional. Configure a key in the environment; the program does not save it. If run in an interactive terminal, the CLI can prompt for a key without echoing it.

OpenAI:

```bash
# PowerShell
$env:OPENAI_API_KEY = "your-key"
readme-md-ai --template "Modern AI-Style" --provider openai

# macOS/Linux
export OPENAI_API_KEY="your-key"
readme-md-ai --template "Modern AI-Style" --provider openai
```

OpenRouter:

```bash
# PowerShell
$env:OPENROUTER_API_KEY = "your-key"
readme-md-ai --template "Modern AI-Style" --provider openrouter

# macOS/Linux
export OPENROUTER_API_KEY="your-key"
readme-md-ai --template "Modern AI-Style" --provider openrouter
```

You may set `--model <provider-model-id>` to choose a model. Defaults are `gpt-4o-mini` for OpenAI and `openai/gpt-4o-mini` for OpenRouter. Model availability and pricing are controlled by the provider. There is no automatic fallback to another model.

The AI request sends extracted package metadata and a limited list of root file names to the selected provider. It does not upload source-file contents. Review generated content for invented or incorrect claims.

See the [beginner guide](docs/BEGINNER-GUIDE.md), [usage and troubleshooting](docs/USAGE.md), and [privacy notes](docs/PRIVACY.md).

## Development

```bash
npm ci
npm test
npm pack --dry-run
```

See [contributing](CONTRIBUTING.md) to work on the project. CI runs tests on Node.js 20 and 22.

## Project status

This is an early-stage open-source CLI. It is not yet a full documentation platform or a replacement for human review. See the repository issues for current work and report bugs or feature requests there.

## Contributors

Thanks to [Manish Patel](https://github.com/its-maneeshk), [Vikash Thakur](https://github.com/thakurmrvikas9), and [Sai Sruthisri](https://github.com/SaiSruthisri) for contributing.

## License

MIT. See [LICENSE](LICENSE).
