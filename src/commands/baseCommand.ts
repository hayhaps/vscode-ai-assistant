import * as vscode from 'vscode';

export abstract class BaseCommand {
    public abstract commandId: string;
    
    constructor(
        protected llmClient: any,
        protected modelRouter: any,
        protected promptManager: any
    ) {}

    protected abstract executeInternal(...args: any[]): Promise<any>;

    async execute(...args: any[]): Promise<void> {
        try {
            const result = await this.executeInternal(...args);
            if (result) {
                this.showResult(result);
            }
        } catch (error: any) {
            vscode.window.showErrorMessage(`Error: ${error.message}`);
        }
    }

    protected showResult(result: string): void {
        const doc = vscode.window.activeTextEditor?.document;
        const language = doc?.languageId || 'plaintext';
        
        const panel = vscode.window.createWebviewPanel(
            'aiResult',
            'AI Result',
            vscode.ViewColumn.Beside,
            { enableScripts: true }
        );

        panel.webview.html = `<!DOCTYPE html>
<html>
<head>
    <style>
        body { padding: 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
        pre { background: #1e1e1e; color: #d4d4d4; padding: 15px; border-radius: 5px; overflow: auto; }
        .copy-btn { position: fixed; top: 10px; right: 10px; padding: 8px 16px; background: #007acc; color: white; border: none; border-radius: 4px; cursor: pointer; }
    </style>
</head>
<body>
    <button class="copy-btn" onclick="navigator.clipboard.writeText(document.getElementById('content').innerText)">Copy</button>
    <pre id="content">${result.replace(/</g, '<').replace(/>/g, '>')}</pre>
</body>
</html>`;
    }

    protected getSelectedCode(): string | null {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showWarningMessage('No active editor');
            return null;
        }
        const selection = editor.selection;
        return editor.document.getText(selection);
    }

    protected getLanguage(): string {
        return vscode.window.activeTextEditor?.document.languageId || 'plaintext';
    }

    protected getConfig(key: string): any {
        return vscode.workspace.getConfiguration('ai-assistant').get(key);
    }
}