
const MENU_ID = "translate-to-darija";

// Register the context menu.
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: MENU_ID,
        title: "Translate to Moroccan Darija",
        contexts: ["selection"]
    });
});

// Receive automatically selected text.
chrome.runtime.onMessage.addListener((message) => {
    if (message.action === "textSelected" && message.text) {
        chrome.storage.local.set({
            selectedText: message.text
        });
    }
});

// Handle right-click selection.
chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId !== MENU_ID || !tab?.windowId) {
        return;
    }

    const selectedText = info.selectionText?.trim();

    if (!selectedText) {
        return;
    }

    chrome.sidePanel.open({
        windowId: tab.windowId
    }).then(() => {
        return chrome.storage.local.set({
            selectedText: selectedText
        });
    }).catch(error => {
        console.error("Side panel error:", error);
    });
});

// Open the side panel from the extension icon.
chrome.action.onClicked.addListener((tab) => {
    if (tab.windowId !== undefined) {
        chrome.sidePanel.open({
            windowId: tab.windowId
        }).catch(error => {
            console.error("Side panel error:", error);
        });
    }
});
