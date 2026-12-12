# CYBER AI PRO

A cybersecurity learning assistant with a responsive chat interface and a server-side AI proxy.

## Features
- Cybersecurity, SOC L1/L2, networking, ethical hacking and DFIR learning prompts
- Telugu and English responses
- Responsive dark dashboard
- API key stays on the server; it is never sent to the browser
- Safe, authorized-lab-first cybersecurity guidance

## Run locally
1. Install Node.js 20 or later.
2. Run `npm install`.
3. Set `OPENAI_API_KEY` in your environment.
4. Run `npm start`.
5. Open `http://localhost:3000`.

Optional: set `OPENAI_MODEL` to a model available to your API account.

## Deploy on Railway
Deploy this GitHub repository as a Node.js service. Add `OPENAI_API_KEY` under the service's Variables, then generate a public domain under Networking. Railway sets `PORT` automatically.

Do not commit API keys or other secrets to GitHub.
