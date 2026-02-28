# Objective
Set up the Manifest V3 foundation for the "Context-Aware Code Inspector" Chrome extension, including side panel registration, context menu integration, and basic messaging to display raw selected text in the side panel.

# Key Files & Context
- `extension/manifest.json`: Extension configuration (MV3, permissions, side panel, background script).
- `extension/background.js`: Service worker to handle context menu creation and side panel opening.
- `extension/content.js`: Content script to detect text selection and facilitate communication.
- `extension/sidepanel/panel.html`: Basic UI for the side panel.
- `extension/sidepanel/panel.js`: Logic to receive and display the selected text.
- `extension/sidepanel/panel.css`: Basic styling for the side panel.

# Implementation Steps
1. **Initialize Project Structure**: Create the `extension` and `extension/sidepanel` directories.
2. **Configure Manifest**: Create `extension/manifest.json` with the following:
    - `manifest_version`: 3
    - `permissions`: `["sidePanel", "contextMenus", "activeTab", "scripting"]`
    - `background`: `{"service_worker": "background.js"}`
    - `side_panel`: `{"default_path": "sidepanel/panel.html"}`
    - `action`: `{"default_title": "Open Side Panel"}`
3. **Implement Background Service Worker**: Create `extension/background.js`:
    - Create a context menu item "Inspect Code Selection" on `runtime.onInstalled`.
    - Handle `contextMenus.onClicked` to open the side panel and send the selected text to it.
4. **Implement Content Script**: Create `extension/content.js`:
    - Listen for `mouseup` events to capture selection (optional for Phase 1, but good for future).
    - Ensure it doesn't conflict with context menu selection.
5. **Develop Side Panel UI**: 
    - Create `extension/sidepanel/panel.html` with a placeholder for the selection.
    - Create `extension/sidepanel/panel.css` for basic layout.
    - Create `extension/sidepanel/panel.js` to listen for messages and update the UI using `textContent`.
6. **Verify Message Flow**: Ensure `PARSE_SELECTION` message type is used to pass raw text to the panel.

# Verification & Testing
1. **Load Extension**: Load the `extension` directory as an unpacked extension in Chrome.
2. **Context Menu Test**: Select text on a page, right-click, and select "Inspect Code Selection".
3. **Side Panel Verification**: Verify that the side panel opens and displays the exact selected text.
4. **Selection Size Check**: (Optional for Phase 1) Verify that large selections are still passed (limit will be enforced in Phase 2).
