# Privacy and API-key handling

## Local templates

The Minimal and Professional templates run locally. The CLI reads project manifest names and, for `package.json`, selected metadata and scripts. It does not send project data over the network for these templates.

## AI template

When using Modern AI-Style, the CLI sends the selected provider:

- Project name, description, version, author, license, dependency names, and scripts from `package.json`, where available.
- Detected manifest names and a limited list of visible root file names.

The CLI does not send source-file contents. Do not treat file names or metadata as confidential if your provider account or policy does not permit sharing them.

## API keys

- Prefer `OPENAI_API_KEY` or `OPENROUTER_API_KEY` in your environment.
- In an interactive terminal, a key may be entered via a masked prompt.
- Keys are not written to project files or stored by the CLI.
- Do not pass keys as command-line options: command arguments can be retained in shell history or exposed through process listings.
- Environment variables can be visible to other processes running as the same user. Follow your operating system and provider's secret-management guidance.
- If a key has been pasted into a chat, terminal recording, issue, or other shared location, revoke it in the provider dashboard and create a replacement.

The selected provider processes the request under its own terms, retention, and privacy settings. Check those terms before sending project metadata.
