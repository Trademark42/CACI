// sidepanel/panel.js

const selectionElement = document.getElementById("raw-selection");
const statusMessage = document.getElementById("status-message");
const errorContainer = document.getElementById("error-container");
const clearBtn = document.getElementById("clear-btn");
const analysisSection = document.getElementById("analysis-section");
const metadataSection = document.getElementById("metadata-section");
const metadataDetails = document.getElementById("metadata-details");

// Metadata elements
const metaType = document.getElementById("meta-type");
const metaName = document.getElementById("meta-name");
const metaPosition = document.getElementById("meta-position");
const metaInferredType = document.getElementById("meta-inferred-type");
const metaBinding = document.getElementById("meta-binding");
const metaKind = document.getElementById("meta-kind");
const metaScopeClass = document.getElementById("meta-scope-class");
const metaScopeDepth = document.getElementById("meta-scope-depth");

let currentCode = "";
let currentIdentifiers = [];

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
  currentCode = code;
  clearErrors();
  clearAnalysis();
  clearMetadata();
  displayRawSelection(code);
  statusMessage.textContent = "Selection captured. Parsing...";
}

/**
 * Handle the PARSE_SUCCESS message.
 * @param {object} payload - The AST analysis result.
 */
function handleParseSuccess(payload) {
  try {
    currentIdentifiers = payload.identifiers;
    statusMessage.textContent = `Analysis complete. Found ${payload.summary.nodeCount} identifiers.`;
    renderTokenizedCode(currentCode, currentIdentifiers);
    displayAnalysis(payload);
  } catch (err) {
    console.error("Error handling PARSE_SUCCESS:", err);
    statusMessage.textContent = "Error rendering analysis.";
    showError("An error occurred while displaying the analysis results.");
  }
}

/**
 * Handle the PARSE_ERROR message.
 * @param {string} message - The error message.
 */
function handleParseError(message) {
  clearState(); // Strict cleanup
  showError(message);
  statusMessage.textContent = "Error occurred.";
}

/**
 * Clear the UI state.
 */
function clearState() {
  currentCode = "";
  currentIdentifiers = [];
  clearErrors();
  clearAnalysis();
  clearMetadata();
  selectionElement.textContent = "";
  statusMessage.textContent = "Select code and right-click to inspect.";
}

/**
 * Display the raw selected text in the side panel.
 * @param {string} code - The selected code string.
 */
function displayRawSelection(code) {
  try {
    selectionElement.textContent = code || "";
  } catch (err) {
    console.error("Error displaying raw selection:", err);
  }
}

/**
 * Renders the code as a series of text nodes and interactive spans for identifiers.
 * @param {string} code - The raw code string.
 * @param {Array} identifiers - Array of identifier metadata with start/end offsets.
 */
function renderTokenizedCode(code, identifiers) {
  try {
    // Clear the pre element
    while (selectionElement.firstChild) {
      selectionElement.removeChild(selectionElement.firstChild);
    }

    if (!code) return;

    // Sort identifiers by start offset to process them sequentially
    const sortedIds = [...identifiers].sort((a, b) => a.start - b.start);

    let lastIndex = 0;

    sortedIds.forEach((id, index) => {
      // Basic bounds check to prevent overlaps or out of bounds
      if (id.start < lastIndex) return;
      if (id.end > code.length) return;

      // If there's non-identifier text before this identifier, add it as a text node
      if (id.start > lastIndex) {
        const text = code.substring(lastIndex, id.start);
        selectionElement.appendChild(document.createTextNode(text));
      }

      // Create the interactive span for the identifier
      const span = document.createElement("span");
      span.className = "token-identifier";
      span.textContent = code.substring(id.start, id.end);
      span.dataset.idIndex = index;
      
      span.addEventListener("click", (e) => {
        e.stopPropagation();
        handleTokenClick(span, id);
      });

      selectionElement.appendChild(span);
      lastIndex = id.end;
    });

    // Add any remaining text after the last identifier
    if (lastIndex < code.length) {
      const remainingText = code.substring(lastIndex);
      selectionElement.appendChild(document.createTextNode(remainingText));
    }
  } catch (err) {
    console.error("Error in renderTokenizedCode:", err);
    displayRawSelection(code); // Fallback to raw text
    throw err;
  }
}

/**
 * Handle clicking on a token.
 * @param {HTMLElement} span - The clicked span element.
 * @param {object} idData - The metadata for this identifier.
 */
function handleTokenClick(span, idData) {
  try {
    // Clear previous active highlight
    const activeTokens = selectionElement.querySelectorAll(".token-identifier.active");
    activeTokens.forEach(token => token.classList.remove("active"));

    // Highlight the current token
    span.classList.add("active");

    // Display metadata
    displayTokenMetadata(idData);
  } catch (err) {
    console.error("Error in handleTokenClick:", err);
  }
}

/**
 * Populate the metadata section with token details.
 * @param {object} idData - Metadata for the identifier.
 */
function displayTokenMetadata(idData) {
  try {
    metaType.textContent = idData.type || "unknown";
    metaName.textContent = idData.name || "unknown";
    
    if (idData.loc && idData.loc.start) {
      const line = idData.loc.start.line;
      const column = idData.loc.start.column;
      metaPosition.textContent = `Line ${line}, Column ${column}`;
    } else {
      metaPosition.textContent = "unknown";
    }

    // Populate scope metadata
    if (idData.metadata) {
      metaInferredType.textContent = idData.metadata.inferredType || "unknown";
      metaBinding.textContent = idData.metadata.binding || "unknown";
      metaKind.textContent = idData.metadata.kind || "unknown";
      metaScopeClass.textContent = idData.metadata.scopeClass || "unknown";
      metaScopeDepth.textContent = idData.metadata.scopeDepth !== undefined ? idData.metadata.scopeDepth : "unknown";
    }

    metadataSection.classList.remove("hidden");
    metadataDetails.open = true; // Auto-expand on click
  } catch (err) {
    console.error("Error in displayTokenMetadata:", err);
    clearMetadata();
  }
}

/**
 * Clear the metadata display.
 */
function clearMetadata() {
  metaType.textContent = "";
  metaName.textContent = "";
  metaPosition.textContent = "";
  metaInferredType.textContent = "";
  metaBinding.textContent = "";
  metaKind.textContent = "";
  metaScopeClass.textContent = "";
  metaScopeDepth.textContent = "";
  metadataSection.classList.add("hidden");
  metadataDetails.open = false;
}

/**
 * Display the analysis results in the side panel.
 * @param {object} payload - The AST analysis result.
 */
function displayAnalysis(payload) {
  try {
    clearAnalysis();

    if (!payload.identifiers || payload.identifiers.length === 0) return;

    // No need to create a header here as it's in the <summary> now
    const list = document.createElement("ul");
    list.id = "identifier-list";

    // Unique names for summary
    const uniqueNames = [...new Set(payload.identifiers.map(id => id.name))];

    uniqueNames.forEach(name => {
      const item = document.createElement("li");
      item.textContent = name;
      list.appendChild(item);
    });

    analysisSection.appendChild(list);
  } catch (err) {
    console.error("Error in displayAnalysis:", err);
  }
}

/**
 * Clear analysis display.
 */
function clearAnalysis() {
  while (analysisSection.firstChild) {
    analysisSection.removeChild(analysisSection.firstChild);
  }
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

// Clear metadata when clicking elsewhere in the raw-selection area
selectionElement.addEventListener("click", () => {
  const activeTokens = selectionElement.querySelectorAll(".token-identifier.active");
  activeTokens.forEach(token => token.classList.remove("active"));
  clearMetadata();
});
