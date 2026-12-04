# Project Tracker — Team Setup & Troubleshooting Guide

This guide explains how to set up and run the **Project Tracker** Next.js application on your computer and connect it to the shared **Neon PostgreSQL** database.

---

## 1. Prerequisites

Before you start, make sure you have:
- **Node.js (v18 or newer)** and **npm** installed.  
  Check in your terminal / PowerShell:
  ```powershell
  node -v
  npm -v
  ```
- The **`.env` file** (sent to you privately by your teammate).

---

## 2. Step-by-Step Setup

### Step 1: Get the Project Files
- **If using GitHub:** Clone the repository or click **Code → Download ZIP** and extract it.
- **If sent a ZIP folder:** Extract it to a folder on your computer.  
  *(Do not worry if `node_modules` and `.next` are missing — they are created in Step 3.)*

Open a terminal / PowerShell inside the project root folder (the folder that contains `package.json`).

---

### Step 2: Add the `.env` File
Place the `.env` file your teammate shared with you directly in the **root folder** (right next to `package.json`).

It should look like this (with your teammate's actual Neon credentials):

```env
DATABASE_URL="postgresql://USER:PASSWORD@YOUR-POOLER-HOST.neon.tech/neondb?sslmode=require&channel_binding=require"
DIRECT_URL="postgresql://USER:PASSWORD@YOUR-DIRECT-HOST.neon.tech/neondb?sslmode=require&channel_binding=require"
```

> **Important Security Rule:** Never commit or push `.env` to GitHub. It is already listed in `.gitignore` so Git will ignore it automatically.

---

### Step 3: Install Dependencies
Run:

```powershell
npm install
```

This installs all required Node packages and automatically runs `prisma generate` (via the `postinstall` script in `package.json`) so the Prisma Client is ready.

> **Do NOT run `npx prisma db push` or `node lib/seed-users.js`** when joining an already set-up shared database:
> - The tables (`Project`, `Activity`, `User`) and initial data are **already** in Neon.
> - Running `node lib/seed-users.js` will reset the `pradeep` admin password back to `password123`.

---

### Step 4: Start the Application
Run:

```powershell
npm run dev
```

Open your browser and go to:
- **http://localhost:3000**

---

## 3. Logging In & Creating Your Account

Because you and your teammate are connected to the same Neon database, any projects, edits, or activity updates you make will appear for both of you.

Instead of sharing the admin login:
1. Open **http://localhost:3000/login** (the app will redirect you there if not signed in).
2. Switch to the **Register** tab on the login card and create your own account, **or** ask the admin (`pradeep`) to add you from the **Team** page (`/team`).
3. Log in with your new username and password.

---

## 4. Troubleshooting: `Error: P1001: Can't reach database server`

If you see an error like:

```text
Error: P1001: Can't reach database server at `ep-xxxx.aws.neon.tech:5432`
Please make sure your database server is running at `ep-xxxx.aws.neon.tech:5432`.
```

Follow the steps below in order.

### Cause 1 (Most Common): ISP / Router DNS Blocking `.neon.tech`
Some ISPs (for example **Reliance Jio**) return `Query refused` when resolving Neon database hostnames. You can confirm this in PowerShell by running:

```powershell
nslookup YOUR-NEON-HOST.aws.neon.tech
nslookup YOUR-NEON-HOST.aws.neon.tech 8.8.8.8
```

If the first command says **`Query refused`** or **`can't find`** while the second command (`8.8.8.8`) returns IP addresses, switching your DNS to Google DNS or Cloudflare DNS will fix it.

#### Fix on Windows 10 / Windows 11 (Update BOTH IPv4 and IPv6)
> **Why both IPv4 and IPv6?** On networks like JioFiber, Windows often prefers the ISP's IPv6 DNS server even if you change IPv4. Updating both guarantees Windows uses Google DNS.

1. Open **Windows Settings** → **Network & internet** → **Wi-Fi** (or **Ethernet** if wired).
2. Click **Hardware properties** (or click your active network name).
3. Next to **DNS server assignment**, click **Edit**.
4. Change **Automatic (DHCP)** to **Manual**.
5. Turn **IPv4** **On** and enter:
   - **Preferred DNS:** `8.8.8.8` *(or Cloudflare `1.1.1.1`)*
   - **Alternate DNS:** `8.8.4.4` *(or Cloudflare `1.0.0.1`)*
6. Turn **IPv6** **On** and enter:
   - **Preferred DNS:** `2001:4860:4860::8888`
   - **Alternate DNS:** `2001:4860:4860::8844`
7. Click **Save**.
8. Flush your local DNS cache in PowerShell:
   ```powershell
   ipconfig /flushdns
   ```
9. Restart your terminal and run `npm run dev` again.

#### Fix on macOS (if applicable)
1. Open **System Settings** → **Network** → select **Wi-Fi** → **Details...** → **DNS**.
2. Click `+` under DNS Servers and add:
   - `8.8.8.8`
   - `8.8.4.4`
   - `2001:4860:4860::8888`
3. Click **OK**, then flush DNS cache in Terminal:
   ```bash
   sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder
   ```

---

### Cause 2: Firewall / Office Network / VPN Blocking Port `5432`
Once DNS resolves, verify that port `5432` is reachable from PowerShell:

```powershell
Test-NetConnection -ComputerName YOUR-NEON-HOST.aws.neon.tech -Port 5432
```

- If **`TcpTestSucceeded : True`** → Your network can reach Neon.
- If **`TcpTestSucceeded : False`** → Your office Wi-Fi, college network, firewall, or VPN is blocking outbound PostgreSQL port `5432`. Try disconnecting VPN or testing on a mobile hotspot.

---

### Cause 3: `.env` File Location or Formatting Issues
Make sure:
1. The file is named exactly **`.env`** (not `.env.txt`).
2. It is in the **root directory** (same folder as `package.json`, not inside `app/` or `prisma/`).
3. Both `DATABASE_URL` and `DIRECT_URL` are on single lines with no accidental spaces or line breaks inside the quotes.
4. If DNS works and port `5432` is open, but Prisma gives an SSL or `channel_binding` error, remove `&channel_binding=require` from the end of both URLs in `.env` so they end with `?sslmode=require`:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@YOUR-POOLER-HOST.neon.tech/neondb?sslmode=require"
   DIRECT_URL="postgresql://USER:PASSWORD@YOUR-DIRECT-HOST.neon.tech/neondb?sslmode=require"
   ```

---

### Cause 4: Neon Compute Suspended / Cold Start
Neon free-tier databases automatically sleep (**Idle**) when inactive and usually wake up within 1–3 seconds on the first request. If the first page load times out right after waking up, refresh the browser once.

---

## 5. Useful Commands Reference

| Command | When to use |
| :--- | :--- |
| `npm install` | First-time setup (also runs `prisma generate`) |
| `npm run dev` | Start the local app at `http://localhost:3000` |
| `npx prisma generate` | Re-generate Prisma Client if `prisma/schema.prisma` changes |
| `npx prisma studio` | Open a local web UI to inspect database tables directly |
| `npm run build` | Build the production bundle (`prisma db push && next build`) |
| `npm start` | Start the production server after `npm run build` |
