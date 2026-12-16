import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

// Copy .env.example to .env.local and fill in your Firebase web app settings.
const config = {
  apiKey: "AIzaSyBkCYEVG4Sniju5Z2-bD3By4sRzjaI9wAQ",
  authDomain: "ntic-yobe-boys-2k26-foru-8e730.firebaseapp.com",
  projectId: "ntic-yobe-boys-2k26-foru-8e730",
  storageBucket: "ntic-yobe-boys-2k26-foru-8e730.firebasestorage.app",
  messagingSenderId: "264928880892",
  appId: "1:264928880892:web:f7fad36f4710ddd5774f79"
};


const configured = Object.values(config).every(Boolean)
const app = configured ? initializeApp(config) : null
export const auth = app ? getAuth(app) : null
export const googleProvider = new GoogleAuthProvider()
if (auth) googleProvider.setCustomParameters({ prompt: 'select_account' })
export const db = app ? initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
}) : null
export const storage = app ? getStorage(app) : null
export const firebaseConfigured = configured
