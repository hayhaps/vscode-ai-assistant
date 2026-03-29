import { BaseCommand } from './baseCommand';

export class RefactorCommand extends BaseCommand {
    public commandId = 'ai-assistant.refactor';

    protected async executeInternal(): Promise<string> {
        const code = this.getSelectedCode();
        if (!code) {
            return 'Please select code to refactor.';
        }

        const language = this.getLanguage();
        const lang = this.getConfig('language') || 'en';

        const prompt = this.promptManager.getPrompt('refactor', lang, {
            code: code,
            language: language,
            framework: ''
        });

        const model = this.modelRouter.selectModel('refactor', code.length, language);
        return await this.llmClient.chat(model, prompt);
    }
}