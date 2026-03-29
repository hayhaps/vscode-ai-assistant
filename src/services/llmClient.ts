import axios, { AxiosInstance } from 'axios';

export type ModelType = 'gpt-4' | 'gpt-3.5-turbo' | 'claude-3-opus' | 'claude-3-sonnet' | 'gemini-pro' | 'ollama';

interface ModelConfig {
    apiKey?: string;
    endpoint?: string;
}

export class LLMClient {
    private openAiKey: string = '';
    private anthropicKey: string = '';
    private googleKey: string = '';
    private ollamaEndpoint: string = 'http://localhost:11434';
    private httpClient: AxiosInstance;

    constructor(config: any) {
        this.openAiKey = config.get('openaiApiKey') || '';
        this.anthropicKey = config.get('anthropicApiKey') || '';
        this.googleKey = config.get('googleApiKey') || '';
        this.ollamaEndpoint = config.get('ollamaEndpoint') || 'http://localhost:11434';
        this.httpClient = axios.create({ timeout: 60000 });
    }

    async chat(model: ModelType, prompt: string): Promise<string> {
        switch (model) {
            case 'gpt-4':
            case 'gpt-3.5-turbo':
                return this.callOpenAI(model, prompt);
            case 'claude-3-opus':
            case 'claude-3-sonnet':
                return this.callAnthropic(model, prompt);
            case 'gemini-pro':
                return this.callGoogle(model, prompt);
            case 'ollama':
                return this.callOllama(model, prompt);
            default:
                return this.callOpenAI('gpt-4', prompt);
        }
    }

    private async callOpenAI(model: string, prompt: string): Promise<string> {
        if (!this.openAiKey) {
            throw new Error('OpenAI API key not configured. Please configure it in settings.');
        }
        try {
            const response = await this.httpClient.post(
                'https://api.openai.com/v1/chat/completions',
                {
                    model: model,
                    messages: [{ role: 'user', content: prompt }],
                    temperature: 0.7
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.openAiKey}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            return response.data.choices[0].message.content;
        } catch (error: any) {
            throw new Error(`OpenAI API error: ${error.message}`);
        }
    }

    private async callAnthropic(model: string, prompt: string): Promise<string> {
        if (!this.anthropicKey) {
            throw new Error('Anthropic API key not configured. Please configure it in settings.');
        }
        try {
            const response = await this.httpClient.post(
                'https://api.anthropic.com/v1/messages',
                {
                    model: model,
                    max_tokens: 4096,
                    messages: [{ role: 'user', content: prompt }]
                },
                {
                    headers: {
                        'x-api-key': this.anthropicKey,
                        'Content-Type': 'application/json',
                        'anthropic-version': '2023-06-01'
                    }
                }
            );
            return response.data.content[0].text;
        } catch (error: any) {
            throw new Error(`Anthropic API error: ${error.message}`);
        }
    }

    private async callGoogle(model: string, prompt: string): Promise<string> {
        if (!this.googleKey) {
            throw new Error('Google API key not configured. Please configure it in settings.');
        }
        try {
            const response = await this.httpClient.post(
                `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.googleKey}`,
                {
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 2048
                    }
                },
                {
                    headers: { 'Content-Type': 'application/json' }
                }
            );
            return response.data.candidates[0].content.parts[0].text;
        } catch (error: any) {
            throw new Error(`Google API error: ${error.message}`);
        }
    }

    private async callOllama(model: string, prompt: string): Promise<string> {
        try {
            const response = await this.httpClient.post(
                `${this.ollamaEndpoint}/api/generate`,
                {
                    model: 'codellama' || model,
                    prompt: prompt,
                    stream: false
                }
            );
            return response.data.response;
        } catch (error: any) {
            throw new Error(`Ollama error: ${error.message}. Make sure Ollama is running.`);
        }
    }

    updateConfig(config: any): void {
        this.openAiKey = config.get('openaiApiKey') || '';
        this.anthropicKey = config.get('anthropicApiKey') || '';
        this.googleKey = config.get('googleApiKey') || '';
        this.ollamaEndpoint = config.get('ollamaEndpoint') || 'http://localhost:11434';
    }
}