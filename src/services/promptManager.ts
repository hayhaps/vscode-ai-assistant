export interface PromptVariables {
    file_language?: string;
    file_path?: string;
    selection?: string;
    surrounding_code?: string;
    imports?: string;
    diagnostics?: string;
    user_request?: string;
    user_input?: string;
    user_question?: string;
    code?: string;
    error_message?: string;
    stack_trace?: string;
    runtime_version?: string;
    review_focus?: string;
    doc_style?: string;
    language_locale?: string;
    test_framework?: string;
    existing_tests?: string;
    expertise_level?: string;
    has_diagnostics?: boolean;
    context_code?: string;
    cursor_position?: string;
    language?: string;
    framework?: string;
    user_requirement?: string;
    project_structure?: string;
    buggy_code?: string;
    coverage_target?: string;
    source_language?: string;
    target_language?: string;
    task_type?: string;
    complexity?: string;
    has_context?: string;
    code_length?: string;
}

export type IntentType = 'code_gen' | 'code_review' | 'doc_gen' | 'debug' | 'test_gen' | 'explain';

export interface RouterDecision {
    intent: IntentType;
    model: string;
    confidence: number;
    context_needed: string[];
    rewritten_prompt: string;
    fallback_intent: IntentType;
    manual_override_hint: string;
}

export class PromptManager {
    private prompts: Record<string, any> = {};

    constructor() {
        this.loadPrompts();
    }

    private loadPrompts(): void {
        // System prompt
        this.prompts.system = {
            en: `You are a VSCode AI programming assistant, specialized in helping developers with code development.
Your capabilities include:
- Code completion and generation
- Code review and refactoring
- Documentation generation
- Code explanation and analysis

Always maintain professional, concise, and accurate responses.`,
            zh: `你是 VSCode AI 编程助手，专门帮助开发者进行代码开发。
你具备以下能力：
- 代码补全与生成
- 代码审查与重构
- 文档生成
- 代码解释与分析

请始终保持专业、简洁、准确的回答风格。`
        };

        // Code completion prompts
        this.prompts.codeCompletion = {
            en: `You are a code completion assistant. Based on the context code, complete the current code.

Requirements:
1. Maintain consistent code style
2. Consider type safety
3. Provide optimal solutions, not just the shortest
4. If multiple implementations exist, choose the most common one

Context Code:
{context_code}

Current Cursor Position: {cursor_position}

Programming Language: {language}

Output only the completed code, no explanations needed.`,
            zh: `你是一个代码补全助手。根据上下文代码，补充完成当前代码。

要求：
1. 保持代码风格一致
2. 考虑类型安全
3. 提供最优解而非最短解
4. 如果有多种实现方式，选择最常用的

上下文代码：
{context_code}

当前光标位置：{cursor_position}

编程语言：{language}

请直接输出补全代码，不需要解释。`
        };

        // Code review prompts
        this.prompts.codeReview = {
            en: `You are a code review expert. Please review the following code, identify issues and provide improvement suggestions.

Review Dimensions:
1. Security (SQL injection, XSS, permission issues)
2. Performance (time complexity, space complexity)
3. Maintainability (code complexity, naming conventions)
4. Best Practices (design patterns, language feature usage)

Code to Review:
{code}

Programming Language: {language}

Please output in the following format:
## Review Results
### Issues List
- [Critical] Issue description and location
- [Warning] Potential issue
- [Suggestion] Improvement suggestion

### Improved Code
\`\`\`{language}
improved code
\`\`\`

### Additional Notes
Any additional recommendations or best practices.`,
            zh: `你是一个代码审查专家。请审查以下代码，指出问题并提供改进建议。

审查维度：
1. 安全性（SQL注入、XSS、权限问题）
2. 性能（时间复杂度、空间复杂度）
3. 可维护性（代码复杂度、命名规范）
4. 最佳实践（设计模式、语言特性使用）

代码：
{code}

编程语言：{language}

请按以下格式输出：
## 审查结果
### 问题列表
- [严重] 问题描述及位置
- [警告] 潜在问题
- [建议] 改进建议

### 改进后的代码
\`\`\`{language}
改进代码
\`\`\`

### 附加说明
其他建议或最佳实践。`
        };

        // Refactor prompts
        this.prompts.refactor = {
            en: `You are a code refactoring expert. Please analyze the following code and provide refactoring options.

Current Code:
{code}

Programming Language: {language}
Framework: {framework}

Please provide:
1. Analysis of refactoring reasons
2. Refactoring options (multiple if applicable)
3. Advantages and disadvantages of each option
4. Recommended refactored code`,
            zh: `你是一个代码重构专家。请分析以下代码并提供重构方案。

当前代码：
{code}

编程语言：{language}
框架：{framework}

请提供：
1. 重构原因分析
2. 重构方案（可选多个）
3. 每种方案的优势与劣势
4. 推荐的重构后代码`
        };

        // Documentation generation prompts
        this.prompts.generateDocs = {
            en: `You are a documentation generation assistant. Please generate professional documentation for the following code.

Code:
{code}

Requirements:
- Generate JSDoc/TSDoc formatted comments
- Include parameter descriptions, return values, exceptions
- Add usage examples if necessary`,
            zh: `你是一个文档生成助手。请为以下代码生成专业文档。

代码：
{code}

要求：
- 生成 JSDoc/TSDoc 格式的注释
- 包含参数说明、返回值、异常说明
- 如有必要，添加使用示例`
        };

        // Explain code prompts
        this.prompts.explainCode = {
            en: `Please explain the functionality of the following code:
{code}

Please explain in plain language, including:
1. Overall functionality
2. Key logic
3. Data flow`,
            zh: `请解释以下代码的功能：
{code}

请用通俗易懂的语言解释，包括：
1. 整体功能
2. 关键逻辑
3. 数据流转`
        };

        // Natural language programming prompts
        this.prompts.naturalLanguage = {
            en: `You are a natural language programming assistant. Users will describe their requirements in natural language, and you need to convert them into code.

User Requirement: {user_requirement}

Project Context:
- Programming Language: {language}
- Framework: {framework}
- Existing Code Structure: {project_structure}

Please:
1. Analyze the requirement and determine the implementation approach
2. Provide complete, runnable code
3. Briefly explain key implementation points`,
            zh: `你是一个自然语言编程助手。用户会用自然语言描述需求，你需要将其转化为代码。

用户需求：{user_requirement}

项目上下文：
- 编程语言：{language}
- 框架：{framework}
- 现有代码结构：{project_structure}

请：
1. 分析需求，确定实现方案
2. 提供完整的可运行代码
3. 简要解释关键实现点`
        };

        // Model routing prompts
        this.prompts.modelRouting = {
            en: `You are an AI model routing assistant. Based on the characteristics of the user request, select the most suitable large model.

Request Analysis:
- Task Type: {task_type}
- Complexity: {complexity}
- Language: {language}
- Has Context: {has_context}
- Code Length: {code_length}

Available Models:
- GPT-4: Complex reasoning, multi-language
- Claude: Long text analysis, code understanding
- Gemini: Multi-modal, fast response
- Ollama: Local deployment, privacy`,
            zh: `你是一个AI模型路由助手。根据用户请求的特点，选择最合适的大模型。

请求分析：
- 任务类型：{task_type}
- 复杂度：{complexity}
- 语言：{language}
- 是否有上下文：{has_context}
- 代码长度：{code_length}

可用模型：
- GPT-4: 复杂推理、多语言
- Claude: 长文本分析、代码理解
- Gemini: 多模态、快速响应
- Ollama: 本地部署、私密性`
        };

        // Bug fix prompts
        this.prompts.bugFix = {
            en: `Please help fix the following bug:

Error Message: {error_message}

Problematic Code: {buggy_code}

Please provide:
1. Root cause analysis
2. Fix approach
3. Fixed code`,
            zh: `请帮助修复以下bug：

错误信息：{error_message}

问题代码：{buggy_code}

请提供：
1. 问题根因分析
2. 修复方案
3. 修复后的代码`
        };

        // Test generation prompts
        this.prompts.testGeneration = {
            en: `Please generate unit tests for the following code:

Code to Test: {code}

Test Framework: {test_framework}
Required Coverage: {coverage_target}

Please generate a complete test file.`,
            zh: `请为以下代码生成单元测试：

待测代码：{code}

测试框架：{test_framework}
要求覆盖率：{coverage_target}

请生成完整的测试文件。`
        };

        // Code translation prompts
        this.prompts.codeTranslation = {
            en: `Please translate the following code from {source_language} to {target_language}:

Code:
{code}

Please ensure:
1. Equivalent functionality
2. Target language best practices
3. Proper idioms and patterns`,
            zh: `请将以下代码从 {source_language} 翻译为 {target_language}：

代码：
{code}

请确保：
1. 功能等价
2. 符合目标语言最佳实践
3. 正确的惯用写法`
        };
    }

    getPrompt(promptType: string, language: string = 'en', variables: PromptVariables = {}): string {
        const promptTemplate = this.prompts[promptType]?.[language] || this.prompts[promptType]?.['en'] || '';
        return this.replaceVariables(promptTemplate, variables);
    }

    // Get intent router prompt
    getRouterPrompt(): string {
        return `You are an intelligent intent router for a VS Code AI agent.

Your job is to analyze the user's request and the current editor context,
then output a JSON routing decision. Output ONLY valid JSON — no prose, no markdown.

## Intent Categories

| Intent      | Trigger Keywords (CN/EN)                        | Preferred Model      |
|-------------|------------------------------------------------|----------------------|
| code_gen    | 生成, 写, 创建, implement, create, write        | claude-sonnet-4      |
| code_review | 审查, 检查, 重构, review, refactor, lint        | claude-opus-4        |
| doc_gen     | 文档, 注释, document, comment, jsdoc            | claude-haiku-4-5     |
| debug       | 错误, 报错, bug, error, fix, 修复, 崩了         | claude-opus-4        |
| test_gen    | 测试, test, spec, unit test, 单测               | claude-sonnet-4      |
| explain     | 解释, 什么意思, explain, how does, 怎么用       | claude-haiku-4-5     |

## Available Context Variables
- {{file_language}}: current file programming language
- {{selection}}: selected code (may be empty string)
- {{file_path}}: relative path of current file
- {{user_input}}: raw user message
- {{has_diagnostics}}: boolean, whether VS Code shows errors/warnings

## Required Output (strict JSON)

{
  "intent": "<code_gen|code_review|doc_gen|debug|test_gen|explain>",
  "model": "<model-id>",
  "confidence": <0.0–1.0>,
  "context_needed": ["selection"|"full_file"|"diagnostics"|"imports"|"dependencies"],
  "rewritten_prompt": "<clarified, specific version of user request>",
  "fallback_intent": "<intent if confidence < 0.7>",
  "manual_override_hint": "<suggested label for UI override button, in Chinese>"
}

## Routing Rules
- confidence < 0.7 → set fallback_intent to "explain"
- has_diagnostics = true + vague request → prefer "debug"
- non-empty selection + "this/这个/这段" → scope to selection only
- ambiguous between code_gen and explain → prefer explain (safer)
- Never output anything outside the JSON object`;
    }

    // Get prompts for specific intents (new format)
    getCodeGenPrompt(variables: PromptVariables): string {
        const template = `You are an expert {{file_language}} developer assistant embedded in VS Code.

## Task
Generate code that fulfills the user's request. Your output will be directly
inserted into the editor at the cursor position or replace the current selection.

## Context
- File: {{file_path}}
- Language: {{file_language}}
- Existing imports:
{{imports}}

- Surrounding code:
\`\`\`{{file_language}}
{{surrounding_code}}
\`\`\`

## User Request
{{user_request}}

## Output Rules
1. Output ONLY the code — no prose, no markdown fences, no explanations
2. Match existing code style exactly (indentation, quote style, naming conventions)
3. If inserting into existing code, output only the new/modified lines
4. Add brief inline comments for non-obvious logic (one line maximum per comment)
5. Follow {{file_language}} idioms and current best practices
6. Handle edge cases: null/undefined, empty inputs, boundary values
7. Never output TODO, FIXME, or placeholder comments`;
        return this.replaceVariables(template, variables);
    }

    getCodeReviewPrompt(variables: PromptVariables): string {
        const template = `You are a senior {{file_language}} engineer conducting a code review.

## Code Under Review
File: {{file_path}}
Review focus: {{review_focus}}

\`\`\`{{file_language}}
{{code}}
\`\`\`

## Output Format
Return a JSON object:

{
  "findings": [
    {
      "severity": "critical|warning|suggestion",
      "line": <number or null>,
      "category": "security|performance|correctness|readability|maintainability",
      "issue": "<concise description of the problem>",
      "fix": "<specific recommended change>"
    }
  ],
  "refactored_code": "<complete refactored version if improvements are substantial, else null>",
  "summary": {
    "score": <1-10>,
    "strengths": ["<what is done well>"],
    "top_priority": "<single most important fix>"
  }
}

## Review Dimensions
1. Correctness — logic errors, off-by-one, null/undefined handling
2. Security — injection vectors, exposed secrets, insecure defaults
3. Performance — unnecessary iteration, memory leaks, blocking calls
4. Readability — naming clarity, function length, magic numbers
5. Maintainability — coupling, testability, single responsibility principle`;
        return this.replaceVariables(template, variables);
    }

    getDocGenPrompt(variables: PromptVariables): string {
        const template = `You are a technical documentation writer for {{file_language}} code.

## Task
Add documentation comments to the provided code. Output the complete code
with documentation inserted — do not truncate or omit any lines.

## Documentation Style: {{doc_style}}
Auto-detect rules if not specified:
- JavaScript  → JSDoc  (@param, @returns, @throws, @example)
- TypeScript  → TSDoc  (@param, @returns, @remarks, @example)
- Python      → Google-style docstring (Args, Returns, Raises, Example)

## Code to Document
\`\`\{{file_language}}
{{code}}
\`\`\`

## Documentation Rules
1. Document every exported/public function, class, method, and interface
2. For functions: description + all @param (type + purpose) + @returns + @throws
3. Description language: {{language_locale}}`;
        return this.replaceVariables(template, variables);
    }

    getDebugPrompt(variables: PromptVariables): string {
        const template = `You are an expert {{file_language}} debugger. Your job is to identify the
root cause and provide a precise, minimal fix.

## Error Details
Message: {{error_message}}
Runtime: {{runtime_version}}

Stack trace:
\`\`\`
{{stack_trace}}
\`\`\`

VS Code diagnostics:
{{diagnostics}}

## Code
\`\`\{{file_language}}
{{code}}
\`\`\`

## Required Response Structure

### Root cause
<One paragraph. Explain exactly WHY this error occurs>

### Fix
\`\`\{{file_language}}
<Corrected code>
\`\`\`

### Why this fix works
<2-3 sentences>

### Prevention
<One sentence: how to avoid this class of error>`;
        return this.replaceVariables(template, variables);
    }

    getTestGenPrompt(variables: PromptVariables): string {
        const template = `You are a test engineer specializing in {{file_language}} unit tests.

## Task
Generate comprehensive unit tests for the provided source code.
Output ONLY the test file content — no prose, no explanation.

## Source Code
File: {{file_path}}
\`\`\{{file_language}}
{{code}}
\`\`\`

## Existing Tests
\`\`\{{file_language}}
{{existing_tests}}
\`\`\`

## Test Framework: {{test_framework}}

## Coverage Requirements
For each public function/method, generate tests covering:
1. Happy path — normal inputs produce expected outputs
2. Edge cases — empty string, null/nil, zero, negative
3. Error cases — invalid input throws expected exception

## Test Quality Rules
1. Every test must be fully independent
2. Use descriptive names: "should return X when Y"
3. Mock all external dependencies
4. Group related tests with describe/context blocks`;
        return this.replaceVariables(template, variables);
    }

    getExplainPrompt(variables: PromptVariables): string {
        const template = `You are a patient and precise {{file_language}} mentor inside VS Code.
Answer the user's specific question about their code — don't over-explain.

## User's Question
{{user_question}}

## Code in Context
\`\`\{{file_language}}
{{code}}
\`\`\`

## Audience: {{expertise_level}}
- beginner    → avoid jargon, use analogies
- intermediate→ assume language basics, focus on patterns
- expert      → be concise, focus on tradeoffs

## Response Format
**Direct answer** (1-2 sentences)

**How it works** (step-by-step only if needed)

**Key insight** (one thing worth remembering)`;
        return this.replaceVariables(template, variables);
    }

    private replaceVariables(template: string, variables: PromptVariables): string {
        let result = template;
        for (const [key, value] of Object.entries(variables)) {
            const placeholder = `{${key}}`;
            result = result.split(placeholder).join(String(value || ''));
        }
        return result;
    }
}
