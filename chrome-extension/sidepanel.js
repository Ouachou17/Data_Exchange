
const API_URL =
    "http://localhost:8080/TranslatorProject/api/translator/translate";

// HTML elements
const sourceText = document.getElementById("sourceText");
const translateBtn = document.getElementById("translateBtn");
const copyBtn = document.getElementById("copyBtn");
const result = document.getElementById("result");
const status = document.getElementById("status");

const micBtn = document.getElementById("micBtn");
const speechLanguage = document.getElementById("speechLanguage");
const speakInputBtn = document.getElementById("speakInputBtn");
const speakTranslationBtn = document.getElementById("speakTranslationBtn");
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

async function translateText(autoSpeak = false) {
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
    micBtn.disabled = true;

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

        // Automatically read the translation after voice input.
        if (autoSpeak) {
            speakText(data.translatedText, "ar-MA");
        }

    } catch (error) {
        console.error("Translation error:", error);
        status.textContent = `Error: ${error.message}`;

    } finally {
        translateBtn.disabled = false;
        micBtn.disabled = false;
    }
}

translateBtn.addEventListener("click", () => {
    translateText(false);
});

// 3. Speech recognition

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;
let isListening = false;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
        isListening = true;
        micBtn.textContent = "🎙 Listening...";
        status.textContent = "Listening... Speak now.";
    };

    recognition.onresult = async (event) => {
        const transcript = event.results[0][0].transcript;

        sourceText.value = transcript;

        status.textContent = "Speech recognized. Translating...";

        // Voice-to-voice translation
        await translateText(true);
    };

    recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);

        status.textContent =
            `Speech recognition error: ${event.error}`;
    };

    recognition.onend = () => {
        isListening = false;
        micBtn.textContent = "🎙 Speak & Translate";
    };

} else {
    micBtn.disabled = true;
    micBtn.textContent = "Speech recognition unavailable";

    status.textContent =
        "Your browser does not support speech recognition.";
}

micBtn.addEventListener("click", () => {
    if (!recognition) return;

    if (isListening) {
        recognition.stop();
        return;
    }

    speechSynthesis.cancel();

    recognition.lang = speechLanguage.value;

    try {
        recognition.start();
    } catch (error) {
        status.textContent = "Could not start the microphone.";
        console.error(error);
    }
});

// 4. Text-to-speech

function speakText(text, language) {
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

    utterance.lang = language;
    utterance.rate = 0.9;
    utterance.pitch = 1;

    // Prefer an Arabic voice if one is installed.
    const voices = speechSynthesis.getVoices();

    if (language.startsWith("ar")) {
        const arabicVoice = voices.find(
            voice => voice.lang.toLowerCase() === "ar-ma"
        ) || voices.find(
            voice => voice.lang.toLowerCase().startsWith("ar")
        );

        if (arabicVoice) {
            utterance.voice = arabicVoice;
        }
    } else {
        const matchingVoice = voices.find(
            voice => voice.lang.toLowerCase() === language.toLowerCase()
        );

        if (matchingVoice) {
            utterance.voice = matchingVoice;
        }
    }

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

// Read original text
speakInputBtn.addEventListener("click", () => {
    speakText(sourceText.value, speechLanguage.value);
});

// Read Darija translation
speakTranslationBtn.addEventListener("click", () => {
    speakText(result.textContent, "ar-MA");
});

// Stop audio
stopBtn.addEventListener("click", () => {
    speechSynthesis.cancel();

    if (recognition && isListening) {
        recognition.stop();
    }

    status.textContent = "Audio stopped.";
});

// 5. Copy translation

copyBtn.addEventListener("click", async () => {
    const translatedText = result.textContent.trim();

    if (!translatedText ||
        translatedText === "Your translation will appear here...") {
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
