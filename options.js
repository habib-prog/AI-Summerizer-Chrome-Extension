document.addEventListener("DOMContentLoaded", () => {
  const apiKeyInput = document.getElementById("api-key");
  const saveBtn = document.getElementById("save-btn");
  const successMsg = document.getElementById("success-msg");

  chrome.storage.local.get(["geminiApiKey"], (result) => {
    if (result.geminiApiKey) {
      apiKeyInput.value = result.geminiApiKey;
    }
  });

  saveBtn.addEventListener("click", () => {
    const apiKey = apiKeyInput.value.trim();

    if (!apiKey) {
      alert("Please enter a valid API Key!");
      return;
    }

    //  chrome.storage.local e data send
    chrome.storage.local.set({ geminiApiKey: apiKey }, () => {
      // succ msg
      successMsg.style.display = "block";

      // hide
      setTimeout(() => {
        successMsg.style.display = "none";
      }, 3000);
    });
  });
});
