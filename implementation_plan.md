# Advanced Live Translation App

This plan lays out the architecture and roadmap for building your advanced real-time AI context-aware translation app. Given the complexity and scale of the requested features, this is a multi-phase, commercial-grade product.

## User Review Required

> [!IMPORTANT]
> **Platform Choice: Browser Extension vs. Desktop App**
> You mentioned the app needs to "overlay other apps," but also that it needs to "pause the video" when a user double-clicks a word. 
> 
> *   **Option 1: Browser Extension (Recommended for V1)**: Best for translating videos on Netflix, YouTube, X, etc. It can easily capture tab audio, overlay captions securely on the web page, and **pause the video** by controlling the page's HTML5 video player.
> *   **Option 2: Desktop App (Electron/Python)**: Can overlay a transparent window over *any* application on your computer and capture system audio. However, it is **almost impossible** to universally "pause" a video playing in a random desktop app like a native Netflix or Spotify client. 
> 
> **Are you okay starting with a Browser Extension, or do you strictly need a system-wide Desktop application?**

> [!WARNING]
> **AI Latency & Processing**
> Processing 1-2 second chunks of audio in real-time and translating it with high contextual accuracy requires immense computational power. We will likely need to stream the *audio* (not the video) to an optimized backend Server equipped with low-latency LLMs (like Groq) or optimized speech-to-text engines (like Whisper API / Deepgram). Doing this entirely offline on the user's local machine is possible, but will require the user to have a very powerful PC. 
> **Are we building a cloud-backed AI solution (data-saving but requires internet) or a fully offline solution?**

## System Architecture

We propose a distributed architecture relying on modern web and AI technologies:

### Component 1: The Client (Browser Extension)
- **Tech Stack**: React + Vite (Web Extension V3) + Tailwind CSS + Framer Motion (for smooth micro-animations).
- **Audio Capture**: `chrome.tabCapture` API to instantly get the audio feed of the current web page.
- **Overlay Injection**: Injecting a shadow DOM into the host website to display the captions. Double-clicking a word captures the click, pauses the underlying `<video>` element, and spawns the Chatbot side-panel.
- **Micro-batching**: Collects 1-2 secs of audio arrays and streams them via WebSockets to the Backend.

### Component 2: The UI / Main Dashboard
- **Tech Stack**: Next.js (React) + Supabase (Auth + Database).
- **Features**: 
    - Google OAuth Login.
    - User Preferences (Target language, UI Colors, Caption Styling).
    - Crowdsourced Community Space (Voting on translation snippets).

### Component 3: The AI Backend & Translation Engine
- **Tech Stack**: Python (FastAPI/WebSockets) + AI APIs.
- **Pipeline**:
    1. **Real-time Transcription**: Whisper-based engine (e.g., Deepgram or local Whisper chunking) to convert speech-to-text in < 500ms.
    2. **Contextual Translation**: Send the new chunk + *previous context* to a fast LLM (like Gemini 1.5 Flash or Claude 3.5 Haiku) tuned with a system prompt to output natural, context-aware translations.
    3. **Dictionary/RAG**: When a user double-clicks, the backend fetches the exact definition and usage of the word using the LLM agent.

## Implementation Roadmap

### Phase 1: Core Extractor & Transcription
*   Set up the Extension boilerplate (React + Vite).
*   Implement tab audio recording (`MediaRecorder`) that slices chunks of exactly 1-2 seconds.
*   Establish WebSocket connection to our Python backend to receive the audio buffer natively, extract transcripts.

### Phase 2: AI Translation & Subtitle Overlay
*   Pipe transcriptions to an LLM context window.
*   Build the floating overlay UI using glassmorphism designs.
*   Inject the overlay dynamically on active tabs, tracking video element positions.

### Phase 3: Interactivity (Chatbot & Pause)
*   Make captions clickable.
*   Inject a script that intercepts double clicks on captions, seeks the underlying `<video>` element, and fires `video.pause()`.
*   Slide in the AI assistant sidebar to explain the specific highlighted word contextually.

### Phase 4: User Accounts & Crowdsourcing
*   Setup Next.js Web App with Google Auth.
*   Create a database (PostgreSQL/Supabase) schema for: `Users`, `Translations`, `Suggestions`, `Votes`.
*   Link extension overlay to allow tagging sentences and submitting them to the Suggestions database.

## Open Questions

1. Which LLM provider would you like to use for the AI Engine (Gemini, OpenAI, Groq for max speed)?
2. Do you have a preferred database/auth provider, or should I use Supabase to move fast?
3. What is the very first thing you'd like me to start on? (I recommend setting up the foundational Browser Extension and audio capture testing).
