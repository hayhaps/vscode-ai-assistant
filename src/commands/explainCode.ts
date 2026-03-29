import { BaseCommand } from './baseCommand';

export class ExplainCodeCommand extends BaseCommand {
    public commandId = 'ai-assistant.explainCode';

    protected async executeInternal(): Promise<string> {
        const code = this.getSelectedCode();
        if (!code) {
            return 'Please select code to explain.';
        }

        const language = this.getLanguage();
        const lang = this.getConfig('language') || 'en';

        const prompt = this.promptManager.getPrompt('explainCode', lang, {
            code: code
        });

        const model = this.modelRouter.selectModel('explain_code', code.length, language);
        return await this.llmClient.chat(model, prompt);
    }
}