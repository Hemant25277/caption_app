import os
from moviepy import ColorClip
import numpy as np

print("Creating a simple test video...")

# Create a 5-second white video
clip = ColorClip(size=(640, 480), color=(255, 255, 255), duration=5)

# Write the video file
clip.write_videofile("sample.mp4", fps=24)

print("✓ Test video 'sample.mp4' created successfully!")
clip.close()