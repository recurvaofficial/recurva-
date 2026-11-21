import * as admin from 'firebase-admin';

/**
 * Quick Admin Bootstrap Script
 * Creates the user in Firebase Auth, verifies email, assigns { admin: true },
 * and sets up their profiles/{uid} document.
 * 
 * Usage:
 *   npx tsx scripts/create-admin.ts <email> <password> [fullName]
 */

const projectId = process.env.FIREBASE_PROJECT_ID || 'recurva-portal-dev';

// Configure Auth emulator if running locally
if (process.env.FIREBASE_AUTH_EMULATOR_HOST) {
  admin.initializeApp({ projectId });
} else {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    projectId,
  });
}

const db = admin.firestore();

async function createAdmin() {
  const email = process.argv[2];
  const password = process.argv[3];
  const fullName = process.argv[4] || 'Admin';

  if (!email || !password) {
    console.error('Usage: npm run create-admin <email> <password> [fullName]');
    console.error('Password must be at least 12 characters.');
    process.exit(1);
  }

  if (password.length < 12) {
    console.error('Error: Password must be at least 12 characters.');
    process.exit(1);
  }

  try {
    let userRecord;
    try {
      userRecord = await admin.auth().getUserByEmail(email);
      console.log(`User ${email} already exists. Updating credentials and role...`);
      await admin.auth().updateUser(userRecord.uid, {
        password,
        emailVerified: true,
        displayName: fullName,
      });
    } catch {
      userRecord = await admin.auth().createUser({
        email,
        password,
        emailVerified: true,
        displayName: fullName,
      });
      console.log(`Created new user account for ${email}.`);
    }

    const uid = userRecord.uid;

    // Assign { admin: true } Custom Claim
    await admin.auth().setCustomUserClaims(uid, {
      admin: true,
    });

    // Create profile document in Firestore
    await db.collection('profiles').doc(uid).set(
      {
        ownerId: uid,
        email,
        fullName,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    console.log(`\n✓ SUCCESS! Admin Account Ready.`);
    console.log(`  Email:    ${email}`);
    console.log(`  UID:      ${uid}`);
    console.log(`  Role:     { admin: true }`);
    console.log(`  Status:   Email Verified`);
    console.log(`\nYou can now sign in at http://127.0.0.1:5173/portal with these credentials.`);
  } catch (error: any) {
    console.error(`Error bootstrapping admin:`, error.message);
    process.exit(1);
  }
}

createAdmin();
