// Node.js script to register HOD account in Firebase Authentication
// Run with: node register-hod.js
// OR from frontend folder: node ../register-hod.js

const { initializeApp } = require('firebase/app');
const { getAuth, createUserWithEmailAndPassword } = require('firebase/auth');
const { getFirestore, doc, setDoc } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyDNgeuy7iUKMu88z4cmzEvfW_aHCUm1l_4",
  authDomain: "rmk-grading-portal.firebaseapp.com",
  projectId: "rmk-grading-portal",
  storageBucket: "rmk-grading-portal.firebasestorage.app",
  messagingSenderId: "909306893627",
  appId: "1:909306893627:web:1fce9efdb7228a4de1131e",
  measurementId: "G-L8JYYCBFGT"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const HOD_EMAIL = 'hod.csbs@rmkec.ac.in';
const HOD_PASSWORD = 'hod123';
const HOD_NAME = 'Dr. Head of Department';
const DEPARTMENT = 'Computer Science and Business Systems';

async function registerHOD() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║           RMK GRADING PORTAL - HOD REGISTRATION           ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
  
  try {
    // Create HOD user in Firebase Auth
    console.log('Creating HOD authentication account...');
    const userCredential = await createUserWithEmailAndPassword(auth, HOD_EMAIL, HOD_PASSWORD);
    console.log('✓ HOD auth account created successfully');
    console.log(`  UID: ${userCredential.user.uid}`);
    
    // Create HOD document in Firestore
    console.log('\nCreating HOD profile in Firestore...');
    await setDoc(doc(db, 'hods', userCredential.user.uid), {
      email: HOD_EMAIL,
      name: HOD_NAME,
      department: DEPARTMENT,
      role: 'hod',
      createdAt: new Date().toISOString()
    });
    console.log('✓ HOD Firestore profile created');
    
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║                  REGISTRATION COMPLETE                     ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('\n✅ HOD account successfully created!\n');
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║                    LOGIN CREDENTIALS                       ║');
    console.log('╠════════════════════════════════════════════════════════════╣');
    console.log('║  Email:    hod.csbs@rmkec.ac.in                           ║');
    console.log('║  Password: hod123                                          ║');
    console.log('║                                                            ║');
    console.log('║  Access:   /hod-login                                      ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');
    
    process.exit(0);
  } catch (error) {
    if (error.code === 'auth/email-already-in-use') {
      console.log('\n⚠️  HOD account already exists!');
      console.log('\nYou can login with:');
      console.log('  Email:    hod.csbs@rmkec.ac.in');
      console.log('  Password: hod123\n');
      process.exit(0);
    } else {
      console.error('\n❌ Error creating HOD account:', error.message);
      console.error('\nPlease ensure:');
      console.error('  1. Email/Password authentication is enabled in Firebase Console');
      console.error('  2. You have internet connection');
      console.error('  3. Firebase configuration is correct\n');
      process.exit(1);
    }
  }
}

// Run the registration
console.log('Starting HOD registration...\n');
registerHOD().catch((error) => {
  console.error('\n❌ Fatal error:', error);
  process.exit(1);
});
