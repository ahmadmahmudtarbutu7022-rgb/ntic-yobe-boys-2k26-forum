# Setup guide

## 1. Create the GitHub repository
1. Sign in at https://github.com.
2. Click **New repository**.
3. Name it `ntic-yobe-boys-2k26-forum`.
4. Choose **Private** (recommended for a private school community).
5. Add a README only if you are creating an empty repo; this project already includes one.
6. Create the repository.

## 2. Create a Firebase project
1. Open https://console.firebase.google.com and create a project named `ntic-yobe-boys-2k26-forum`.
2. Add a Web app in Project settings and copy its configuration.
3. In Authentication → Sign-in method, enable **Google**.
4. In Authentication → Settings → Authorized domains, add your deployed website domain.
5. In Firestore Database, create a database.
6. In Storage, enable a bucket if you plan to add uploads.
7. Publish the repository's `firestore.rules` in Firestore Rules and `storage.rules` in Storage Rules.

## 3. Configure the app
1. Copy `.env.example` to `.env.local`.
2. Replace each `replace_me` value with the matching Firebase web app configuration value.
3. Do not commit `.env.local`.

## 4. Run locally
Install Node.js 22 LTS, then run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Google sign-in requires a configured Firebase project and internet.

## 5. Upload this project to GitHub
From the project folder:

```bash
git init
git add .
git commit -m "Initial NTIC Yobe Boys 2K26 Forum app"
git branch -M main
git remote add origin https://github.com/YOUR-GITHUB-USERNAME/ntic-yobe-boys-2k26-forum.git
git push -u origin main
```

Replace `YOUR-GITHUB-USERNAME` with your GitHub username. GitHub may ask you to authenticate in your browser.

## 6. Grant the first administrator safely
The app intentionally does not let users promote themselves. After a trusted first admin is selected, use a trusted Firebase Admin SDK environment (never the browser) to set that member's `role` to `admin` and `status` to `approved` in `members/{uid}`. Keep service-account credentials out of GitHub. Then that admin can approve new membership requests from the app.

## 7. Android APK (Capacitor)
After the website builds successfully:

```bash
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

Build a debug APK in Android Studio using Build → Build Bundle(s) / APK(s) → Build APK(s). For production signing, create and protect your own signing key; never commit it.

## 8. Next development milestones
- Media picker and secure upload progress
- Admin member management and admin appointment workflow
- Direct messages and named groups
- Offline outbox/retry handling
- Android packaging and push notifications
- WebRTC voice/video calling and live video (requires connectivity)
