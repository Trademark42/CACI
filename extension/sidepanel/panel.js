// sidepanel/panel.js

const selectionElement = document.getElementById("raw-selection");
const statusMessage = document.getElementById("status-message");

/**
 * Handle incoming messages from the extension background script.
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "PARSE_SELECTION") {
    displayRawSelection(message.payload.code);
  }
});

/**
 * Display the raw selected text in the side panel.
 * Uses textContent for safety to prevent XSS.
 * @param {string} code - The selected code string.
 */
function displayRawSelection(code) {
  if (code) {
    selectionElement.textContent = code;
    statusMessage.textContent = "Selection captured.";
  } else {
    selectionElement.textContent = "";
    statusMessage.textContent = "No code selected.";
  }
}

// Check for initial data if needed (e.g., if side panel was already open)
// In a more complex extension, we'd use storage or state management.
