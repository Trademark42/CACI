// background.js
importScripts("parser/babel-bundled.js");

const MENU_ID = "inspect-code-selection";
const MAX_SELECTION_LENGTH = 10000;

// Create context menu on installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: "Inspect Code Selection",
    contexts: ["selection"]
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === MENU_ID) {
    const selection = info.selectionText || "";

    // Open side panel for the current tab
    chrome.sidePanel.open({ tabId: tab.id }).then(() => {
      // Small delay to ensure side panel is ready to receive messages
      setTimeout(() => {
        if (!selection.trim()) {
          sendMessageToPanel("PARSE_ERROR", { message: "No code selected." });
        } else if (selection.length > MAX_SELECTION_LENGTH) {
          sendMessageToPanel("PARSE_ERROR", { message: "Selection exceeds 10,000 character limit." });
        } else {
          // Send raw selection first to indicate start
          sendMessageToPanel("PARSE_SELECTION", { code: selection });
          
          // Perform AST analysis
          analyzeCode(selection);
        }
      }, 500);
    });
  }
});

/**
 * Parses the code and extracts basic metadata.
 * @param {string} code 
 */
function analyzeCode(code) {
  try {
    const ast = BabelParser.parse(code, {
      sourceType: "module",
      plugins: ["jsx"]
    });

    const identifiers = [];
    
    // Use BabelTraverse to find identifiers
    // Since BabelTraverse is bundled, it's globally available
    BabelTraverse.default(ast, {
      Identifier(path) {
        identifiers.push({
          name: path.node.name,
          type: "Identifier",
          loc: path.node.loc,
          start: path.node.start,
          end: path.node.end
        });
      }
    });

    sendMessageToPanel("PARSE_SUCCESS", {
      identifiers: identifiers,
      // Minimal AST summary for display
      summary: {
        nodeCount: identifiers.length
      }
    });

  } catch (err) {
    console.error("Babel Parsing Error:", err);
    sendMessageToPanel("PARSE_ERROR", { 
      message: `Parser error: ${err.message}` 
    });
  }
}

/**
 * Utility to send a message to the side panel.
 * @param {string} type - Message type (from the contract).
 * @param {object} payload - Message data.
 */
function sendMessageToPanel(type, payload) {
  chrome.runtime.sendMessage({ type, payload }).catch(err => {
    console.log(`Error sending ${type} to side panel:`, err);
  });
}
