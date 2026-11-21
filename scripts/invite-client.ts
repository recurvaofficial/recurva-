import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import * as fs from 'fs';

// Auto-detect service account key file in workspace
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

async function inviteClient() {
  const email = process.argv[2];
  const fullName = process.argv[3] || 'Client';

  if (!email) {
    console.error('Usage: npm run invite-client <email> [fullName]');
    process.exit(1);
  }

  try {
    let userRecord;
    try {
      userRecord = await auth.getUserByEmail(email);
      console.log(`User ${email} already exists. Updating role to client...`);
    } catch {
      // 1. Create client in Firebase Auth
      userRecord = await auth.createUser({
        email,
        emailVerified: true,
        displayName: fullName,
      });
      console.log(`Created new client user record for ${email}.`);
    }

    const uid = userRecord.uid;

    // 2. Set { client: true } Custom Claim
    await auth.setCustomUserClaims(uid, {
      client: true,
    });

    // 3. Create or update profile document in Firestore: profiles/{uid}
    await db.collection('profiles').doc(uid).set(
      {
        ownerId: uid,
        email,
        fullName,
        createdAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    // 4. Generate password reset / activation link
    const setupLink = await auth.generatePasswordResetLink(email);

    console.log(`\n======================================================`);
    console.log(`✓ CLIENT INVITATION CREATED SUCCESSFULLY!`);
    console.log(`======================================================`);
    console.log(`  Client Name:  ${fullName}`);
    console.log(`  Client Email: ${email}`);
    console.log(`  UID:          ${uid}`);
    console.log(`  Custom Claim: { client: true }`);
    console.log(`\n👉 One-Time Password Setup Link (Send to client):`);
    console.log(setupLink);
    console.log(`======================================================\n`);
  } catch (error: any) {
    console.error('Error inviting client:', error.message);
    process.exit(1);
  }
}

inviteClient();
