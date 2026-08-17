# Mt. Isarog Construction Services - Business App

Your all-in-one construction business management tool.

## Features
- Dashboard with company financials (password protected)
- Project tracking with expenses and payment milestones
- Quotation calculator with editable rates
- Materials purchase database with price comparison
- Inventory management with stock in/out
- Crew payroll tracker
- Price increase detection alerts

## How to Deploy (Free)

### Option 1: Vercel (Recommended - Easiest)

1. Create a GitHub account at github.com (if you don't have one)
2. Create a new repository and upload all these files
3. Go to vercel.com and sign up with your GitHub account
4. Click "New Project" and select your repository
5. Click "Deploy" - it will build and deploy automatically
6. You'll get a URL like `isarog-app.vercel.app`
7. Open that URL on your phone's browser
8. Tap "Add to Home Screen" - it installs like a real app!

### Option 2: Netlify (Also Easy)

1. Go to netlify.com and sign up
2. Drag and drop the `dist` folder (after running `npm run build`)
3. Get your free URL
4. Add to home screen on phone

### Option 3: Run Locally

```bash
npm install
npm run dev
```
Opens at http://localhost:5173

### To Build for Production
```bash
npm run build
```
Output goes to `dist/` folder.

## Adding App Icon

Replace the placeholder icons in the `public/` folder:
- `icon-192.png` (192x192 pixels) - Use your Mt. Isarog logo
- `icon-512.png` (512x512 pixels) - Same logo, bigger

## Notes
- Data is stored in your browser's localStorage
- Data stays on YOUR device only, not sent anywhere
- Works offline after first load (PWA)
- Password protects access to the app and financial data
