// extension.ts

import * as vscode from 'vscode';
import { CompletionProvider } from './completion-provider';
import { Configuration } from './config';
import { CopilotWebviewViewProvider } from './webview-provider';

/**
 * Manages the lifecycle and core components of the extension.
 * This central class orchestrates the registration and disposal of all other parts.
 */
class ExtensionManager {
    private completionProvider: CompletionProvider;
    private config: Configuration;
    private completionDisposable: vscode.Disposable | null = null;
    private subscriptions: vscode.Disposable[] = [];

    constructor(private readonly context: vscode.ExtensionContext) {
        // Initialize core components.
        this.config = Configuration.getInstance();
        this.completionProvider = new CompletionProvider();
    }

    /**
     * Initializes and activates all extension features.
     */
    public activate(): void {
        console.log('Local LLM Copilot extension is activating...');

        this.registerCommands();
        this.registerWebview();
        this.registerStatusBar();
        this.handleConfigurationChanges();

        // The initial registration of the completion provider based on the current config.
        this.updateCompletionProviderRegistration();

        // Show a welcome message on first activation.
        this.showWelcomeMessage();

        console.log('Local LLM Copilot extension is active.');
    }

    /**
     * Disposes of all registered disposables to clean up resources.
     */
    public deactivate(): void {
        console.log('Local LLM Copilot extension is deactivating...');
        this.subscriptions.forEach(sub => sub.dispose());
        this.subscriptions = [];
        this.disposeCompletionProvider();
        console.log('Local LLM Copilot extension deactivated.');
    }

    private registerCommands(): void {
        const enableCommand = vscode.commands.registerCommand('localLlmCopilot.enable', async () => {
            await this.config.setEnabled(true);
            vscode.window.showInformationMessage('Local LLM Copilot enabled.');
        });

        const disableCommand = vscode.commands.registerCommand('localLlmCopilot.disable', async () => {
            await this.config.setEnabled(false);
            vscode.window.showInformationMessage('Local LLM Copilot disabled.');
        });

        const testConnectionCommand = vscode.commands.registerCommand('localLlmCopilot.testConnection', async () => {
            try {
                await this.completionProvider.testConnection();
                vscode.window.showInformationMessage('LLM connection successful! 🚀');
            } catch (error) {
                vscode.window.showErrorMessage(`LLM connection failed. Please check your settings. Error: ${error}`);
            }
        });

        this.subscriptions.push(enableCommand, disableCommand, testConnectionCommand);
    }

    private registerStatusBar(): void {
        const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
        statusBarItem.text = `$(rocket) LLM Copilot`;
        statusBarItem.tooltip = 'Local LLM Copilot: Click to open settings.';
        statusBarItem.command = 'workbench.action.openSettings?%22localLlmCopilot%22'; // Opens settings directly to the extension page.
        statusBarItem.show();
        this.subscriptions.push(statusBarItem);
    }

    private registerWebview(): void {
        const webviewProvider = new CopilotWebviewViewProvider(this.context);
        const disposable = vscode.window.registerWebviewViewProvider(
            'localLLMCopilotView',
            webviewProvider
        );
        this.subscriptions.push(disposable);
    }

    private handleConfigurationChanges(): void {
        const configListener = this.config.onDidChangeConfiguration(() => {
            this.updateCompletionProviderRegistration();
        });
        this.subscriptions.push(configListener);
    }

    private updateCompletionProviderRegistration(): void {
        this.disposeCompletionProvider();
        
        if (this.config.isEnabled) {
            const supportedLanguages = [
                'typescript', 'javascript', 'python', 'java', 'cpp', 'c',
                'csharp', 'go', 'rust', 'php', 'ruby', 'swift', 'kotlin',
                'html', 'css', 'json', 'yaml', 'xml', 'sql', 'bash', 'powershell'
            ];
            
            this.completionDisposable = vscode.languages.registerInlineCompletionItemProvider(
                supportedLanguages.map(lang => ({ language: lang })),
                this.completionProvider
            );
            this.context.subscriptions.push(this.completionDisposable);
        }
    }

    private disposeCompletionProvider(): void {
        if (this.completionDisposable) {
            this.completionDisposable.dispose();
            this.completionDisposable = null;
        }
    }

    private showWelcomeMessage(): void {
        vscode.window.showInformationMessage(
            'Local LLM Copilot is ready! Make sure your local LLM server is running.',
            'Test Connection'
        ).then(selection => {
            if (selection === 'Test Connection') {
                vscode.commands.executeCommand('localLlmCopilot.testConnection');
            }
        });
    }
}

// Global instance of the extension manager
let extensionManager: ExtensionManager;

/**
 * This function is called when the extension is activated.
 * @param context The extension context provided by VS Code.
 */
export function activate(context: vscode.ExtensionContext) {
    extensionManager = new ExtensionManager(context);
    extensionManager.activate();
    context.subscriptions.push({
        dispose: () => extensionManager.deactivate()
    });
}

/**
 * This function is called when the extension is deactivated.
 */
export function deactivate() {
    // The disposable from `activate` already handles deactivation, so this can be left empty.
}