import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBXFF87vNYxD9GC7q9x_sbrL5WVet_FYGo",
  authDomain: "bibliotecareserv.firebaseapp.com",
  projectId: "bibliotecareserv",
  storageBucket: "bibliotecareserv.firebasestorage.app",
  messagingSenderId: "331162491830",
  appId: "1:331162491830:web:bf9344f8f5d39c21557f17"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);