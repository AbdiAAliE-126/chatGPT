# ChatGPT Clone (Gemini + Express + MySQL + React)

Full-stack AI chat web application powered by Google Gemini, Express 5, MySQL, and React (Vite).

## Features
- Technical Q&A assistant backed by `@google/genai`
- Persistent conversation history in MySQL
- Deletable messages (`DELETE /api/chat/conversations/:id`)
- Health check endpoint (`GET /api/health`)

## Local Development

### 1. Backend
```bash
cd backend
cp .env.example .env
# Fill in GEMINI_API_KEY and MySQL credentials in .env
npm install
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

## Deployment
See [YEGARA_HOST_DEPLOY.md](./YEGARA_HOST_DEPLOY.md) for cPanel / Yegara Host instructions.
