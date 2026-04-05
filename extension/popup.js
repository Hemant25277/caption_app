document.addEventListener('DOMContentLoaded', () => {
    const toggleBtn = document.getElementById('toggleBtn');
    const statusEl = document.getElementById('status');

    // Retrieve state from storage
    chrome.storage.local.get(['isCapturing'], (result) => {
        if (result.isCapturing) {
            setStopState();
        } else {
            setStartState();
        }
    });

    toggleBtn.addEventListener('click', () => {
        chrome.storage.local.get(['isCapturing', 'targetTabId'], (result) => {
            if (result.isCapturing) {
                // Stop capturing
                chrome.runtime.sendMessage({ action: "stopCapture" });
                setStartState();
            } else {
                // Start capturing
                chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                    if (tabs.length === 0) return;
                    const activeTab = tabs[0];
                    chrome.runtime.sendMessage({ action: "startCapture", tabId: activeTab.id });
                    setStopState();
                });
            }
        });
    });

    function setStartState() {
        toggleBtn.textContent = 'Start Translating';
        toggleBtn.className = 'btn';
        statusEl.textContent = 'Ready to capture audio.';
    }

    function setStopState() {
        toggleBtn.textContent = 'Stop Translating';
        toggleBtn.className = 'btn stop';
        statusEl.textContent = 'Capturing live audio...';
    }
});
