# Usage and troubleshooting

If you're new to the CLI on Windows, start with the [PowerShell 5.1 beginner guide](BEGINNER-GUIDE.md).

## Project detection

The CLI looks for common manifests at the project root:

| Manifest | Detected ecosystem |
| --- | --- |
| `package.json` | JavaScript/TypeScript |
| `pyproject.toml`, `requirements.txt` | Python |
| `Cargo.toml` | Rust |
| `go.mod` | Go |
| `pom.xml` | Java |
| `build.gradle`, `build.gradle.kts` | Java/Kotlin |
| `composer.json` | PHP |
| `Gemfile` | Ruby |

For JavaScript projects it reads package name, description, version, author, license, dependencies, and scripts. It recognizes pnpm, yarn, and Bun lockfiles; otherwise it uses npm. For other ecosystems, detection is based on manifest names and common conventional commands. It does not parse every ecosystem's manifest yet.

## Command reference

```text
readme-md-ai [options]

-d, --dir <path>          Project directory (default: current directory)
-t, --template <type>     Minimal, Professional, or Modern AI-Style
-o, --output <path>       Output path inside the project directory (default: README.md)
-f, --force               Replace an existing output without asking
    --provider <provider> openai or openrouter (default: openrouter)
-m, --model <model>       Provider-specific model ID
-V, --version             Print the installed version
-h, --help                Print help
```

Template selection is interactive when a terminal is available and no template is supplied. In non-interactive use, `Professional` is selected by default. AI template selection always requires a key, provided through the matching environment variable or an interactive hidden prompt.

## Common errors

- **Project directory does not exist**: check `--dir` and run the command from the intended project.
- **Output already exists**: inspect it first, then use `--force` only if you intend to replace it.
- **Output path must be inside the project directory**: choose a relative path such as `docs/README.md`.
- **Missing API key**: set `OPENAI_API_KEY` or `OPENROUTER_API_KEY` according to `--provider`.
- **401 invalid API key**: ensure the key belongs to the provider selected with `--provider`; OpenAI and OpenRouter keys are not interchangeable.
- **429 no credits/quota**: check the selected provider account's API billing and usage. ChatGPT subscriptions do not by themselves provide OpenAI API credits.
- **Provider/API error**: verify the provider key, model ID, account access, and billing. The CLI reports provider errors; it does not silently switch models.
- **Generated content is inaccurate**: use a local template, edit the draft, or improve missing project metadata. AI output must be reviewed before publication.

## Safe release checklist

Before publishing a new package version:

1. Review the diff and update the version in `package.json` and `package-lock.json`.
2. Run `npm ci`, `npm test`, and `npm pack --dry-run`.
3. Inspect the packed file list and verify it contains no secrets, local files, or test fixtures.
4. Test the packed package in a clean temporary project.
5. Publish only after confirming the npm account, package name, and version.

Publishing is intentionally not automated by this repository's CI.
