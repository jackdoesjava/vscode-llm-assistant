// types.ts

export interface CompletionRequest {
    prompt: string;
    model: string;
    language?: string;
    fileContext?: string[];
    parameters?: {
        maxTokens?: number;
        temperature?: number;
        topP?: number;
        stopSequences?: string[];
        stream?: boolean;
    };
}

export type FinishReason = "stop" | "length" | "error" | "user_cancel";

export interface ErrorDetails {
    code: string;
    message: string;
}

export interface CompletionResponse {
    id: string;
    text: string;
    model: string;
    finishReason?: FinishReason;
    responseMetadata?: {
        usage?: {
            promptTokens: number;
            completionTokens: number;
            totalTokens: number;
        };
        timestamp: number;
    };
    error?: ErrorDetails;
}

export type LLMProvider = "ollama" | "lmstudio" | "openai" | "azure_openai" | "custom";

export interface LLMApiConfig {
    url: string;
    model: string;
    apiKey?: string;
    provider?: LLMProvider;
    headers?: Record<string, string>;
    timeout?: number;
    version?: string;
}