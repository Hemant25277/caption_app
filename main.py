from fastapi import FastAPI, WebSocket, WebSocketDisconnect
import speech_recognition as sr
from googletrans import Translator
import os
import tempfile
import sys
import subprocess
import imageio_ffmpeg

app = FastAPI()
translator = Translator()
recognizer = sr.Recognizer()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print("WebSocket client connected", flush=True)
    try:
        while True:
            # Receive binary webm chunks from the extension
            data = await websocket.receive_bytes()
            print(f"Received audio chunk: {len(data)} bytes", flush=True)
            
            webm_path = None
            wav_path = None
            try:
                # 1. Save webm to a temporary file
                with tempfile.NamedTemporaryFile(delete=False, suffix=".webm") as f_in:
                    f_in.write(data)
                    webm_path = f_in.name
                
                wav_path = webm_path.replace(".webm", ".wav")

                # 2. Convert to wav using ffmpeg directly (bypassing pydub/ffprobe)
                ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
                result = subprocess.run(
                    [ffmpeg_exe, "-y", "-i", webm_path, "-ac", "1", "-ar", "16000", "-f", "wav", wav_path],
                    check=False, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE
                )
                if result.returncode != 0:
                    print(f"FFmpeg failed with: {result.stderr.decode('utf-8', errors='ignore')}", flush=True)
                    continue

                # 3. Transcribe
                with sr.AudioFile(wav_path) as source:
                    audio_data = recognizer.record(source)
                    
                text = recognizer.recognize_google(audio_data)
                print("✓ Original Text:", text, flush=True)
                
                if text.strip():
                    translated = translator.translate(text, dest='hi')
                    translation = translated.text
                    print("✓ Translated Text:", translation, flush=True)
                    
                    # Send back the translated text
                    await websocket.send_text(translation)
                    
            except sr.UnknownValueError:
                # Send a visual pulse so the user knows the AI is actively crunching chunks
                await websocket.send_text("Listening to video... (No speech detected yet)")
            except Exception as e:
                print(f"Error processing audio chunk: {e}", flush=True)
                await websocket.send_text("Error analyzing chunk.")
            finally:
                # Cleanup temp files
                if webm_path and os.path.exists(webm_path):
                    try:
                        os.remove(webm_path)
                    except:
                        pass
                if wav_path and os.path.exists(wav_path):
                    try:
                        os.remove(wav_path)
                    except:
                        pass
                    
    except WebSocketDisconnect:
        print("WebSocket client disconnected", flush=True)
