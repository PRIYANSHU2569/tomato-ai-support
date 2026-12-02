# Tomato AI Support

The project is split into two independent apps:

- `backend/` contains the existing Express API and its environment file.
- `frontend/` contains the React + Vite customer support interface.

## Run locally

Start the backend in one terminal:

```powershell
cd backend
npm install
npm run dev
```

Start the frontend in a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

The frontend calls `http://localhost:3000` by default. To use another API origin, set `VITE_API_BASE_URL` in `frontend/.env` (for example, `VITE_API_BASE_URL=http://localhost:3000`). `POST /api/chat` accepts plain text and returns Server-Sent Events while OpenRouter generates the response. The browser updates a single assistant message as text arrives. `DELETE /api` clears the in-memory conversation history.

The backend still reads `OPENROUTER_API_KEY` and optional `OPENROUTER_MODEL` from `backend/.env`; no new environment variables are required. Conversation history remains in memory and is cleared when the backend restarts. The browser keeps the visible chat in `sessionStorage` for the current tab session.
