
const API_URL =
    "http://localhost:8080/TranslatorProject/api/translator/translate";

// HTML elements
const sourceText = document.getElementById("sourceText");
const translateBtn = document.getElementById("translateBtn");
const copyBtn = document.getElementById("copyBtn");
const result = document.getElementById("result");
const status = document.getElementById("status");

const speakInputBtn = document.getElementById("speakInputBtn");
const stopBtn = document.getElementById("stopBtn");

// 1. Load selected webpage text

async function loadSelectedText() {

    const data = await chrome.storage.local.get("selectedText");

    if (data.selectedText) {
        sourceText.value = data.selectedText;

        await chrome.storage.local.remove("selectedText");
    }

}

loadSelectedText();

chrome.storage.onChanged.addListener((changes, area) => {

    if (area === "local" && changes.selectedText?.newValue) {

        sourceText.value = changes.selectedText.newValue;

        chrome.storage.local.remove("selectedText");

    }

});

// 2. Translation function

async function translateText() {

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

}

translateBtn.addEventListener("click", translateText);

// 3. Text-to-speech: Read original input

function speakText(text) {

    if (!text || !text.trim()) {

        status.textContent = "There is no text to read.";

        return;

    }

    if (!("speechSynthesis" in window)) {

        status.textContent =
            "Text-to-speech is not supported by this browser.";

        return;

    }

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang = navigator.language;
    utterance.rate = 0.9;
    utterance.pitch = 1;

    utterance.onstart = () => {
        status.textContent = "Playing audio...";
    };

    utterance.onend = () => {
        status.textContent = "Audio playback finished.";
    };

    utterance.onerror = (event) => {
        status.textContent = `Audio error: ${event.error}`;
    };

    speechSynthesis.speak(utterance);

}

speakInputBtn.addEventListener("click", () => {

    speakText(sourceText.value);

});

// 4. Stop audio

stopBtn.addEventListener("click", () => {

    speechSynthesis.cancel();

    status.textContent = "Audio stopped.";

});

// 5. Copy translation

copyBtn.addEventListener("click", async () => {

    const translatedText = result.textContent.trim();

    if (
        !translatedText ||
        translatedText === "Your translation will appear here..."
    ) {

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
