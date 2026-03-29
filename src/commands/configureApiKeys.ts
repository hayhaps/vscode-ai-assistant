import * as vscode from 'vscode';

export class ConfigureApiKeysCommand {
    public commandId = 'ai-assistant.configureApiKeys';

    constructor(private config: any) {}

    async execute(): Promise<void> {
        const items: vscode.QuickPickItem[] = [
            { label: 'OpenAI API Key', description: 'Configure GPT-4/GPT-3.5 API key' },
            { label: 'Anthropic API Key', description: 'Configure Claude API key' },
            { label: 'Google API Key', description: 'Configure Gemini API key' },
            { label: 'Ollama Endpoint', description: 'Configure local Ollama endpoint' },
            { label: 'Custom Endpoint', description: 'Configure custom API (DeepSeek, OpenAI compatible)' },
            { label: 'View All Settings', description: 'Open settings.json' }
        ];

        const selected = await vscode.window.showQuickPick(items, {
            placeHolder: 'Select which API key to configure'
        });

        if (!selected) { return; }

        switch (selected.label) {
            case 'OpenAI API Key':
                await this.configureKey('ai-assistant.openaiApiKey', 'OpenAI API Key');
                break;
            case 'Anthropic API Key':
                await this.configureKey('ai-assistant.anthropicApiKey', 'Anthropic API Key');
                break;
            case 'Google API Key':
                await this.configureKey('ai-assistant.googleApiKey', 'Google API Key');
                break;
            case 'Ollama Endpoint':
                await this.configureEndpoint('ai-assistant.ollamaEndpoint', 'Ollama endpoint');
                break;
            case 'Custom Endpoint':
                await this.configureCustomEndpoint();
                break;
            case 'View All Settings':
                await vscode.commands.executeCommand('workbench.action.openSettings', 'ai-assistant');
                break;
        }
    }

    private async configureKey(settingKey: string, keyName: string): Promise<void> {
        const apiKey = await vscode.window.showInputBox({
            prompt: `Enter your ${keyName}:`,
            password: true,
            ignoreFocusOut: true
        });

        if (apiKey) {
            await this.config.update(settingKey, apiKey, true);
            vscode.window.showInformationMessage(`${keyName} saved successfully!`);
        }
    }

    private async configureEndpoint(settingKey: string, displayName: string): Promise<void> {
        const endpoint = await vscode.window.showInputBox({
            prompt: `Enter ${displayName}:`,
            value: settingKey.includes('ollama') ? 'http://localhost:11434' : '',
            ignoreFocusOut: true
        });

        if (endpoint) {
            await this.config.update(settingKey, endpoint, true);
            vscode.window.showInformationMessage(`${displayName} saved!`);
        }
    }

    private async configureCustomEndpoint(): Promise<void> {
        const endpoint = await vscode.window.showInputBox({
            prompt: 'Enter Custom API Endpoint (e.g., https://api.deepseek.com):',
            placeholder: 'https://api.deepseek.com',
            ignoreFocusOut: true
        });

        if (!endpoint) { return; }

        const apiKey = await vscode.window.showInputBox({
            prompt: 'Enter API Key for custom endpoint:',
            password: true,
            ignoreFocusOut: true
        });

        if (apiKey) {
            await this.config.update('ai-assistant.customEndpoint', endpoint, true);
            await this.config.update('ai-assistant.customEndpointApiKey', apiKey, true);
            vscode.window.showInformationMessage('Custom endpoint configured successfully!');
        }
    }
}
