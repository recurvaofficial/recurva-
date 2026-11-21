import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import * as fs from 'fs';

const files = fs.readdirSync('.');
const saFile = files.find(
  (f) => (f.includes('firebase-adminsdk') || f.includes('serviceAccountKey')) && f.endsWith('.json')
);

if (!saFile) {
  console.error('Error: Service account JSON key not found.');
  process.exit(1);
}

const sa = JSON.parse(fs.readFileSync(saFile, 'utf8'));

const app = initializeApp({
  credential: cert(sa),
  projectId: sa.project_id || 'recurva-website',
});

const auth = getAuth(app);
const db = getFirestore(app);

async function setAdminClaim() {
  const targetEmail = process.argv[2] || 'recurva.official@gmail.com';

  try {
    const user = await auth.getUserByEmail(targetEmail);
    
    // 1. Assign { admin: true } custom claim
    await auth.setCustomUserClaims(user.uid, {
      admin: true,
    });

    // 2. Mark email as verified if not yet verified
    if (!user.emailVerified) {
      await auth.updateUser(user.uid, { emailVerified: true });
    }

    console.log(`\n========================================`);
    console.log(`✓ SUCCESS! Admin Auth Role Configured.`);
    console.log(`========================================`);
    console.log(`  User:           ${targetEmail}`);
    console.log(`  UID:            ${user.uid}`);
    console.log(`  Custom Claims:  { admin: true }`);
    console.log(`  Email Verified: true`);

    // 3. Attempt to create profile document in Firestore
    try {
      await db.collection('profiles').doc(user.uid).set(
        {
          ownerId: user.uid,
          email: targetEmail,
          fullName: 'Muhammad Abdullah (Studio Admin)',
          createdAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
      console.log(`  Firestore Doc:  profiles/${user.uid} (Created)`);
    } catch (fsErr: any) {
      console.log(`  Firestore Doc:  Pending (Enable Firestore in Firebase Console to activate database)`);
    }

    console.log(`\nYou can now sign in at http://127.0.0.1:5173/portal with ${targetEmail}!`);
  } catch (error: any) {
    console.error(`Error granting admin claim:`, error.message);
    process.exit(1);
  }
}

setAdminClaim();
