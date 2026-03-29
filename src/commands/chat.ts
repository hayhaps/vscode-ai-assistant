import * as vscode from 'vscode';
import { BaseCommand } from './baseCommand';

export class ChatCommand extends BaseCommand {
    public commandId = 'ai-assistant.chat';

    protected async executeInternal(): Promise<string> {
        const userInput = await vscode.window.showInputBox({
            prompt: 'Enter your question or request:',
            placeHolder: 'What would you like me to help with?'
        });

        if (!userInput) {
            return 'Cancelled.';
        }

        const code = this.getSelectedCode() || '';
        const language = this.getLanguage();
        const lang = this.getConfig('language') || 'en';

        const prompt = this.promptManager.getPrompt('naturalLanguage', lang, {
            user_requirement: userInput,
            language: language,
            framework: '',
            project_structure: '',
            code: code
        });

        const model = this.modelRouter.selectModel('natural_language', code.length, language);
        return await this.llmClient.chat(model, prompt);
    }
}