# HURRY AI — Android + Windows source repository

HURRY is a personal AI assistant with an Android companion, Windows desktop shell, and a self-hosted Node.js backend. This repository is intended to be pushed to a new GitHub repository.

## Included working foundations

- Android chat UI (Kotlin + Jetpack Compose), Hindi/English speech input via Android speech recognizer, text-to-speech replies.
- Android wake-phrase engine integration using Sherpa-ONNX keyword spotting. The GitHub Actions workflow prepares the model assets during build.
- Android quick actions through explicit Android intents: open supported apps/settings/camera, open a URL, set an alarm, and open the dialer for a user-reviewed call.
- Windows desktop app (Electron) with chat, voice input, app launching through an allowlist, task workspace, and device-sync settings.
- Windows wake phrase listener using the built-in Web Speech API while the HURRY desktop window is open and microphone permission is granted. It is not a hidden background service and may require internet / supported speech services.
- User-triggered Windows screen capture with a save dialog, followed by optional Gemini screen analysis through the private backend.
- Node.js backend with authenticated chat, phone/PC conversation sync, persistent tasks, basic memory retrieval, MCP server registration and explicitly confirmed tool calls.
- GitHub Actions workflows to build the Android APK and Windows NSIS installer.

## Important capability boundaries

This is a usable development foundation, not a claim that every feature shown in an external demo video has been reproduced. The supplied MP4 in the working session could not be decoded (`moov atom not found`), so its contents could not be independently inspected.

The following are not implemented as production-ready features in this repository:
- biometric voice identity enrollment / Voice Guardian;
- silent always-on microphone listening after Android app is closed (Android requires a foreground service and visible notification for sustained microphone use on modern versions);
- autonomous agents that can freely plan and execute arbitrary PC workflows;
- full remote phone-call audio relay between Windows and Android (the Android action opens the dialer for user confirmation);
- continuous screen recording or unattended screen awareness;
- full MCP lifecycle/session transport and sandboxed plugin marketplace;
- production vector-embedding semantic memory.

Screen capture is explicit and user initiated. PC app launching is allowlisted. MCP tool calls require an explicit confirmation flag. HURRY must not be treated as a replacement for user review of consequential actions.

## Build from GitHub

1. Create a new GitHub repository and upload/push the contents of this folder (the `.github` folder must be included).
2. Push to the `main` branch.
3. Open **Actions** in GitHub.
4. Run **Build HURRY Android APK** and **Build HURRY Windows Desktop**.
5. Download the artifacts from the completed workflow run:
   - `HURRY-Android-APK`
   - `HURRY-Windows-Installer`

The Android workflow has no APK-size ceiling.

## Backend deployment

1. Deploy the `backend/` folder to a Node.js 20+ host with persistent disk.
2. Set `HURRY_SYNC_TOKEN` to a long random secret.
3. Set `HURRY_DATA_DIR` to a persistent writable directory.
4. For cloud AI, set `AI_PROVIDER=gemini` and `GEMINI_API_KEY`. Optionally set `GEMINI_MODEL` and `GEMINI_VISION_MODEL`.
5. Start with `npm install` then `npm start` from `backend/`.

The backend exposes `/health`. All personal endpoints require `Authorization: Bearer <HURRY_SYNC_TOKEN>`.

## Connect Android and Windows

- Build Android with GitHub repository Actions secrets `HURRY_BACKEND_URL` and `HURRY_SYNC_TOKEN`.
- In Windows HURRY, open Settings and enter the same backend URL and sync token.
- Deploy the backend over HTTPS. Do not expose it without a strong token.
- Never commit API keys or sync tokens to GitHub.

## Local validation

- Desktop JavaScript: `cd desktop && npm run check`
- Backend JavaScript syntax: `node --check backend/server.js && node --check backend/hurry-core.js`
- Android APK and Windows installer are built by GitHub Actions; they have not been compiled on this machine in this session.
