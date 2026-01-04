// Node.js script to register all 64 students in Firebase Authentication
// Run with: node register-students.js
// OR from frontend folder: node ../register-students.js
// Make sure Firebase is installed (already installed in frontend/node_modules)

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

const studentNames = [
  'AFRITH SULTHAN A',
  'ASHWIN KARTHIKEYAN PRABAHAR RAJU',
  'ASRITH R',
  'ATMAKURI BHUVANESH',
  'B RAJESH',
  'BALAPRIYAN R',
  'BRIJESH M',
  'CHRISTY JENEFA J',
  'DARSHINI K',
  'DEEPAK A',
  'DEEPIKA D',
  'DIVYA SHRI S',
  'DUSHYANTH N',
  'kushal G',
  'GNANABALAN D',
  'GOWSHALYA T',
  'GURRAMMAGARI REVANTH KUMAR',
  'HARHINI K A',
  'HARIPRASATH A U',
  'HARISH A',
  'HARSHINI CHIRAMANI',
  'JILLA SIVA SAI AKSHAY GUPTHA',
  'JOSHIKA S',
  'JUDSON SAMUEL Y',
  'KAMATHAM SRAVAN KUMAR',
  'KANCHARLA LIKITHA',
  'KAVIN S',
  'KISHORE KUMAR M',
  'M RATHINAVEL',
  'MAHA SWETHA B',
  'MAHASHRI BALAKRISHNAN',
  'MOHAMMED YASIR HAMEED M',
  'MOHITHAA N',
  'MONESH B',
  'MONIKA KRISHNA',
  'NISHANTH D',
  'PAVITHRA M',
  'PRAVEEN STEPHEN D',
  'RAMALA SAI TARUN REDDY',
  'RANJANI Y',
  'RETHIKA V',
  'RISHVANTH A',
  'SAICHANDINI R',
  'SAITEJASRI K',
  'SAKAMURI LOHITH',
  'SANDEEP M',
  'SANDHYA M',
  'SANJAY B',
  'SANJAY J',
  'SAVARNA K',
  'SAVITHRI DEVI V',
  'SHAIK ARSHAD',
  'SUSHMITHA B',
  'THANGASAKTHI M',
  'UDHAYAKUMAR S',
  'VAISHNAVI D',
  'VENKATA SAI PAVANKUMAR REDDY M',
  'VIGNESH E',
  'VISHNU VARMAN P',
  'YASWANTHAN B R',
  'CHAITHANYA TEJA A',
  'MUDDUREDDY NITHIN REDDY',
  'PULIVARTHI MANISHA',
  'NIVETHA K'
];

const DEFAULT_PASSWORD = 'rmkec123';

async function registerStudent(regNo, name) {
  const email = `${regNo}@rmkec.ac.in`;
  
  try {
    // Create user in Firebase Auth
    await createUserWithEmailAndPassword(auth, email, DEFAULT_PASSWORD);
    console.log(`✓ Created auth account for ${regNo} - ${name}`);
    
    // Create student document in Firestore
    await setDoc(doc(db, 'students', regNo), {
      regNo: regNo,
      name: name,
      email: email,
      createdAt: new Date().toISOString()
    });
    console.log(`✓ Created Firestore document for ${regNo}`);
    
    return { success: true, regNo, name };
  } catch (error) {
    if (error.code === 'auth/email-already-in-use') {
      console.log(`⚠ ${regNo} already exists, skipping...`);
      return { success: true, regNo, name, skipped: true };
    }
    console.error(`✗ Error creating ${regNo}:`, error.message);
    return { success: false, regNo, name, error: error.message };
  }
}

async function registerAllStudents() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║        RMK GRADING PORTAL - STUDENT REGISTRATION          ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
  console.log(`Total students to register: ${studentNames.length}\n`);
  
  const results = {
    created: 0,
    skipped: 0,
    failed: 0,
    errors: []
  };
  
  for (let i = 0; i < studentNames.length; i++) {
    const regNo = `111723202${String(i + 1).padStart(3, '0')}`;
    const name = studentNames[i];
    
    console.log(`\n[${i + 1}/${studentNames.length}] Processing ${regNo} - ${name}`);
    
    const result = await registerStudent(regNo, name);
    
    if (result.success) {
      if (result.skipped) {
        results.skipped++;
      } else {
        results.created++;
      }
    } else {
      results.failed++;
      results.errors.push({ regNo, name, error: result.error });
    }
    
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║                  REGISTRATION COMPLETE                     ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  console.log(`\n✓ Successfully created: ${results.created}`);
  console.log(`⚠ Skipped (already exist): ${results.skipped}`);
  console.log(`✗ Failed: ${results.failed}`);
  
  if (results.errors.length > 0) {
    console.log('\n❌ Errors:');
    results.errors.forEach(err => {
      console.log(`  - ${err.regNo}: ${err.error}`);
    });
  }
  
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║                    LOGIN CREDENTIALS                       ║');
  console.log('╠════════════════════════════════════════════════════════════╣');
  console.log('║  Username: Register number (e.g., 111723202001)           ║');
  console.log('║  Password: rmkec123                                        ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
  
  process.exit(0);
}

// Run the registration
registerAllStudents().catch((error) => {
  console.error('\n❌ Fatal error:', error);
  process.exit(1);
});
