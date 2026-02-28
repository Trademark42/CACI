// background.js
importScripts("parser/babel-bundled.js");

const MENU_ID = "inspect-code-selection";
const MAX_SELECTION_LENGTH = 10000;
const CACHE_SIZE_LIMIT = 50;

// Simple selection cache to store analysis results
const selectionCache = new Map();

// Create context menu on installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: "Inspect Code Selection",
      contexts: ["selection"]
    });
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
        const trimmedSelection = selection.trim();
        if (!trimmedSelection) {
          sendMessageToPanel("PARSE_ERROR", { message: "No code selected." });
          return;
        }

        if (selection.length > MAX_SELECTION_LENGTH) {
          sendMessageToPanel("PARSE_ERROR", { message: "Selection exceeds 10,000 character limit." });
          return;
        }

        // Send raw selection first to indicate start
        sendMessageToPanel("PARSE_SELECTION", { code: selection });
        
        // Check cache
        if (selectionCache.has(trimmedSelection)) {
          sendMessageToPanel("PARSE_SUCCESS", selectionCache.get(trimmedSelection));
          return;
        }

        // Perform AST analysis
        analyzeCode(selection);
      }, 500);
    });
  }
});

/**
 * Infers the basic type of an expression node.
 * @param {object} path - Babel path.
 * @returns {string} - Inferred type name.
 */
function inferType(path) {
  try {
    if (!path || !path.node) return "unknown";

    if (path.isStringLiteral()) return "string";
    if (path.isNumericLiteral()) return "number";
    if (path.isBooleanLiteral()) return "boolean";
    if (path.isNullLiteral()) return "null";
    if (path.isArrayExpression()) return "array";
    if (path.isObjectExpression()) return "object";
    if (path.isFunctionExpression() || path.isArrowFunctionExpression() || path.isFunctionDeclaration()) return "function";
    if (path.isNewExpression()) return "instance";
    
    return "unknown";
  } catch (err) {
    console.error("Type inference error:", err);
    return "unknown";
  }
}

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
        try {
          // Determine if it's a declaration (binding) or a reference
          const isDeclaration = path.isBindingIdentifier();
          const isReference = path.isReferencedIdentifier();

          // Get binding info
          const binding = path.scope.getBinding(path.node.name);
          
          // Calculate scope depth
          let depth = 0;
          let currentScope = path.scope;
          while (currentScope.parent) {
            depth++;
            currentScope = currentScope.parent;
          }

          // Determine scope classification
          let scopeClass = "global";
          if (path.scope.path.isFunction()) {
            scopeClass = "function";
          } else if (path.scope.path.isBlockStatement() || path.scope.path.isFor()) {
            scopeClass = "block";
          } else if (path.scope.path.isCatchClause()) {
            scopeClass = "catch";
          }

          // Check if it's a parameter
          if (binding && binding.kind === "param") {
            scopeClass = "parameter";
          }

          // --- Type Inference ---
          let inferredType = "unknown";
          if (binding) {
            if (binding.path.isVariableDeclarator()) {
              inferredType = inferType(binding.path.get("init"));
            } else if (binding.path.isFunctionDeclaration()) {
              inferredType = "function";
            } else if (binding.path.isClassDeclaration()) {
              inferredType = "class";
            } else if (binding.kind === "param") {
              inferredType = "unknown (parameter)";
            }
          }

          identifiers.push({
            name: path.node.name,
            type: "Identifier",
            loc: path.node.loc,
            start: path.node.start,
            end: path.node.end,
            metadata: {
              binding: isDeclaration ? "Declaration" : (isReference ? "Reference" : "Other"),
              kind: binding ? binding.kind : "unknown",
              scopeClass: scopeClass,
              scopeDepth: depth,
              inferredType: inferredType
            }
          });
        } catch (innerErr) {
          console.error("Error processing identifier:", path.node.name, innerErr);
        }
      }
    });

    const result = {
      identifiers: identifiers,
      // Minimal AST summary for display
      summary: {
        nodeCount: identifiers.length
      }
    };

    // Store in cache with eviction strategy
    const trimmedCode = code.trim();
    if (selectionCache.size >= CACHE_SIZE_LIMIT) {
      const firstKey = selectionCache.keys().next().value;
      selectionCache.delete(firstKey);
    }
    selectionCache.set(trimmedCode, result);

    sendMessageToPanel("PARSE_SUCCESS", result);

  } catch (err) {
    console.error("Babel Parsing Error:", err);
    sendMessageToPanel("PARSE_ERROR", { 
      message: `Parser error: ${err.message}` 
    });
  }
}

// Handle keyboard shortcut commands
chrome.commands.onCommand.addListener((command) => {
  if (command === "open-inspector") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.sidePanel.open({ tabId: tabs[0].id }).catch(err => {
          console.error("Error opening side panel via command:", err);
        });
      }
    });
  }
});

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
