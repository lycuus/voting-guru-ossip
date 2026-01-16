// ============================================
// FIREBASE CONFIGURATION
// ============================================
const firebaseConfig = {
    apiKey: "AIzaSyAHamBrmgrUH0OrezAf7j7UWzKyqbP7HWI",
    authDomain: "ossip-voting.firebaseapp.com",
    projectId: "ossip-voting",
    storageBucket: "ossip-voting.firebasestorage.app",
    messagingSenderId: "65254067181",
    appId: "1:65254067181:web:0bc929fbda9a38859e35e4",
    measurementId: "G-5R3CKDHJT4"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

// Reference to collections
const votesCollection = db.collection('votes');
const countersCollection = db.collection('counters');
const usersCollection = db.collection('users'); // Collection untuk data siswa