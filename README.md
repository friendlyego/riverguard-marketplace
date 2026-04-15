# 🌊 RiverGuard Marketplace

A frontend-only React marketplace for trading plastic blocks collected from rivers.  
Deployed on **GitHub Pages** via Vite + GitHub Actions.

---

## 🚀 Quick Deploy (5 steps)

### Step 1 — Create a GitHub Repository
1. Go to [github.com/new](https://github.com/new)
2. Name it `riverguard-marketplace` (or any name you like)
3. Set it to **Public**
4. Click **Create repository**

---

### Step 2 — Update `vite.config.js`
Open `vite.config.js` and set `base` to match your repo name:

```js
// If your repo is: https://github.com/your-username/riverguard-marketplace
base: '/riverguard-marketplace/',

// If your repo is: https://github.com/your-username/my-app
base: '/my-app/',
```

---

### Step 3 — Push code to GitHub

```bash
# Inside the project folder
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

---

### Step 4 — Enable GitHub Pages
1. Go to your repo → **Settings** → **Pages**
2. Under **Source**, select **GitHub Actions**
3. Save

---

### Step 5 — Done! 🎉
On every push to `main`, GitHub Actions will automatically:
- Install dependencies
- Build with Vite
- Deploy to GitHub Pages

Your site will be live at:
```
https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/
```

---

## 💻 Local Development

```bash
# Install dependencies
npm install

# Start dev server (hot reload)
npm run dev

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

---

## 📁 Project Structure

```
riverguard-marketplace/
├── .github/
│   └── workflows/
│       └── deploy.yml        # Auto-deploy on push to main
├── public/
│   └── favicon.svg           # App icon
├── src/
│   ├── App.jsx               # Main application (your component)
│   └── main.jsx              # React entry point
├── index.html                # HTML shell with CSS variables/tokens
├── vite.config.js            # Vite config (set base = /your-repo-name/)
├── package.json              # Dependencies & scripts
└── .gitignore
```

---

## 🔑 Demo Credentials

| Role  | Email                    | Password   |
|-------|--------------------------|------------|
| Admin | admin@riverguard.in      | admin123   |
| Buyer | eco@recycle.in           | buyer123   |
| Buyer | green@melt.in            | buyer123   |
| Buyer | plasticore@india.in      | buyer123   |

---

## ⚠️ Troubleshooting

**Blank page after deploy?**  
→ Check that `base` in `vite.config.js` exactly matches your repository name.

**404 on refresh?**  
→ This is a known SPA limitation on GitHub Pages. For full routing support, consider [Vercel](https://vercel.com) or [Netlify](https://netlify.com) instead.

**Build fails?**  
→ Check the **Actions** tab in your GitHub repo for error logs.
