
const API_URL = "http://localhost:8080/TranslatorProject/api/translator/translate";

const sourceText = document.getElementById("sourceText");
const translateBtn = document.getElementById("translateBtn");
const copyBtn = document.getElementById("copyBtn");
const result = document.getElementById("result");
const status = document.getElementById("status");

// Load the most recently selected text.
async function loadSelectedText() {
    const data = await chrome.storage.local.get("selectedText");

    if (data.selectedText) {
        sourceText.value = data.selectedText;
        await chrome.storage.local.remove("selectedText");
    }
}

// Receive newly selected text automatically.
chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.selectedText?.newValue) {
        sourceText.value = changes.selectedText.newValue;

        chrome.storage.local.remove("selectedText");
    }
});

loadSelectedText();

// Translate text using the Java REST API.
translateBtn.addEventListener("click", async () => {
    const text = sourceText.value.trim();

    if (!text) {
        status.textContent = "Please enter some text first.";
        return;
    }

    const username = prompt("Enter your API username:");

    if (!username) return;

    const password = prompt("Enter your API password:");

    if (!password) return;

    translateBtn.disabled = true;
    status.textContent = "Translating...";
    result.textContent = "";

    try {
        const credentials = btoa(`${username}:${password}`);

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Basic ${credentials}`
            },
            body: JSON.stringify({ text })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || `HTTP error: ${response.status}`
            );
        }

        result.textContent = data.translatedText;
        status.textContent = "Translation completed successfully.";

    } catch (error) {
        console.error("Translation error:", error);
        status.textContent = `Error: ${error.message}`;

    } finally {
        translateBtn.disabled = false;
    }
});

// Copy the translation.
copyBtn.addEventListener("click", async () => {
    const translatedText = result.textContent.trim();

    if (!translatedText) {
        status.textContent = "There is no translation to copy.";
        return;
    }

    try {
        await navigator.clipboard.writeText(translatedText);
        status.textContent = "Translation copied!";

    } catch (error) {
        status.textContent = "Could not copy the translation.";
    }
});
