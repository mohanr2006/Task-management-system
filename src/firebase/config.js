import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// TODO: Replace with your real Firebase config from the Firebase Console
const firebaseConfig = {
    apiKey: "AIzaSyDJPscEGGFEHdE0eOx_pdNQqhRoyOi5AJE",
    authDomain: "planning-with-ai-6c9df.firebaseapp.com",
    projectId: "planning-with-ai-6c9df",
    storageBucket: "planning-with-ai-6c9df.firebasestorage.app",
    messagingSenderId: "53106706194",
    appId: "1:53106706194:web:577131620f9ade8fb0d5cb"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
