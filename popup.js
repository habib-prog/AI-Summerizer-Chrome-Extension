// ================= CLICK =================

document.getElementById("summerize").addEventListener("click", () => {
  const result = document.getElementById("result");
  const summaryType = document.getElementById("summary-type").value;

  result.innerHTML = "Checking API Key...";

  chrome.storage.local.get(["geminiApiKey"], (data) => {
    const apiKey = data.geminiApiKey;

    if (!apiKey) {
      result.innerHTML =
        "❌ No API Key found!<br>Please go to <b>Options</b> to set it up.";
      return;
    }

    result.innerHTML = "Extracting text from page...";

    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
      chrome.tabs.sendMessage(
        tab.id,
        { type: "GET_ARTICLE_TEXT" },
        (response) => {
          if (chrome.runtime.lastError || !response?.text) {
            result.innerHTML = "❌ Could not read page text. Try refreshing.";
            return;
          }

          result.innerHTML = "AI is summarizing... ✨";
          summarizeWithGemini(response.text, summaryType, apiKey);
        },
      );
    });
  });
});

// ================= GEMINI =================

async function summarizeWithGemini(text, type, apiKey) {
  const result = document.getElementById("result");

  const prompts = {
    brief: `Give a 5-6 dentence brief, highlight important words or sentences using colors. Use html tags h1 to h6 or p or strong or bold to show important ,`,

    detailed: `Provide a detailed explanation in HTML.
    Use <h3>, <h4>, <p>, <ul>, <li>.
        Bold important terms.
Output ONLY HTML.`,

    bullets: `Create a structured HTML bullet summary.
Start with <h3>Key Highlights</h3>.
Use <ul><li>.
Format: <li><strong>Key Point</strong>: explanation</li>.
Output ONLY HTML.`,
  };

  const safeText = text.slice(0, 8000);

  const apiUrl =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: `${prompts[type]}\n\n${safeText}` }],
          },
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("Gemini API Error:", err);
      result.innerHTML = `❌ API Error (${response.status})`;
      return;
    }

    const data = await response.json();

    let html =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "<p>No summary generated.</p>";

    html = html.replace(/```html|```/gi, "").trim();

    result.innerHTML = html;
  } catch (err) {
    console.error(err);
    result.innerHTML = "❌ Network Error";
  }
}

// ================= COPY =================

document.getElementById("copy-btn").addEventListener("click", () => {
  navigator.clipboard
    .writeText(document.getElementById("result").innerText)
    .then(() => alert("Copied to clipboard!"));
});
