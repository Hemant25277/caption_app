let mediaRecorder;
let audioChunks = [];
let socket = null;

chrome.runtime.onMessage.addListener(async (message) => {
    if (message.action === "startRecording") {
        try {
            // Establish WebSocket connection to backend
            socket = new WebSocket('ws://localhost:8000/ws');
            
            socket.onmessage = (event) => {
                const translatedText = event.data;
                // Dispatch the real translated text to the content script
                chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                   if (tabs.length === 0) return;
                   chrome.tabs.sendMessage(tabs[0].id, {
                       action: "newCaption",
                       text: translatedText
                   });
                });
            };

            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    mandatory: {
                        chromeMediaSource: 'tab',
                        chromeMediaSourceId: message.streamId
                    }
                }
            });

            // We need to play the audio back to the user since tab capture mutes it by default
            const audioCtx = new AudioContext();
            const source = audioCtx.createMediaStreamSource(stream);
            source.connect(audioCtx.destination);

            mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            
            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunks.push(event.data);
                }
            };
            
            // Slice every 2 seconds
            mediaRecorder.start(2000);

            // Periodically process chunks
            setInterval(processChunks, 2000);

        } catch (err) {
            console.error("Failed to start recording:", err);
        }
    } else if (message.action === "stopRecording") {
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
            mediaRecorder.stop();
        }
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.close();
        }
    }
});

async function processChunks() {
    if (audioChunks.length === 0) return;
    
    // We grab the last chunk
    const blob = new Blob(audioChunks, { type: 'audio/webm' });
    audioChunks = []; // clear
    
    console.log("Captured audio slice, size:", blob.size);
    
    // Send `blob` to WebSocket API
    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(blob);
    }
}
