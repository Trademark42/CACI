// background.js

const MENU_ID = "inspect-code-selection";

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
    // Open side panel for the current tab
    chrome.sidePanel.open({ tabId: tab.id }).then(() => {
      // Small delay to ensure side panel is ready to receive messages
      setTimeout(() => {
        chrome.runtime.sendMessage({
          type: "PARSE_SELECTION",
          payload: {
            code: info.selectionText
          }
        }).catch(err => {
          console.log("Error sending message to side panel:", err);
          // If the message fails, the side panel might not be fully loaded yet.
          // In a real application, we would use a more robust messaging approach.
        });
      }, 500);
    });
  }
});
