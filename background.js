/**
 * BITB Shield - background.js
 * Service Worker for tab management and cross-tab communication.
 */

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "closeTab") {
        if (sender.tab) {
            chrome.tabs.remove(sender.tab.id);
        }
    }
});

// Initialize storage
chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.set({
        protectionEnabled: true,
        stats: {
            totalScans: 0,
            threatsBlocked: 0
        }
    });
});
