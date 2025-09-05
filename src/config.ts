import * as vscode from 'vscode';

/**
 * Defines the shape and types for the extension's configuration settings.
 * This ensures type safety and consistency across the codebase.
 */
interface IConfig {
    enabled: boolean;
    apiUrl: string;
    model: string;
    maxTokens: number;
    temperature: number;
    contextLines: number;
    debounceMs: number;
}

/**
 * Provides a robust and type-safe interface for managing extension settings.
 * This class is designed as a singleton to centralize configuration logic.
 */
export class Configuration {
    private static instance: Configuration;
    private static readonly CONFIG_SECTION = 'localLlmCopilot';

    private settings: IConfig;
    private onDidChangeConfigurationEmitter = new vscode.EventEmitter<IConfig>();
    public readonly onDidChangeConfiguration = this.onDidChangeConfigurationEmitter.event;

    private constructor() {
        this.settings = this.loadConfig();
        this.registerChangeListener();
    }

    /**
     * Provides access to the singleton instance of the Configuration class.
     */
    public static getInstance(): Configuration {
        if (!Configuration.instance) {
            Configuration.instance = new Configuration();
        }
        return Configuration.instance;
    }

    /**
     * Loads and validates the current configuration from VS Code settings.
     * Includes validation logic to ensure data integrity.
     */
    private loadConfig(): IConfig {
        const config = vscode.workspace.getConfiguration(Configuration.CONFIG_SECTION);
        return {
            enabled: this.validateAndGet<boolean>(config, 'enabled', true, val => typeof val === 'boolean'),
            apiUrl: this.validateAndGet<string>(config, 'apiUrl', 'http://localhost:11434', val => typeof val === 'string' && val.trim().length > 0),
            model: this.validateAndGet<string>(config, 'model', 'codellama:7b', val => typeof val === 'string' && val.trim().length > 0),
            maxTokens: this.validateAndGet<number>(config, 'maxTokens', 100, val => typeof val === 'number' && val > 0),
            temperature: this.validateAndGet<number>(config, 'temperature', 0.2, val => typeof val === 'number' && val >= 0 && val <= 1),
            contextLines: this.validateAndGet<number>(config, 'contextLines', 50, val => typeof val === 'number' && val >= 0),
            debounceMs: this.validateAndGet<number>(config, 'debounceMs', 300, val => typeof val === 'number' && val >= 0),
        };
    }

    /**
     * Registers a listener to automatically update settings when the user changes them.
     */
    private registerChangeListener(): void {
        vscode.workspace.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration(Configuration.CONFIG_SECTION)) {
                this.settings = this.loadConfig();
                this.onDidChangeConfigurationEmitter.fire(this.settings);
            }
        });
    }

    /**
     * A utility function to safely retrieve and validate a setting.
     * @param config The VS Code configuration object.
     * @param key The setting key.
     * @param defaultValue The default value if the setting is not found or is invalid.
     * @param validator A function to validate the retrieved value.
     */
    private validateAndGet<T>(
        config: vscode.WorkspaceConfiguration,
        key: keyof IConfig,
        defaultValue: T,
        validator: (value: any) => boolean
    ): T {
        const value = config.get<T>(key);
        if (value !== undefined && validator(value)) {
            return value;
        }
        console.warn(`Invalid or missing setting for '${key}'. Using default value: ${defaultValue}`);
        return defaultValue;
    }

    // Public getters for the configuration settings
    public get isEnabled(): boolean { return this.settings.enabled; }
    public get apiUrl(): string { return this.settings.apiUrl; }
    public get model(): string { return this.settings.model; }
    public get maxTokens(): number { return this.settings.maxTokens; }
    public get temperature(): number { return this.settings.temperature; }
    public get contextLines(): number { return this.settings.contextLines; }
    public get debounceMs(): number { return this.settings.debounceMs; }

    /**
     * Sets the enabled state. This is an example of a public setter.
     * @param enabled The new state.
     */
    public async setEnabled(enabled: boolean): Promise<void> {
        await vscode.workspace.getConfiguration(Configuration.CONFIG_SECTION).update('enabled', enabled, vscode.ConfigurationTarget.Global);
    }
}

// How to use this class:
// const config = Configuration.getInstance();
// if (config.isEnabled) { ... }
// config.onDidChangeConfiguration(newConfig => {
//    // React to configuration changes here
// });