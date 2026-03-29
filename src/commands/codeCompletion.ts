import { BaseCommand } from './baseCommand';

export class CodeCompletionCommand extends BaseCommand {
    public commandId = 'ai-assistant.codeCompletion';

    protected async executeInternal(): Promise<string> {
        const code = this.getSelectedCode();
        if (!code) {
            return 'Please select code to complete.';
        }

        const language = this.getLanguage();
        const lang = this.getConfig('language') || 'en';

        const prompt = this.promptManager.getPrompt('codeCompletion', lang, {
            context_code: code,
            cursor_position: 'current',
            language: language
        });

        const model = this.modelRouter.selectModel('code_completion', code.length, language);
        return await this.llmClient.chat(model, prompt);
    }
}