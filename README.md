# NTIC Yobe Boys 2K26 Forum

Private class-of-2026 community app. This repository starts with a responsive React web app/PWA foundation that can also be packaged for Android with Capacitor.

## Current starter features
- Google sign-in (requires Firebase configuration)
- New accounts enter `pending` status
- Admin approval flow (admin role must be granted securely)
- Class group text chat
- Firestore persistent local cache for previously loaded data
- Firestore and Storage security rules
- Website build workflow on GitHub Actions

## Important limitations
This is an MVP foundation, not the complete requested product. Photo/video upload UI, private conversations, group management, push notifications, WebRTC calls and live streaming are planned next. Voice/video calls and live streaming need an active network connection. Offline caching does not enable remote communication without internet.

## Setup
See [SETUP.md](SETUP.md) for Firebase and local development instructions.

## Security
Never commit service-account JSON files, private keys, or `.env.local`. Firebase web config is public client configuration; authorization must be enforced by Firestore/Storage rules. Do not make a user an admin by editing their profile in the browser. Grant admin roles from a trusted Firebase Admin SDK environment.
