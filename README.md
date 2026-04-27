# 🤖 CustomBotSystemv1 — Discord Bot

A professional, embed-based Discord bot. All features are designed around an embed workflow.

---

## ⚙️ Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure the `.env` File
Open `.env` and fill in the following values:

| Variable | Description |
|---|---|
| `BOT_TOKEN` | Your bot token from the Discord Developer Portal |
| `CLIENT_ID` | Your application's Application ID |
| `GUILD_ID` | The server ID where commands will be registered |
| `OWNER_IDS` | Discord IDs that can access all management commands (comma-separated) |
| `KRUZ_ID` | Your Discord ID, used only for `/kruzspecial` |
| `ALLOWED_ROLE_IDS` | Allowed role IDs for `/rolsay` (comma-separated) |

### 3. Deploy Slash Commands
```bash
npm run deploy
```

### 4. Start the Bot
```bash
npm start
```

---

## 📋 Commands

| Command | Description | Access |
|---|---|---|
| `/rolsay <rol>` | Lists members in the selected role | ALLOWED_ROLE_IDS or OWNER_IDS |
| `/invitelog <kanal_id>` | Sets the invite log channel | OWNER_IDS |
| `/guardopen` | Enables guard protection | OWNER_IDS |
| `/guardclose` | Disables guard protection | OWNER_IDS |
| `/guardekle <id>` | Adds a guard exception | OWNER_IDS |
| `/guardkaldir <id>` | Removes a guard exception | OWNER_IDS |
| `/ekipsystem [log_kanal_id]` | Sets up the team application panel | OWNER_IDS |
| `/kruzspecial` | Creates an admin role and assigns it to you | KRUZ_ID only |

---

## 🛡️ Guard System

When guard is enabled, it detects and reacts to:
- **3+ channel creations/deletions** (within 10 seconds) -> Reverts the channel action and kicks the user
- **3+ role creations/deletions** -> Reverts the role action and kicks the user
- **Assigning roles with admin permissions** -> Removes the role and kicks the user who assigned it
- **Adding bots to the server** -> Kicks the added bot

Use `/guardekle <discord_id>` to add exceptions.

---

## ❗ Required Bot Permissions (Discord Developer Portal)

Discord Developer Portal > Bot > Privileged Gateway Intents:
- ✅ **SERVER MEMBERS INTENT**
- ✅ **MESSAGE CONTENT INTENT**

Recommended server role permissions for the bot:
- `Administrator` (recommended for all features)
- or at least: `Manage Channels`, `Manage Roles`, `Kick Members`, `Manage Guild`, `View Audit Log`, `Connect`, `Speak`

---

## 📁 Folder Structure

```text
CustomBotSystemv1/
├── commands/          ← Slash commands
├── events/            ← Discord events
├── handlers/          ← Guard helpers
├── index.js           ← Main bot file
├── deploy-commands.js ← Command deployment script
└── .env               ← Secret values (do not share)
```
