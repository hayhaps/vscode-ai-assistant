import { LLMClient, ModelType } from './llmClient';

export type TaskType = 'code_completion' | 'code_review' | 'refactor' | 'generate_docs' | 'explain_code' | 'natural_language' | 'test_generation' | 'code_translation';

export class ModelRouter {
    private llmClient: LLMClient;

    constructor(llmClient: LLMClient) {
        this.llmClient = llmClient;
    }

    selectModel(taskType: TaskType, codeLength: number, language: string): ModelType {
        // Code review - prefer Claude for deep analysis
        if (taskType === 'code_review') {
            if (this.hasAnthropicKey()) {
                return 'claude-3-sonnet';
            }
            if (this.hasCustomEndpoint()) {
                return 'custom';
            }
            return 'gpt-4';
        }

        // Long code explanation - use Claude for large context
        if (taskType === 'explain_code' && codeLength > 2000) {
            if (this.hasAnthropicKey()) {
                return 'claude-3-opus';
            }
            if (this.hasCustomEndpoint()) {
                return 'custom';
            }
            return 'gpt-4';
        }

        // Code completion - fast response needed
        if (taskType === 'code_completion') {
            if (this.hasOpenAIKey()) {
                return 'gpt-3.5-turbo';
            }
            if (this.hasCustomEndpoint()) {
                return 'custom';
            }
            if (this.hasOllama()) {
                return 'ollama';
            }
            return 'gpt-4';
        }

        // Test generation - Claude is thorough
        if (taskType === 'test_generation') {
            if (this.hasAnthropicKey()) {
                return 'claude-3-sonnet';
            }
            if (this.hasCustomEndpoint()) {
                return 'custom';
            }
            return 'gpt-4';
        }

        // Multi-language support - GPT-4 is best
        if (taskType === 'code_translation') {
            return 'gpt-4';
        }

        // Natural language programming
        if (taskType === 'natural_language') {
            if (this.hasOpenAIKey()) {
                return 'gpt-4';
            }
            if (this.hasAnthropicKey()) {
                return 'claude-3-sonnet';
            }
            if (this.hasGoogleKey()) {
                return 'gemini-pro';
            }
            if (this.hasCustomEndpoint()) {
                return 'custom';
            }
            if (this.hasOllama()) {
                return 'ollama';
            }
        }

        // Default to GPT-4
        return 'gpt-4';
    }

    private hasOpenAIKey(): boolean {
        // This is a simplified check - in production you'd check the actual config
        return true;
    }

    private hasAnthropicKey(): boolean {
        return true;
    }

    private hasGoogleKey(): boolean {
        return true;
    }

    private hasOllama(): boolean {
        return true;
    }

    private hasCustomEndpoint(): boolean {
        return true; // Custom endpoint is available if configured
    }
}
