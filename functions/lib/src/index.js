"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSignedFileUrl = exports.inviteClient = void 0;
const admin = __importStar(require("firebase-admin"));
const https_1 = require("firebase-functions/v2/https");
admin.initializeApp();
const db = admin.firestore();
const storage = admin.storage();
/**
 * Callable Function: inviteClient (Admin only)
 * - Verifies caller has admin claim, verified email, and completed MFA second factor.
 * - Creates user in Firebase Auth.
 * - Sets custom claim: { client: true }.
 * - Creates profile in Firestore: profiles/{uid}.
 * - Generates setup/password reset link for the client.
 */
exports.inviteClient = (0, https_1.onCall)(async (request) => {
    const auth = request.auth;
    if (!auth) {
        throw new https_1.HttpsError('unauthenticated', 'User must be authenticated.');
    }
    const token = auth.token;
    const isEmailVerified = token.email_verified === true;
    const isAdmin = token.admin === true;
    // Second factor check (TOTP or phone)
    const hasMfa = token.firebase?.sign_in_second_factor != null;
    if (!isAdmin || !isEmailVerified || !hasMfa) {
        throw new https_1.HttpsError('permission-denied', 'Requires verified admin account with second-factor authentication.');
    }
    const { email, fullName } = request.data;
    if (!email || !fullName || typeof email !== 'string' || typeof fullName !== 'string') {
        throw new https_1.HttpsError('invalid-argument', 'Valid email and fullName are required.');
    }
    try {
        // 1. Create client user in Firebase Auth (email-verified by invite)
        const userRecord = await admin.auth().createUser({
            email,
            emailVerified: true,
            displayName: fullName,
        });
        const uid = userRecord.uid;
        // 2. Set Custom Claim: { client: true }
        await admin.auth().setCustomUserClaims(uid, { client: true });
        // 3. Create initial profile document: profiles/{uid}
        await db.collection('profiles').doc(uid).set({
            ownerId: uid,
            email,
            fullName,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        // 4. Generate password setup / reset link
        const setupLink = await admin.auth().generatePasswordResetLink(email);
        return {
            uid,
            email,
            fullName,
            setupLink,
        };
    }
    catch (error) {
        throw new https_1.HttpsError('internal', error.message || 'Failed to invite client.');
    }
});
/**
 * Callable Function: getSignedFileUrl
 * - Generates a 60-second temporary signed download URL for private files.
 * - Verifies ownership or admin permissions before issuing the URL.
 */
exports.getSignedFileUrl = (0, https_1.onCall)(async (request) => {
    const auth = request.auth;
    if (!auth) {
        throw new https_1.HttpsError('unauthenticated', 'Authentication required.');
    }
    const token = auth.token;
    const isEmailVerified = token.email_verified === true;
    const isAdmin = token.admin === true && token.firebase?.sign_in_second_factor != null;
    const isClient = token.client === true;
    if (!isEmailVerified || (!isAdmin && !isClient)) {
        throw new https_1.HttpsError('permission-denied', 'Verified role required.');
    }
    const { fileId } = request.data;
    if (!fileId || typeof fileId !== 'string') {
        throw new https_1.HttpsError('invalid-argument', 'fileId is required.');
    }
    const fileDoc = await db.collection('files').doc(fileId).get();
    if (!fileDoc.exists) {
        throw new https_1.HttpsError('not-found', 'Item not found.');
    }
    const data = fileDoc.data();
    // Client can only generate signed URLs for their own files
    if (!isAdmin && data.ownerId !== auth.uid) {
        throw new https_1.HttpsError('not-found', 'Item not found.');
    }
    const storagePath = data.storagePath;
    if (!storagePath) {
        throw new https_1.HttpsError('failed-precondition', 'File has no storagePath.');
    }
    try {
        const bucket = storage.bucket();
        const file = bucket.file(storagePath);
        // 60-second expiration per security requirements
        const [signedUrl] = await file.getSignedUrl({
            action: 'read',
            expires: Date.now() + 60 * 1000,
        });
        return { signedUrl };
    }
    catch (error) {
        throw new https_1.HttpsError('internal', error.message || 'Could not generate signed URL.');
    }
});
//# sourceMappingURL=index.js.map