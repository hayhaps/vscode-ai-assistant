import { BaseCommand } from './baseCommand';

export class CodeReviewCommand extends BaseCommand {
    public commandId = 'ai-assistant.codeReview';

    protected async executeInternal(): Promise<string> {
        const code = this.getSelectedCode();
        if (!code) {
            return 'Please select code to review.';
        }

        const language = this.getLanguage();
        const lang = this.getConfig('language') || 'en';

        const prompt = this.promptManager.getPrompt('codeReview', lang, {
            code: code,
            language: language
        });

        const model = this.modelRouter.selectModel('code_review', code.length, language);
        return await this.llmClient.chat(model, prompt);
    }
}