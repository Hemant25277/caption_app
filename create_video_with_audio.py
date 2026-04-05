import os
from gtts import gTTS
from moviepy import ColorClip, AudioFileClip

print("Creating test video with speech...")

# Create text-to-speech audio
text = "Hello, this is a test for speech recognition. The quick brown fox jumps over the lazy dog."
tts = gTTS(text, lang='en', slow=False)
audio_path = "test_audio.mp3"
tts.save(audio_path)

print("Creating video with audio...")

# Create a simple white video (duration will match audio)
audio = AudioFileClip(audio_path)
duration = audio.duration

clip = ColorClip(size=(640, 480), color=(255, 255, 255), duration=duration)
video = clip.with_audio(audio)

# Write the video file
video.write_videofile("sample.mp4", fps=24)

print("✓ Test video with speech created as 'sample.mp4'")

# Cleanup
if os.path.exists(audio_path):
    os.remove(audio_path)
video.close()
audio.close()