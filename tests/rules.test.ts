import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { readFileSync } from 'fs';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  query,
  where,
} from 'firebase/firestore';
import { ref, getBytes, uploadBytes } from 'firebase/storage';
import { describe, it, beforeAll, afterAll, beforeEach } from 'vitest';

const PROJECT_ID = 'recurva-portal-dev';

describe('Firebase Security Rules Unit Tests', () => {
  let testEnv: RulesTestEnvironment;

  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        rules: readFileSync('firestore.rules', 'utf8'),
        host: '127.0.0.1',
        port: 8080,
      },
      storage: {
        rules: readFileSync('storage.rules', 'utf8'),
        host: '127.0.0.1',
        port: 9199,
      },
    });
  });

  afterAll(async () => {
    if (testEnv) {
      await testEnv.cleanup();
    }
  });

  beforeEach(async () => {
    if (testEnv) {
      await testEnv.clearFirestore();
      await testEnv.clearStorage();
    }
  });

  // Client 1 Context
  const getClient1Db = () =>
    testEnv.authenticatedContext('client-1', {
      email: 'client1@example.com',
      email_verified: true,
      client: true,
    }).firestore();

  const getClient1Storage = () =>
    testEnv.authenticatedContext('client-1', {
      email: 'client1@example.com',
      email_verified: true,
      client: true,
    }).storage();

  // Client 2 Context
  const getClient2Db = () =>
    testEnv.authenticatedContext('client-2', {
      email: 'client2@example.com',
      email_verified: true,
      client: true,
    }).firestore();

  const getClient2Storage = () =>
    testEnv.authenticatedContext('client-2', {
      email: 'client2@example.com',
      email_verified: true,
      client: true,
    }).storage();

  // Admin with MFA (TOTP second factor completed)
  const getAdminWithMfaDb = () =>
    testEnv.authenticatedContext('admin-1', {
      email: 'admin@recurva.agency',
      email_verified: true,
      admin: true,
      firebase: {
        sign_in_second_factor: 'totp',
      },
    }).firestore();

  const getAdminWithMfaStorage = () =>
    testEnv.authenticatedContext('admin-1', {
      email: 'admin@recurva.agency',
      email_verified: true,
      admin: true,
      firebase: {
        sign_in_second_factor: 'totp',
      },
    }).storage();

  // Admin WITHOUT MFA (Missing second factor)
  const getAdminNoMfaDb = () =>
    testEnv.authenticatedContext('admin-no-mfa', {
      email: 'admin-nomfa@recurva.agency',
      email_verified: true,
      admin: true,
    }).firestore();

  // Uninvited Self-Registered User (No client/admin claims)
  const getUninvitedDb = () =>
    testEnv.authenticatedContext('uninvited-user', {
      email: 'random@gmail.com',
      email_verified: true,
    }).firestore();

  const getUninvitedStorage = () =>
    testEnv.authenticatedContext('uninvited-user', {
      email: 'random@gmail.com',
      email_verified: true,
    }).storage();

  // Unauthenticated Visitor
  const getAnonDb = () => testEnv.unauthenticatedContext().firestore();
  const getAnonStorage = () => testEnv.unauthenticatedContext().storage();

  // 1. Client cross-tenant isolation
  it('1. A client cannot read another client\'s project, update or file', async () => {
    // Seed Client 1 data using bypass
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, 'projects', 'proj-1'), {
        ownerId: 'client-1',
        name: 'Brand Refresh',
        status: 'active',
      });
      await setDoc(doc(db, 'projects', 'proj-1', 'updates', 'up-1'), {
        ownerId: 'client-1',
        title: 'Initial wireframes delivered',
      });
      await setDoc(doc(db, 'files', 'file-1'), {
        ownerId: 'client-1',
        projectId: 'proj-1',
        displayName: 'spec.pdf',
        storagePath: 'clientFiles/client-1/proj-1/rand1.pdf',
      });
    });

    const client1Db = getClient1Db();
    const client2Db = getClient2Db();

    // Client 1 can read their own
    await assertSucceeds(getDoc(doc(client1Db, 'projects', 'proj-1')));
    await assertSucceeds(getDoc(doc(client1Db, 'projects', 'proj-1', 'updates', 'up-1')));
    await assertSucceeds(getDoc(doc(client1Db, 'files', 'file-1')));

    // Client 2 CANNOT read Client 1's items
    await assertFails(getDoc(doc(client2Db, 'projects', 'proj-1')));
    await assertFails(getDoc(doc(client2Db, 'projects', 'proj-1', 'updates', 'up-1')));
    await assertFails(getDoc(doc(client2Db, 'files', 'file-1')));
  });

  // 2. Storage isolation
  it('2. A client cannot read another client\'s storage path or upload into it', async () => {
    const client1Storage = getClient1Storage();
    const client2Storage = getClient2Storage();

    const dummyData = new Uint8Array([1, 2, 3, 4]);

    // Client 1 can upload into their own folder (clientFiles/client-1/...)
    const c1FileRef = ref(client1Storage, 'clientFiles/client-1/proj-1/upload1.pdf');
    await assertSucceeds(
      uploadBytes(c1FileRef, dummyData, { contentType: 'application/pdf' })
    );

    // Client 1 can read their own file
    await assertSucceeds(getBytes(c1FileRef));

    // Client 2 CANNOT read Client 1's file
    const c2ReadCrossRef = ref(client2Storage, 'clientFiles/client-1/proj-1/upload1.pdf');
    await assertFails(getBytes(c2ReadCrossRef));

    // Client 2 CANNOT upload into Client 1's folder
    const c2WriteCrossRef = ref(client2Storage, 'clientFiles/client-1/proj-1/malicious.pdf');
    await assertFails(
      uploadBytes(c2WriteCrossRef, dummyData, { contentType: 'application/pdf' })
    );
  });

  // 3. Role / Claim / Profile tampering
  it('3. A client cannot set or change claims, roles or another user\'s profile', async () => {
    // Seed profiles
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, 'profiles', 'client-1'), {
        ownerId: 'client-1',
        fullName: 'Client One',
        email: 'client1@example.com',
      });
      await setDoc(doc(db, 'profiles', 'client-2'), {
        ownerId: 'client-2',
        fullName: 'Client Two',
        email: 'client2@example.com',
      });
    });

    const client1Db = getClient1Db();

    // Client 1 CANNOT update Client 2's profile
    await assertFails(
      updateDoc(doc(client1Db, 'profiles', 'client-2'), { fullName: 'Hacked' })
    );

    // Client 1 CANNOT tamper with role or add unallowed fields to their own profile
    await assertFails(
      updateDoc(doc(client1Db, 'profiles', 'client-1'), {
        fullName: 'Client One',
        role: 'admin',
        admin: true,
      })
    );

    // Client 1 CAN update only fullName
    await assertSucceeds(
      updateDoc(doc(client1Db, 'profiles', 'client-1'), {
        fullName: 'Client One Updated',
      })
    );
  });

  // 4. Uninvited user protection
  it('4. A signed-in user with no client claim (uninvited self-registered) can read and write nothing', async () => {
    // Seed project
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, 'projects', 'proj-1'), {
        ownerId: 'client-1',
        name: 'Secret Project',
      });
    });

    const uninvitedDb = getUninvitedDb();
    const uninvitedStorage = getUninvitedStorage();

    // Cannot read any project, file, or profile
    await assertFails(getDoc(doc(uninvitedDb, 'projects', 'proj-1')));
    await assertFails(getDoc(doc(uninvitedDb, 'profiles', 'client-1')));

    // Cannot write any project, file, or profile
    await assertFails(
      setDoc(doc(uninvitedDb, 'projects', 'proj-uninvited'), {
        ownerId: 'uninvited-user',
        name: 'Unauthorized',
      })
    );

    // Cannot upload to storage
    const storageRef = ref(uninvitedStorage, 'clientFiles/uninvited-user/proj/file.pdf');
    await assertFails(
      uploadBytes(storageRef, new Uint8Array([1, 2]), { contentType: 'application/pdf' })
    );
  });

  // 5. Signed-out visitor
  it('5. A signed-out visitor can read nothing', async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, 'projects', 'proj-1'), {
        ownerId: 'client-1',
        name: 'Secret Project',
      });
    });

    const anonDb = getAnonDb();
    const anonStorage = getAnonStorage();

    await assertFails(getDoc(doc(anonDb, 'projects', 'proj-1')));
    await assertFails(getDoc(doc(anonDb, 'profiles', 'client-1')));
    await assertFails(getBytes(ref(anonStorage, 'clientFiles/client-1/proj-1/upload1.pdf')));
  });

  // 6. Query filtering requirement
  it('6. A client query without the ownerId filter is denied', async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, 'projects', 'proj-1'), {
        ownerId: 'client-1',
        name: 'Client 1 Project',
      });
      await setDoc(doc(db, 'projects', 'proj-2'), {
        ownerId: 'client-2',
        name: 'Client 2 Project',
      });
    });

    const client1Db = getClient1Db();

    // Querying the whole collection without ownerId filter is DENIED by rules
    const unfilteredQuery = collection(client1Db, 'projects');
    await assertFails(getDocs(unfilteredQuery));

    // Querying with where("ownerId", "==", "client-1") SUCCEEDS
    const filteredQuery = query(
      collection(client1Db, 'projects'),
      where('ownerId', '==', 'client-1')
    );
    await assertSucceeds(getDocs(filteredQuery));
  });

  // 7. Admin permissions & MFA second-factor requirement
  it('7. An admin can read and write everything, but only with the admin claim and a second-factor sign-in', async () => {
    const adminWithMfaDb = getAdminWithMfaDb();
    const adminWithMfaStorage = getAdminWithMfaStorage();
    const adminNoMfaDb = getAdminNoMfaDb();

    // Admin WITHOUT MFA is DENIED (isAdmin() requires sign_in_second_factor)
    await assertFails(
      setDoc(doc(adminNoMfaDb, 'projects', 'admin-proj-nomfa'), {
        ownerId: 'client-1',
        name: 'No MFA Attempt',
      })
    );

    // Admin WITH MFA SUCCEEDS in creating projects, updates, and managing any profile
    await assertSucceeds(
      setDoc(doc(adminWithMfaDb, 'projects', 'admin-proj-1'), {
        ownerId: 'client-1',
        name: 'Admin Created Project',
        status: 'active',
      })
    );

    await assertSucceeds(
      setDoc(doc(adminWithMfaDb, 'projects', 'admin-proj-1', 'updates', 'up-admin'), {
        ownerId: 'client-1',
        title: 'Admin update',
      })
    );

    await assertSucceeds(
      setDoc(doc(adminWithMfaDb, 'profiles', 'new-client'), {
        ownerId: 'new-client',
        fullName: 'Created by Admin',
      })
    );

    // Admin WITH MFA can read all client files and storage
    const adminStorageRef = ref(adminWithMfaStorage, 'clientFiles/client-1/proj-1/test.pdf');
    await assertSucceeds(
      uploadBytes(adminStorageRef, new Uint8Array([1, 2]), { contentType: 'application/pdf' })
    );
    await assertSucceeds(getBytes(adminStorageRef));
  });
});
