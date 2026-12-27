# Deploying on Yegara Host (cPanel)

This copy includes **deletable messages** and **single-chat history** (without the New Chat / multi-session switcher).

---

## Step 1: Create the MySQL Database in cPanel
1. Log in to **Yegara Host cPanel → MySQL Databases**.
2. Create a database (e.g. `cpaneluser_chatgpt`).
3. Create a database user and password.
4. Under **Add User to Database**, assign that user to the database with **All Privileges**.
5. *(Optional)* You can also import `backend/db/schema.sql` in **phpMyAdmin**, though the backend automatically creates the `conversations` table on startup.

---

## Step 2: Choose Deployment Layout

### Option A — Single Domain (Easiest, No Subdomain Needed)
1. On your computer, build the frontend inside `frontend/`:
   ```bash
   cd frontend
   npm install
   npm run build
   ```
   *(Do not set `VITE_API_BASE_URL`; in production it automatically calls `/api/chat` on the same domain.)*
2. Copy everything inside `frontend/dist/` into `backend/public/` (so `backend/public/index.html` exists).
3. Upload the `backend/` folder (without `node_modules`) into your cPanel home directory (e.g. `/home/cpaneluser/chatgpt-app`).
4. In **cPanel → Setup Node.js App → Create Application**:
   - **Node.js version:** 20+ (or latest LTS available)
   - **Application mode:** Production
   - **Application root:** `chatgpt-app`
   - **Application URL:** your domain (e.g. `yourdomain.com`)
   - **Application startup file:** `index.js`
5. Add your environment variables in the Node.js App UI (or upload `backend/.env` copied from `backend/.env.example`):
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL=gemini-2.0-flash` *(or your chosen Gemini model)*
   - `DB_HOST=localhost`
   - `DB_PORT=3306`
   - `DB_USER=cpaneluser_dbuser`
   - `DB_PASSWORD=...`
   - `DB_DATABASE=cpaneluser_chatgpt`
   - `DB_SSL=false`
   - `CORS_ORIGIN=https://yourdomain.com,https://www.yourdomain.com`
   *(Do not force `PORT` in cPanel Node.js App if cPanel/Passenger manages the port.)*
6. Click **Run NPM Install** in the cPanel Node.js App panel, then **Restart**.

---

### Option B — Separate Subdomain for API (`api.yourdomain.com`)
1. Create a subdomain `api.yourdomain.com` in **cPanel → Domains**.
2. Upload `backend/` (without `node_modules`) to that subdomain folder and configure **Setup Node.js App** pointing to `api.yourdomain.com` with startup file `index.js` and the environment variables above.
3. On your computer, create `frontend/.env` with:
   ```env
   VITE_API_BASE_URL=https://api.yourdomain.com/api/chat
   ```
4. Build the frontend (`cd frontend && npm install && npm run build`) and upload the contents of `frontend/dist/` into `public_html/`.
