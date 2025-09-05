// test/integration/sanity.test.ts

import { CompletionProvider } from '../../src/completion-provider';
import { Configuration } from '../../src/config';
import { LLMClient } from '../../src/llm-client';

describe('Extension Core Component Integration', () => {
    test('should successfully import and instantiate all core classes', () => {
        expect(() => {
            const config = Configuration.getInstance();
            const llmClient = new LLMClient();
            const completionProvider = new CompletionProvider();
            
            console.log('✅ All core components initialized successfully.');

        }).not.toThrow();
    });
});