
function sendSelectedText() {
    const selectedText = window.getSelection()?.toString().trim();

    if (selectedText) {
        chrome.runtime.sendMessage({
            action: "textSelected",
            text: selectedText
        }).catch(() => {});
    }
}

// Detect selection with mouse.
document.addEventListener("mouseup", () => {
    sendSelectedText();
});

// Detect selection with keyboard.
document.addEventListener("keyup", (event) => {
    if (event.shiftKey || event.key.startsWith("Arrow")) {
        sendSelectedText();
    }
});
