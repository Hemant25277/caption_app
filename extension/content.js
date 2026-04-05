let overlayDiv = null;

function createOverlay() {
    if (overlayDiv) return;
    
    overlayDiv = document.createElement('div');
    overlayDiv.id = 'livesync-overlay';
    
    const captionText = document.createElement('span');
    captionText.id = 'livesync-text';
    captionText.innerText = "Listening for audio...";
    
    overlayDiv.appendChild(captionText);
    document.body.appendChild(overlayDiv);

    // Double click listener to pause video and explain word
    captionText.addEventListener('dblclick', (e) => {
        // Find video element on page and pause it
        const video = document.querySelector('video');
        if (video) {
            video.pause();
            
            // Extract the word from selection (simulated for now)
            const selection = window.getSelection().toString();
            const wordToExplain = selection ? selection : "highlighted word";
            
            alert("Video Paused!\n\nAI Chatbot: The meaning of '" + wordToExplain + "' is Context-dependent...");
        }
    });

    // Hover tooltip (simple micro-animation and interaction hook)
    captionText.title = "Double-click a word to pause video and see its meaning";
}

function removeOverlay() {
    if (overlayDiv) {
        overlayDiv.remove();
        overlayDiv = null;
    }
}

// Listen for messages from background/offscreen
chrome.runtime.onMessage.addListener((message) => {
    if (message.action === "newCaption" && overlayDiv) {
        const textElement = document.getElementById('livesync-text');
        if (textElement) {
             textElement.innerText = message.text;
        }
    }
});

// Listen for messages injected by background script
window.addEventListener('message', (event) => {
    if (event.data.type === "LIVESYNC_START") {
        createOverlay();
    } else if (event.data.type === "LIVESYNC_STOP") {
        removeOverlay();
    }
});
