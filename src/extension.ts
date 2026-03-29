import * as vscode from 'vscode';
import { LLMClient } from './services/llmClient';
import { ModelRouter } from './services/modelRouter';
import { PromptManager } from './services/promptManager';
import { CodeCompletionCommand } from './commands/codeCompletion';
import { CodeReviewCommand } from './commands/codeReview';
import { RefactorCommand } from './commands/refactor';
import { GenerateDocsCommand } from './commands/generateDocs';
import { ExplainCodeCommand } from './commands/explainCode';
import { ChatCommand } from './commands/chat';
import { ConfigureApiKeysCommand } from './commands/configureApiKeys';

let llmClient: LLMClient;
let modelRouter: ModelRouter;
let promptManager: PromptManager;

export function activate(context: vscode.ExtensionContext) {
    // Initialize services
    const config = vscode.workspace.getConfiguration('ai-assistant');
    promptManager = new PromptManager();
    llmClient = new LLMClient(config);
    modelRouter = new ModelRouter(llmClient);

    // Register commands
    const commands = [
        new CodeCompletionCommand(llmClient, modelRouter, promptManager),
        new CodeReviewCommand(llmClient, modelRouter, promptManager),
        new RefactorCommand(llmClient, modelRouter, promptManager),
        new GenerateDocsCommand(llmClient, modelRouter, promptManager),
        new ExplainCodeCommand(llmClient, modelRouter, promptManager),
        new ChatCommand(llmClient, modelRouter, promptManager),
        new ConfigureApiKeysCommand(config)
    ];

    commands.forEach(cmd => {
        const disposable = vscode.commands.registerCommand(cmd.commandId, cmd.execute.bind(cmd));
        context.subscriptions.push(disposable);
    });

    // Register sidebar view
    const sidebarProvider = new AiAssistantSidebarProvider(context.extensionUri, llmClient, modelRouter, promptManager);
    context.subscriptions.push(vscode.window.registerWebviewViewProvider('ai-assistant-view', sidebarProvider));

    vscode.window.showInformationMessage('AI Assistant activated!');
}

export function deactivate() {}

class AiAssistantSidebarProvider implements vscode.WebviewViewProvider {
    private webview?: vscode.Webview;

    constructor(
        private extensionUri: vscode.Uri,
        private llmClient: LLMClient,
        private modelRouter: ModelRouter,
        private promptManager: PromptManager
    ) {}

    resolveWebviewView(webview: vscode.Webview): void {
        this.webview = webview;
        webview.options = { enableScripts: true };
        webview.html = this.getHtmlForWebview();

        webview.onDidReceiveMessage(async (message) => {
            switch (message.command) {
                case 'chat':
                    const result = await this.handleChat(message.text);
                    webview.postMessage({ type: 'response', text: result });
                    break;
                case 'configure':
                    vscode.commands.executeCommand('ai-assistant.configureApiKeys');
                    break;
            }
        });
    }

    private async handleChat(text: string): Promise<string> {
        const activeEditor = vscode.window.activeTextEditor;
        if (!activeEditor) {
            return 'No active editor found.';
        }

        const code = activeEditor.document.getText(activeEditor.selection);
        const language = activeEditor.document.languageId;

        const prompt = this.promptManager.getPrompt('naturalLanguage', 'zh', {
            user_requirement: text,
            language: language,
            framework: '',
            project_structure: '',
            code: code
        });

        const model = this.modelRouter.selectModel('natural_language', code.length, language);
        return await this.llmClient.chat(model, prompt);
    }

    private getHtmlForWebview(): string {
        return `<!DOCTYPE html>
<html>
<head>
    <style>
        body { padding: 10px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
        .input-area { display: flex; gap: 8px; margin-bottom: 10px; }
        input { flex: 1; padding: 8px; border: 1px solid #ccc; border-radius: 4px; }
        button { padding: 8px 16px; background: #007acc; color: white; border: none; border-radius: 4px; cursor: pointer; }
        button:hover { background: #005a9e; }
        .response { padding: 10px; background: #f5f5f5; border-radius: 4px; white-space: pre-wrap; min-height: 100px; }
        .config-btn { margin-top: 10px; padding: 8px; width: 100%; }
    </style>
</head>
<body>
    <h3>AI Assistant</h3>
    <div class="input-area">
        <input type="text" id="messageInput" placeholder="Ask me anything about your code...">
        <button id="sendBtn">Send</button>
    </div>
    <div class="response" id="response">Select code and ask me anything!</div>
    <button class="config-btn" id="configBtn">Configure API Keys</button>
    <script>
        const vscode = acquireVsCodeApi();
        document.getElementById('sendBtn').addEventListener('click', () => {
            const input = document.getElementById('messageInput');
            vscode.postMessage({ command: 'chat', text: input.value });
            input.value = '';
        });
        document.getElementById('configBtn').addEventListener('click', () => {
            vscode.postMessage({ command: 'configure' });
        });
    </script>
</body>
</html>`;
    }
}