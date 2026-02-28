# Project Overview

This project is a **Context-Aware Code Inspector Chrome Extension** built with Manifest V3. Its primary goal is to allow users to select JavaScript code within their browser (specifically on freecodecamp.org and other websites), and then view structured metadata about the selected code in a sidebar.

The extension will use the `@babel/parser` and `@babel/traverse` libraries to parse the code and generate an Abstract Syntax Tree (AST). This allows for deep analysis of the code's structure, including token types, data types, scope, and more.

The project is broken down into a phased development roadmap, starting with basic text capture and progressing to advanced features like scope analysis and type inference.

# Building and Running

This is a code project, but the current directory only contains the planning and documentation files. The full project structure with build scripts is not yet present.

Based on the project documentation, the following will be the key steps to build and run the extension:

**1. Bundle Dependencies:**

The project requires `@babel/parser` and `@babel/traverse` to be bundled into a single file using `esbuild`. A build script (e.g., `build.js` or a `package.json` script) will be created to handle this.

```bash
# Example build command (to be defined)
npm run build
```

**2. Load the Extension in Chrome:**

*   Open Chrome and navigate to `chrome://extensions`.
*   Enable "Developer mode".
*   Click "Load unpacked" and select the `extension` directory.

# Development Conventions

*   **Manifest V3:** The extension will adhere to the Manifest V3 standard.
*   **JavaScript:** The project will use modern JavaScript (ES2022+).
*   **AST-based Parsing:** The core of the extension relies on AST parsing with Babel, not regular expressions.
*   **Phased Development:** The project will be developed in phases, with each phase producing a working, testable build.
*   **DOM Safety:** The extension will not use `innerHTML` or other unsafe DOM manipulation methods. All DOM elements will be created programmatically.
*   **Error Handling:** The extension will handle errors gracefully and provide clear error messages to the user.
*   **Messaging:** A strict messaging contract will be used for communication between the content script, background service worker, and side panel.
