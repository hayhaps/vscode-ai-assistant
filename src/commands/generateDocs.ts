import { BaseCommand } from './baseCommand';

export class GenerateDocsCommand extends BaseCommand {
    public commandId = 'ai-assistant.generateDocs';

    protected async executeInternal(): Promise<string> {
        const code = this.getSelectedCode();
        if (!code) {
            return 'Please select code to generate documentation.';
        }

        const language = this.getLanguage();
        const lang = this.getConfig('language') || 'en';

        const prompt = this.promptManager.getPrompt('generateDocs', lang, {
            code: code
        });

        const model = this.modelRouter.selectModel('generate_docs', code.length, language);
        return await this.llmClient.chat(model, prompt);
    }
}