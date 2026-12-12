# Qontact — Web GUI

Web front-end of the **Secure Software Design** course project (Unical): an academic address book with
**protected calls**. A student asks a professor for a temporary, motivated permission to call; if the
professor approves, the call is simulated by the backend and the professor's private number is
**never** sent to the client.

Built with Node.js, Express 4 and EJS. It needs the [Qontact backend](https://github.com/SecureQontact/Backend)
(Django REST API) to be running.

## Quick start

Requirements: **Node.js 24+** and the backend running at `http://127.0.0.1:8000`.

**1. Start the backend** (from its own folder, see its README for the first setup):

```powershell
.venv\Scripts\activate
python manage.py runserver
```

**2. Start the GUI** (in a second terminal, from this folder):

```powershell
npm ci
npm run dev
```

**3. Open** <http://localhost:8001>

In development the GUI also works without a `.env` file, because every variable has a default value.
To create one, see [Configuration](#configuration).

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | starts the server and restarts it when a file changes |
| `npm start` | starts the server |
| `npm test` | runs the tests (the backend is not needed) |
| `npm run test:coverage` | runs the tests with the coverage report |

### Users

- **Students** register from the GUI with an `@studenti.unical.it` e-mail address.
- **Professors** cannot register: they are created in the Django admin site (see the backend README).

## Configuration

The configuration is read from a `.env` file in this folder. It is optional in development, but
recommended, so that you use your own session secret.

### Set up the `.env` file

**1. Copy the example file:**

```powershell
Copy-Item .env.example .env      # Linux/macOS: cp .env.example .env
```

**2. Generate your own session secret:**

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**3. Open `.env` and paste the value** after `SESSION_SECRET=`, without spaces or quotes:

```
PORT=8001
API_BASE_URL=http://127.0.0.1:8000/api/v1
SESSION_SECRET=<paste the generated value here>
NODE_ENV=development
```

**4. Restart the server**: `.env` is read only at startup.

**Never commit `.env`** (it is already in `.gitignore`) and never share your secret: everyone
generates their own.

### Variables

| Variable | Meaning | Default (development) | Production |
|---|---|---|---|
| `PORT` | port of the GUI | `8001` | optional |
| `API_BASE_URL` | address of the Django API | `http://127.0.0.1:8000/api/v1` | **mandatory** |
| `SESSION_SECRET` | signs the session cookie and the CSRF tokens | an insecure development value | **mandatory**, a long random string |
| `NODE_ENV` | `development` or `production` | `development` | `production` |

With `NODE_ENV=production` the server refuses to start if a mandatory variable is missing, and the
cookies are sent only over HTTPS: use `development` to run the project locally.

## Features

| Page | Who | What |
|---|---|---|
| `/` | everyone | welcome page for guests; active permissions for logged-in users |
| `/login`, `/register` | guests | log in, student registration |
| `/profile` | logged-in users | own profile |
| `/professors` | logged-in users | list of professors; students can request a contact |
| `/requests/new` | students | contact request with a motivation (20-500 characters) |
| `/requests` | logged-in users | students see the requests they sent, professors the ones they received |

On a request, the professor can **approve** it (1-168 hours), **reject** it with a reason, or **revoke**
an approved one. The student can **call** while the permission is active.

## Architecture

The GUI uses the **Backend For Frontend (BFF)** pattern: the browser talks only to Express, and
Express calls the Django API.

```
Browser  --- session cookie --->  Express (8001)  --- Authorization: Token --->  Django API (8000)
```

```
app.js         middleware and routes
bin/www        starts the server
config/        environment variables
middleware/    login and role checks, CSRF, rate limit, view data, error handler
routes/        one file for each area: input checks, service call, page or redirect
services/      calls to the Django API
views/         EJS pages
public/        CSS
tests/         Jest tests
```

## Security

- **API token**: kept in the server-side session, never sent to the browser.
- **Session**: `httpOnly` and `SameSite` cookie, new session id at login, expires after 30 minutes of inactivity.
- **CSRF**: every POST form has a token, checked on the server.
- **XSS**: EJS escapes all the data shown; the Content Security Policy allows only the site's own resources.
- **Access control**: every protected route checks login or role. The backend checks permissions again
  and is the final authority.
- **Input**: ids and page numbers must be positive integers, duplicated form fields are rejected,
  form bodies are limited to 10 KB.
- **Brute force**: after 10 failed attempts, login and registration are blocked for 15 minutes per IP address.
- **Errors**: users see generic messages; the details stay in the server log.

### Known limits

- Sessions are kept in memory: they are lost when the server restarts. A real deployment needs a
  persistent session store.
- Calls are simulated by the backend: no real phone call is made.
