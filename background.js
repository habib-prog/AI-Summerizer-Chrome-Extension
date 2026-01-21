chrome.runtime.onInstalled.addListener((details) => {
  chrome.storage.local.get(["geminiApiKey"], (result) => {
    if (!result.geminiApiKey) {
      chrome.tabs.create({ url: "options.html" });
    }
  });
});
