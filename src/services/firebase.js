import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAa-bT3vyTzMPAeCFHzvQ7xSy3ggxhjtZk",
  authDomain: "evangelion-community.firebaseapp.com",
  projectId: "evangelion-community",
  storageBucket: "evangelion-community.firebasestorage.app",
  messagingSenderId: "570333605718",
  appId: "1:570333605718:web:1ab0edc805d3103d4970f7",
  measurementId: "G-T696CSWX3M"
};

let app;
let auth;
let db;
let storage;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
  
  console.log("Firebase inicializado com sucesso!");
} catch (error) {
  console.error("Erro ao inicializar Firebase:", error);
}

export { auth, db, storage };
export default app;