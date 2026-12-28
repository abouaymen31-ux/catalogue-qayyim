// Morceaux du SDK Firebase utilisés par docs/depot/live.js.
export { initializeApp } from "firebase/app";
export { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, onSnapshot, writeBatch, increment, deleteField } from "firebase/firestore";
export { getAuth, onAuthStateChanged, signInWithPopup, signOut, GoogleAuthProvider } from "firebase/auth";
