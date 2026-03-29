# AI Assistant - VS Code Plugin

Multi-model AI coding assistant for VS Code, supporting OpenAI (GPT-4), Anthropic (Claude), Google (Gemini), and Ollama.

## Features

- **Code Completion**: AI-powered code completion
- **Code Review**: Comprehensive code review with security, performance, and best practices checks
- **Refactor**: Intelligent code refactoring suggestions
- **Documentation**: Auto-generate JSDoc/TSDoc comments
- **Explain Code**: Detailed code explanations
- **Chat**: Natural language programming
- **Multi-model Support**: Switch between GPT-4, Claude, Gemini, and Ollama

## Installation

1. Clone this repository
2. Run `npm install`
3. Run `npm run compile`
4. Press F5 to debug

## Configuration

### Configure API Keys

Use command `AI: Configure API Keys` or manually add to settings.json:

```json
{
  "ai-assistant.openaiApiKey": "your-openai-key",
  "ai-assistant.anthropicApiKey": "your-anthropic-key",
  "ai-assistant.googleApiKey": "your-google-key",
  "ai-assistant.ollamaEndpoint": "http://localhost:11434",
  "ai-assistant.defaultModel": "gpt-4",
  "ai-assistant.language": "en"
}
```

## Usage

### Via Right-click Menu
Select code and right-click to access AI commands:
- AI: Code Completion
- AI: Code Review
- AI: Refactor Code
- AI: Generate Documentation
- AI: Explain Code

### Via Command Palette
- `Ctrl+Shift+P` / `Cmd+Shift+P`
- Search for `AI:`

### Via Sidebar
Click the AI Assistant icon in the activity bar to open the chat panel.

## Supported Models

| Model | Best For |
|-------|----------|
| GPT-4 | Complex reasoning, multi-language |
| Claude | Long text analysis, code understanding |
| Gemini | Fast response, multi-modal |
| Ollama | Local deployment, privacy |

## License

MIT