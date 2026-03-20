# Production Agent — Slack Setup Guide

## What this is
A Slack bot that gives you a direct line to your production agent from your phone.
DM it anything — crew status, draft an email, check the budget — and it responds instantly
with full knowledge of your project.

---

## Step 1 — Create your Slack app

1. Go to https://api.slack.com/apps
2. Click **Create New App** → **From scratch**
3. Name it something like `Production Agent` and select your workspace
4. Click **Create App**

### Enable Socket Mode
- In the left sidebar go to **Socket Mode**
- Toggle it **on**
- When prompted, name the token (e.g. `production-agent-token`) and click **Generate**
- Copy the token that starts with `xapp-` → this is your **SLACK_APP_TOKEN**

### Set bot permissions
- Go to **OAuth & Permissions** in the sidebar
- Scroll to **Bot Token Scopes** and add these scopes:
  - `chat:write`
  - `im:history`
  - `im:read`
  - `im:write`
  - `app_mentions:read`
  - `channels:history` (optional, for channel support later)

### Subscribe to events
- Go to **Event Subscriptions** → toggle **on**
- Under **Subscribe to bot events** add:
  - `message.im`
  - `app_mention`
- Click **Save Changes**

### Install the app
- Go to **Install App** in the sidebar
- Click **Install to Workspace** and allow permissions
- Copy the **Bot User OAuth Token** (starts with `xoxb-`) → this is your **SLACK_BOT_TOKEN**

### Get your signing secret
- Go to **Basic Information**
- Under **App Credentials** copy **Signing Secret** → this is your **SLACK_SIGNING_SECRET**

---

## Step 2 — Get your Anthropic API key

1. Go to https://console.anthropic.com
2. Go to **API Keys** and create a new key
3. Copy it → this is your **ANTHROPIC_API_KEY**

---

## Step 3 — Deploy to Railway (free, takes 5 minutes)

Railway is the easiest way to host this — free tier is plenty for personal use.

1. Go to https://railway.app and sign up with GitHub
2. Click **New Project** → **Deploy from GitHub repo**
   - Push this folder to a GitHub repo first (or use Railway's CLI)
3. Once deployed, go to your project → **Variables** tab
4. Add each of these:
   ```
   ANTHROPIC_API_KEY=your_key
   SLACK_BOT_TOKEN=xoxb-your-token
   SLACK_SIGNING_SECRET=your-secret
   SLACK_APP_TOKEN=xapp-your-token
   ```
5. Railway will automatically restart the app with the new variables

### Alternative: run locally
If you just want to test it on your machine first:
```bash
cd production-agent
cp .env.example .env
# Fill in your keys in .env
npm install
npm start
```
Requires Node.js 18+. Download from https://nodejs.org if needed.

---

## Step 4 — DM your bot

1. In Slack, search for your bot by the name you gave it (e.g. `Production Agent`)
2. Open a DM and say anything — `what's the crew status?` or `draft a follow-up to Rishi`
3. It responds with full knowledge of your production

---

## Updating production context

The agent's knowledge lives in `src/systemPrompt.js`. As your production evolves —
crew locks in, locations confirm, schedule shifts — update that file and redeploy.
Railway redeploys automatically when you push to GitHub.

---

## What the agent can do from Slack

- "What open crew roles do we still need to fill?"
- "Draft a follow-up to Cass about the 1st AD role"
- "Has Yael replied yet?"
- "What's the budget looking like?"
- "Write a deal memo email for Rishi"
- "What's the call time for Day 1?"
- "Remind me what the Echo Park permit deadline is"
- "Generate a Day 2 call sheet"

---

## Questions?
Bring this guide back to Claude in claude.ai and ask — it has the full project context
and can walk you through any step in detail.
