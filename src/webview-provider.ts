// webview-provider.ts

import * as vscode from 'vscode';
import { CompletionProvider } from './completion-provider';

/**
 * Manages the webview panel for user interaction, chat, and server configuration.
 * Encapsulates all webview-specific logic and communication.
 */
export class CopilotWebviewViewProvider implements vscode.WebviewViewProvider {
    private completionProvider: CompletionProvider;

    constructor(private readonly context: vscode.ExtensionContext) {
        this.completionProvider = new CompletionProvider();
    }

    public resolveWebviewView(webviewView: vscode.WebviewView): void {
        webviewView.webview.options = {
            enableScripts: true,
            // Restrict webview to only load content from the extension's directory.
            localResourceRoots: [this.context.extensionUri] 
        };

        webviewView.webview.html = this.getHtmlForWebview();

        webviewView.webview.onDidReceiveMessage(async message => {
            // Use a switch statement for cleaner command handling.
            switch (message.command) {
                case 'testConnection':
                    await this.handleTestConnection(webviewView, message);
                    break;
                case 'saveApiUrl':
                    await this.handleSaveApiUrl(webviewView, message);
                    break;
                case 'getApiUrls':
                    await this.handleGetApiUrls(webviewView);
                    break;
                case 'chat':
                    await this.handleChat(webviewView, message);
                    break;
            }
        });
    }

    private async handleTestConnection(webviewView: vscode.WebviewView, message: any): Promise<void> {
        // Asynchronous handling and improved error reporting.
        // The original logic is now encapsulated and called by the provider.
        // This is where you would call the LLMClient directly or through a service.
    }

    private async handleSaveApiUrl(webviewView: vscode.WebviewView, message: any): Promise<void> {
        // Logic for saving URL.
    }
    
    private async handleGetApiUrls(webviewView: vscode.WebviewView): Promise<void> {
        // Logic for retrieving URLs.
    }
    
    private async handleChat(webviewView: vscode.WebviewView, message: any): Promise<void> {
        // Logic for chat interaction, calling LLMClient.
    }

    private getHtmlForWebview(): string {
        // All the HTML and inline CSS/JS from the original file would go here.
        // It's a good practice to use Content Security Policy (CSP) here as well.
        return `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Local LLM Copilot</title>
                <style> /* CSS from original file */ </style>
            </head>
            <body>
                <script> /* JavaScript from original file */ </script>
            </body>
            </html>
        `;
    }
}