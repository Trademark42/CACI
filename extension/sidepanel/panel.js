// sidepanel/panel.js

const selectionElement = document.getElementById("raw-selection");
const statusMessage = document.getElementById("status-message");
const errorContainer = document.getElementById("error-container");
const clearBtn = document.getElementById("clear-btn");

/**
 * Handle incoming messages from the extension background script.
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const { type, payload } = message;

  switch (type) {
    case "PARSE_SELECTION":
      handleParseSelection(payload.code);
      break;
    case "PARSE_ERROR":
      handleParseError(payload.message);
      break;
    case "CLEAR_STATE":
      clearState();
      break;
    default:
      console.warn("Unknown message type:", type);
  }
});

/**
 * Handle the PARSE_SELECTION message.
 * @param {string} code - The selected code string.
 */
function handleParseSelection(code) {
  clearErrors();
  displayRawSelection(code);
  statusMessage.textContent = "Selection captured.";
}

/**
 * Handle the PARSE_ERROR message.
 * @param {string} message - The error message.
 */
function handleParseError(message) {
  showError(message);
  selectionElement.textContent = "";
  statusMessage.textContent = "Error occurred.";
}

/**
 * Clear the UI state.
 */
function clearState() {
  clearErrors();
  selectionElement.textContent = "";
  statusMessage.textContent = "Select code and right-click to inspect.";
}

/**
 * Display the raw selected text in the side panel.
 * @param {string} code - The selected code string.
 */
function displayRawSelection(code) {
  selectionElement.textContent = code || "";
}

/**
 * Show error message in the error container.
 * @param {string} message - The error message.
 */
function showError(message) {
  errorContainer.textContent = message;
  errorContainer.classList.remove("hidden");
}

/**
 * Clear all error messages and hide the container.
 */
function clearErrors() {
  errorContainer.textContent = "";
  errorContainer.classList.add("hidden");
}

// Event listener for the "Clear" button
clearBtn.addEventListener("click", () => {
  clearState();
});
