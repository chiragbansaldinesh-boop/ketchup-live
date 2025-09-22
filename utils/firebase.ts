// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAcmBAfHF7MooIkwf87Xj98GoImCS1FeNE",
  authDomain: "ketchuplive.firebaseapp.com",
  projectId: "ketchuplive",
  storageBucket: "ketchuplive.firebasestorage.app",
  messagingSenderId: "1070525677904",
  appId: "1:1070525677904:web:cb917e95f90ee1d3eb2c55",
  measurementId: "G-T8EEXCZY24"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);