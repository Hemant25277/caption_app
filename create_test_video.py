import os
from moviepy.editor import ImageClip, AudioFileClip
from gtts import gTTS
import numpy as np

print("Creating test video with speech audio...")

# Create text-to-speech audio
text = "Hello, this is a test video for speech recognition. The quick brown fox jumps over the lazy dog."
tts = gTTS(text, lang='en', slow=False)
tts.save("temp_audio.mp3")

print("Converting audio format...")
# Convert mp3 to wav for Whisper
os.system("ffmpeg -i temp_audio.mp3 -q:a 9 -n temp_audio.wav > nul 2>&1")

print("Creating video with audio...")

# Create a simple image (white background)
duration = 6
clip = ImageClip(np.ones((480, 640, 3), dtype='uint8') * 255).set_duration(duration)

# Add audio to the clip
audio = AudioFileClip("temp_audio.wav")
video = clip.set_audio(audio)

# Write the video file
video.write_videofile("sample.mp4", fps=24, verbose=False, logger=None)

print("✓ Test video created as 'sample.mp4'")

# Cleanup
if os.path.exists("temp_audio.mp3"):
    os.remove("temp_audio.mp3")
if os.path.exists("temp_audio.wav"):
    os.remove("temp_audio.wav")
video.close()
audio.close()
