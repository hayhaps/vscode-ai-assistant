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
                await this.configureEndpoint();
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

    private async configureEndpoint(): Promise<void> {
        const endpoint = await vscode.window.showInputBox({
            prompt: 'Enter Ollama endpoint:',
            value: 'http://localhost:11434',
            ignoreFocusOut: true
        });

        if (endpoint) {
            await this.config.update('ai-assistant.ollamaEndpoint', endpoint, true);
            vscode.window.showInformationMessage('Ollama endpoint saved!');
        }
    }
}