# Welcome to Local LLM Copilot 🚀

This extension provides an AI-powered code completion experience by leveraging local Large Language Models (LLMs). It’s designed to be a private, fast, and highly customizable alternative to cloud-based solutions.

---

### What's in the Folder

- `package.json`: This manifest file declares the extension's metadata, commands, and activation events. It serves as the entry point for VS Code to understand your extension.
- `src/extension.ts`: This is the main entry point for the extension's lifecycle. It is responsible for activating and deactivating the core components of the extension. It now orchestrates the application using a dedicated **`ExtensionManager`**.
- `src/completion-provider.ts`: This file contains the primary logic for providing inline code completions. It handles debouncing, context extraction, and communication with the LLM.
- `src/config.ts`: A singleton class that provides a robust, type-safe interface for managing extension settings. It listens for changes in the `localLlmCopilot` configuration and updates dynamically.
- `src/types.ts`: This file defines the core data interfaces for the extension, including the structured request and response objects for the LLM API.
- `src/webview-provider.ts`: A dedicated class for managing the custom Webview panel. It handles all UI and communication logic for user interaction and configuration.

---

### Get up and Running

1.  Press **`F5`** to open a new VS Code window with the extension loaded in debug mode.
2.  Open the extension's side panel by clicking the **Local LLM Copilot** icon in the Activity Bar.
3.  Set breakpoints in your source code to debug the extension. Output from the extension can be found in the **Debug Console**.
4.  Configure the **`API URL`** and **`Model`** to connect to your local LLM server.

---

### Features

- **Offline Code Completion**: Powered by a locally-hosted LLM, ensuring complete privacy.
- **Context-Aware Suggestions**: Suggestions are generated based on the code surrounding the cursor, using a configurable number of lines.
- **Real-time Interaction**: Uses debouncing and request cancellation to provide a smooth, responsive completion experience.
- **Extensive Language Support**: Compatible with over 20 programming languages.
- **Customizable Settings**: All core settings, including model, temperature, and API URL, can be configured in the VS Code settings.

---

### Run Tests

This project uses **Jest** for testing.

- To run all tests, open a terminal in the project root and execute the command: `npm test` or `jest`.
- The tests verify that core components can be instantiated and that commands are properly registered.
- You can find the test files in the `test/suite/` directory.

---

### Go Further

- **Bundling**: To reduce the extension size and improve startup time, use a tool like Webpack or esbuild.
- **Publishing**: For distribution, publish your extension on the VS Code Marketplace.
- **CI/CD**: Set up a Continuous Integration pipeline to automate builds and tests.
- **User Feedback**: Integrate with VS Code's issue reporting flow to collect feedback and bug reports from users.
