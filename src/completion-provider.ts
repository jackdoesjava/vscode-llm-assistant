import * as vscode from 'vscode';
import { LLMClient } from './llm-client';
import { Config } from './config';
import { CompletionRequest } from './types';

// Encapsulates prompt-building logic for better maintainability and testability.
class PromptBuilder {
    build(document: vscode.TextDocument, beforeCursor: string, afterCursor: string): string {
        const language = document.languageId;
        const filename = document.fileName;
        
        // Use a clear, well-defined prompt format for the LLM.
        return `<code_context>
Language: ${language}
File: ${filename}

Code before cursor:
${beforeCursor}

Code after cursor:
${afterCursor}
</code_context>

Complete the code at the cursor position. Provide only the completion text that should be inserted, without any explanations or markdown formatting. The completion should be syntactically correct and contextually appropriate.

Completion:`;
    }
}

/**
 * Provides inline code completion items by querying a language model.
 * Implements robust debouncing and cancellation to optimize API calls.
 */
export class CompletionProvider implements vscode.InlineCompletionItemProvider {
    private llmClient: LLMClient;
    private promptBuilder: PromptBuilder;
    private cancellationTokenSource: vscode.CancellationTokenSource | null = null;

    constructor() {
        this.llmClient = new LLMClient();
        this.promptBuilder = new PromptBuilder();
    }

    /**
     * Entry point for the inline completion feature.
     * Handles debouncing, context extraction, and LLM request management.
     * @param document The text document.
     * @param position The position within the document.
     * @param context The completion context.
     * @param token The cancellation token provided by VS Code.
     * @returns A promise for an array of completion items or a list.
     */
    async provideInlineCompletionItems(
        document: vscode.TextDocument,
        position: vscode.Position,
        context: vscode.InlineCompletionContext,
        token: vscode.CancellationToken
    ): Promise<vscode.InlineCompletionItem[] | vscode.InlineCompletionList | null> {
        if (!Config.isEnabled()) {
            return null;
        }

        // Cancel any pending requests to prioritize the latest one.
        this.cancellationTokenSource?.cancel();
        this.cancellationTokenSource = new vscode.CancellationTokenSource();
        const requestToken = this.cancellationTokenSource.token;

        // Use a unified cancellation token that respects both our and VS Code's cancellation signals.
        const combinedToken = vscode.CancellationToken.race([token, requestToken]);

        try {
            await this.delay(Config.getDebounceMs(), combinedToken);
            if (combinedToken.isCancellationRequested) {
                return null;
            }

            const beforeCursor = this.getEditorTextBeforeCursor(document, position);
            const afterCursor = this.getEditorTextAfterCursor(document, position);

            const request: CompletionRequest = {
                prompt: this.promptBuilder.build(document, beforeCursor, afterCursor),
                model: Config.getModel(),
                maxTokens: Config.getMaxTokens(),
                temperature: Config.getTemperature(),
                language: document.languageId
            };

            const completionText = await this.llmClient.getCompletion(request, combinedToken);
            
            if (!completionText) {
                return null;
            }

            const processedCompletion = this.processCompletion(completionText, position, document);
            if (!processedCompletion) {
                return null;
            }

            return [
                new vscode.InlineCompletionItem(
                    processedCompletion,
                    new vscode.Range(position, position)
                )
            ];

        } catch (error) {
            // Log informative messages based on the type of error.
            if (combinedToken.isCancellationRequested) {
                console.log('Completion request cancelled.');
                return null;
            }
            console.error('Error in completion provider:', error);
            // Optionally, show an error message to the user.
            // vscode.window.showErrorMessage('Failed to get code completion.');
            return null;

        } finally {
            // Clean up the cancellation token source after the request is complete.
            this.cancellationTokenSource?.dispose();
            this.cancellationTokenSource = null;
        }
    }

    /**
     * Extracts a configurable amount of code before the cursor.
     */
    private getEditorTextBeforeCursor(document: vscode.TextDocument, position: vscode.Position): string {
        const contextLines = Config.getContextLines();
        const startLine = Math.max(0, position.line - contextLines);
        return document.getText(new vscode.Range(new vscode.Position(startLine, 0), position));
    }

    /**
     * Extracts a small amount of code after the cursor to provide additional context.
     */
    private getEditorTextAfterCursor(document: vscode.TextDocument, position: vscode.Position): string {
        const afterCursorRange = new vscode.Range(
            position,
            new vscode.Position(Math.min(document.lineCount - 1, position.line + 10), 0)
        );
        return document.getText(afterCursorRange);
    }
    
    /**
     * Cleans and formats the raw LLM completion text.
     */
    private processCompletion(completion: string, position: vscode.Position, document: vscode.TextDocument): string | null {
        if (!completion) {
            return null;
        }

        // Limit completion to a reasonable length.
        const lines = completion.split('\n').slice(0, Config.getMaxCompletionLines());
        let processedCompletion = lines.join('\n').trim();
        
        const currentLine = document.lineAt(position.line);
        const textBeforeCursorOnLine = currentLine.text.substring(0, position.character);
        
        // If we are mid-line, remove leading whitespace to prevent duplicate indentation.
        if (textBeforeCursorOnLine.trim().length > 0) {
            processedCompletion = processedCompletion.trimStart();
        }

        if (processedCompletion.length < 2 || /^\s*$/.test(processedCompletion)) {
            return null;
        }
        
        return processedCompletion;
    }

    /**
     * Provides a cancellable delay for debouncing.
     */
    private delay(ms: number, token: vscode.CancellationToken): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            const timeout = setTimeout(resolve, ms);
            token.onCancellationRequested(() => {
                clearTimeout(timeout);
                reject(new vscode.CancellationError());
            });
        });
    }
}