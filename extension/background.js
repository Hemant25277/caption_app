let capturingTabId = null;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "startCapture") {
        capturingTabId = message.tabId;
        chrome.storage.local.set({ isCapturing: true, targetTabId: capturingTabId });
        
        // Inject content script to show overlay
        chrome.scripting.executeScript({
            target: { tabId: capturingTabId },
            func: () => { window.postMessage({ type: "LIVESYNC_START" }, "*"); }
        });

        // Setup offscreen document for media recording and stream audio
        setupOffscreenDocument('offscreen.html').then(() => {
            chrome.tabCapture.getMediaStreamId({ targetTabId: capturingTabId }, (streamId) => {
                 chrome.runtime.sendMessage({
                      action: "startRecording",
                      streamId: streamId
                 });
            });
        });

    } else if (message.action === "stopCapture") {
        chrome.storage.local.set({ isCapturing: false });
        chrome.runtime.sendMessage({ action: "stopRecording" });
        
        if (capturingTabId) {
             chrome.scripting.executeScript({
                  target: { tabId: capturingTabId },
                  func: () => { window.postMessage({ type: "LIVESYNC_STOP" }, "*"); }
             });
        }
        capturingTabId = null;
    }
});

async function setupOffscreenDocument(path) {
    const existingContexts = await chrome.runtime.getContexts({
        contextTypes: ['OFFSCREEN_DOCUMENT']
    });
    
    if (existingContexts.length > 0) {
        return;
    }

    await chrome.offscreen.createDocument({
        url: path,
        reasons: ['USER_MEDIA'],
        justification: 'Recording audio for translation'
    });
}
