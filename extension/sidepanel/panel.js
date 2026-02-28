// sidepanel/panel.js

const selectionElement = document.getElementById("raw-selection");
const statusMessage = document.getElementById("status-message");
const errorContainer = document.getElementById("error-container");
const clearBtn = document.getElementById("clear-btn");
const analysisSection = document.getElementById("analysis-section");

/**
 * Handle incoming messages from the extension background script.
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const { type, payload } = message;

  switch (type) {
    case "PARSE_SELECTION":
      handleParseSelection(payload.code);
      break;
    case "PARSE_SUCCESS":
      handleParseSuccess(payload);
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
  clearAnalysis();
  displayRawSelection(code);
  statusMessage.textContent = "Selection captured.";
}

/**
 * Handle the PARSE_SUCCESS message.
 * @param {object} payload - The AST analysis result.
 */
function handleParseSuccess(payload) {
  statusMessage.textContent = `Analysis complete. Found ${payload.summary.nodeCount} identifiers.`;
  displayAnalysis(payload);
}

/**
 * Handle the PARSE_ERROR message.
 * @param {string} message - The error message.
 */
function handleParseError(message) {
  showError(message);
  selectionElement.textContent = "";
  clearAnalysis();
  statusMessage.textContent = "Error occurred.";
}

/**
 * Clear the UI state.
 */
function clearState() {
  clearErrors();
  clearAnalysis();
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
 * Display the analysis results in the side panel.
 * @param {object} payload - The AST analysis result.
 */
function displayAnalysis(payload) {
  clearAnalysis();

  const header = document.createElement("h2");
  header.textContent = "Identifiers Found";
  analysisSection.appendChild(header);

  const list = document.createElement("ul");
  list.id = "identifier-list";

  // Use a Set to only show unique names for now
  const uniqueNames = [...new Set(payload.identifiers.map(id => id.name))];

  uniqueNames.forEach(name => {
    const item = document.createElement("li");
    item.textContent = name;
    list.appendChild(item);
  });

  analysisSection.appendChild(list);
}

/**
 * Clear analysis display.
 */
function clearAnalysis() {
  while (analysisSection.firstChild) {
    analysisSection.removeChild(analysisSection.firstChild);
  }
}
