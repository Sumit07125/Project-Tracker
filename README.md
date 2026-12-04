# Project Tracker

A collaborative project tracking web application built with **Next.js 14**, **Prisma**, and **Neon PostgreSQL**, deployed on **Vercel**, with automated **GitHub Actions CI** for **Sumit** and **Nipun**.

---

## Tech Stack

- **Framework:** Next.js 14 (App Router) + React 18
- **Database & ORM:** PostgreSQL (Neon) + Prisma (`@prisma/client` / `prisma`)
- **Testing:** Node.js built-in test runner (`node --test tests/*.test.mjs`)
- **CI/CD:** GitHub Actions (`.github/workflows/ci.yml`) + Vercel Auto-Deploy
- **Icons & Export:** `lucide-react`, `xlsx`

---

## Team Workflow Overview (`main` + Feature Branches)

`main` is the **production branch** connected to Vercel. Neither Sumit nor Nipun pushes directly to `main` — every change goes through a branch, automated tests, and a Pull Request:

```text
  main (always clean & live on Vercel)
   │
   ├──► git checkout -b sumit/feature-name   ──► push ──► GitHub Actions (Test & Build) ──► PR ──► Merge to main
   │
   └──► git checkout -b nipun/feature-name   ──► push ──► GitHub Actions (Test & Build) ──► PR ──► Merge to main
                                                                                                     │
                                                                                                     ▼
                                                                                       Vercel Production Auto-Deploy
```

> **Important:** Name your branches starting with **`sumit/...`** or **`nipun/...`** (for example `sumit/login-ui` or `nipun/export-fix`) so GitHub Actions CI automatically runs on every push as configured in `.github/workflows/ci.yml`.

---

## 1. One-Time GitHub Setup (Repository Admin Checklist)

### A. Add Nipun as a Collaborator
1. Open your repository on GitHub (`Sumit07125/Project-Tracker`).
2. Go to **Settings → Collaborators → Add people**.
3. Invite **Nipun** by GitHub username so he can push `nipun/...` branches and review/merge Pull Requests.

### B. Push CI Files to `main` First
GitHub only lets you require the **`Test & Build`** status check after GitHub Actions has run it at least once:

```powershell
git add package.json tests .github
git commit -m "Add unit tests and GitHub Actions CI"
git push origin main
```

Wait ~1 minute and check the **Actions** tab on GitHub to verify **`Test & Build`** has a green checkmark.

### C. Enable Branch Protection on `main`
Go to **Settings → Branches → Branch protection rule** for **`main`** and configure:

1. **Branch name pattern:** `main`
2. ☑ **Require a pull request before merging**
   - ☑ **Require approvals** (`1`) — Sumit reviews Nipun's PR and Nipun reviews Sumit's PR. *(Uncheck this if you want CI passing alone to allow merging without waiting for the other person.)*
3. ☑ **Require status checks to pass before merging**
   - Search for **`Test & Build`** and select it.
   - *(Optional)* Check **Require branches to be up to date before merging**.
4. ☑ **Do not allow bypassing the above settings**
   - Enforces the rule for everyone, including the repo owner.
5. Click **Create** / **Save changes**.

**Once active:**
- Direct `git push origin main` → **Blocked**
- PR with failing tests or failing `next build` → **Merge blocked**
- PR where **`Test & Build`** passes (+ approval if enabled) → **Ready to merge** → **Vercel auto-deploys `main`**

---

## 2. Daily Git Commands (How Sumit & Nipun Work Every Time)

Follow these steps **every time** you start a new task, fix, or feature.

### Step 1: Always Sync with `main` First
Before creating a new branch, make sure your local `main` has the latest merged code from both teammates:

```powershell
git checkout main
git pull origin main
```

### Step 2: Create a New Branch for Your Task
Always branch off the updated `main` using your name prefix:

- **Sumit:**
  ```powershell
  git checkout -b sumit/your-task-name
  ```
- **Nipun:**
  ```powershell
  git checkout -b nipun/your-task-name
  ```

### Step 3: Code & Test Locally Before Pushing
Run the app and tests on your machine first:

```powershell
npm run dev      # Preview locally at http://localhost:3000
npm test         # Run unit tests (tests/*.test.mjs)
npx next build   # Optional: verify production build locally
```

### Step 4: Stage, Commit, and Push Your Branch
Check which files changed (and confirm `.env` is never listed):

```powershell
git status
git add .
git commit -m "Short clear description of your change"
git push -u origin sumit/your-task-name
```
*(Nipun pushes his branch the same way: `git push -u origin nipun/your-task-name`.)*

### Step 5: Open a Pull Request (PR) on GitHub
1. Open the GitHub repository — you will see a **"Compare & pull request"** banner for your pushed branch.
2. Set **base:** `main` ← **compare:** `sumit/your-task-name` (or `nipun/your-task-name`).
3. Click **Create pull request**.
4. Wait for **`Test & Build`** to finish:
   - **If it fails (red ❌):** Fix the issue on your same branch, commit, and `git push` again — the PR updates automatically.
   - **If it passes (green ✅):** Ask your teammate to review & approve (if `Require approvals` is enabled), then click **Merge pull request** → **Confirm merge**.

### Step 6: Clean Up & Sync Local `main` After Merging
After your PR is merged on GitHub, switch back to `main`, pull the merged commit, and delete the old local branch:

```powershell
git checkout main
git pull origin main
git branch -d sumit/your-task-name
```

---

### Quick Emergency Reference (If Both Edited Different Things or `main` Moved Ahead)
If your teammate merged a PR while you were working on your branch, update your branch with the latest `main` before merging:

```powershell
git checkout main
git pull origin main
git checkout sumit/your-task-name
git merge main
```
Resolve any conflict markers if Git asks, test with `npm test`, then commit and push:
```powershell
git add .
git commit -m "Sync branch with latest main"
git push
```

---

## 3. Local Setup for a New Machine

1. **Clone the repository:**
   ```powershell
   git clone https://github.com/Sumit07125/Project-Tracker.git
   cd Project-Tracker
   ```
2. **Create `.env` in the root folder** (use `.example.env` as a template — ask Sumit for the live Neon credentials privately, and **never** commit `.env`):
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@POOLER-HOST.neon.tech/neondb?sslmode=require&channel_binding=require"
   DIRECT_URL="postgresql://USER:PASSWORD@DIRECT-HOST.neon.tech/neondb?sslmode=require&channel_binding=require"
   ```
3. **Install dependencies** (automatically runs `prisma generate`):
   ```powershell
   npm install
   ```
4. **Run the development server:**
   ```powershell
   npm run dev
   ```
   Open **http://localhost:3000**.

> **Note for teammates joining the shared Neon DB:** Do **not** run `npx prisma db push` or `node lib/seed-users.js` unless you are setting up a brand-new empty database. Running `node lib/seed-users.js` resets the `pradeep` admin password back to `password123`.

---

## 4. Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server (`http://localhost:3000`) |
| `npm test` | Run all unit tests in `tests/*.test.mjs` |
| `npm run build` | Push Prisma schema and build Next.js (used by Vercel) |
| `npm start` | Start the production server after building |
| `npm run lint` | Run Next.js ESLint checks |
| `npx prisma validate` | Validate `prisma/schema.prisma` |
| `npx prisma studio` | Open visual browser editor for database tables |

---

## 5. Vercel Deployment

This repository deploys automatically from **`main`** on Vercel:
- **Required Environment Variables in Vercel:** `DATABASE_URL` and `DIRECT_URL` (Production & Preview).
- **Build Command:** Default (`npm run build`, which runs `prisma db push && next build`).
- **Every merged PR to `main`** automatically updates the live production deployment.

---

## 6. Troubleshooting (`P1001: Can't reach database server`)

If you see `P1001: Can't reach database server` locally (common on ISPs like Reliance Jio whose DNS blocks `.neon.tech`), see **[instruction.md](./instruction.md)** for full step-by-step instructions on switching both **IPv4** (`8.8.8.8` / `8.8.4.4`) and **IPv6** (`2001:4860:4860::8888` / `2001:4860:4860::8844`) DNS and flushing with `ipconfig /flushdns`.
