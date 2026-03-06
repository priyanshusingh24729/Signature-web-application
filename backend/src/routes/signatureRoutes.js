import express from 'express';
import {
  addSignature,
  getDocumentSignatures,
  getUserSignatures,
  declineSignature,
  downloadSignedDocument,
} from '../controllers/signatureController.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { logAuditTrail } from '../middleware/auditTrail.js';

const router = express.Router();

// Add signature - can be authenticated or via signing link
router.post('/add', optionalAuth, logAuditTrail('signature_added'), addSignature);

// Decline signature
router.post('/decline', optionalAuth, logAuditTrail('document_declined'), declineSignature);

// Authenticated routes
router.use(protect);

router.get('/document/:documentId', getDocumentSignatures);
router.get('/user', getUserSignatures);
router.get('/download/:documentId', downloadSignedDocument);

export default router;
