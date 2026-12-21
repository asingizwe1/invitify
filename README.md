# Invitify

An animated invitation editor with original canvas artwork and Gemini-assisted editing. Built for a local hackathon demo with Node 22.12+.

1. Run `npm ci`.
2. Copy .env.example to .env.local and set GEMINI_API_KEY using Google AI Studio. Do not put your key in browser code or commit it. Adjust GEMINI_MODEL if necessary.
3. Run `npm run dev` and open the local URL. For a bundled preview use `npm run build` then `npm start`.

Try “Make it a cozy Christmas dinner for my cousins, pine green with a slow dance.” Gemini returns structured fields. Review event details and undo if needed. The editor and exports work without a key. Only pressing Apply sends the draft and instructions to Google. Voice stays in memory and is included in video exports only.

GIF is 480 square with 100 frames in eight seconds. Video format depends on MediaRecorder support. Keep the tab active while exporting. Use localhost or HTTPS for microphone access. Share files on supported devices or attach downloaded media manually. WhatsApp text sharing sends event details only.

This project uses Vite middleware for the Gemini endpoint. Static hosting alone cannot run the endpoint. Before a public deployment move it to a protected server with authentication, rate limits and quota controls. Do not expose the Vite servers publicly.
