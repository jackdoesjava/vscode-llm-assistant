// src/test/suite/extension.test.ts

import * as assert from 'assert';
import * as vscode from 'vscode';

const EXTENSION_ID = 'localLlmCopilot';

suite('Local LLM Copilot Extension Suite', () => {
    let extension: vscode.Extension<any>;

    suiteSetup(async () => {
        console.log('Starting Local LLM Copilot extension tests...');
        extension = vscode.extensions.getExtension(EXTENSION_ID)!;
        await extension.activate();
        await new Promise(resolve => setTimeout(resolve, 100));
    });

    suiteTeardown(() => {
        console.log('All tests finished.');
    });

    test('Extension should be present and active', () => {
        assert.ok(extension, 'Extension is not found.');
        assert.strictEqual(extension.isActive, true, 'Extension is not active.');
    });

    test('All commands should be registered', async () => {
        const allCommands = await vscode.commands.getCommands(true);

        const expectedCommands = [
            'localLlmCopilot.enable',
            'localLlmCopilot.disable',
            'localLlmCopilot.testConnection',
        ];
        
        expectedCommands.forEach(command => {
            assert.ok(allCommands.includes(command), `Command "${command}" was not registered.`);
        });
    });
});