import express from 'express';
import {
  uploadDocument,
  getDocuments,
  getDocument,
  addSigners,
  updateDocumentStatus,
  deleteDocument,
  getAuditTrail,
} from '../controllers/documentController.js';
import { protect, authorize } from '../middleware/auth.js';
import { logAuditTrail } from '../middleware/auditTrail.js';
import { pdfUpload } from '../utils/fileUpload.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.post('/upload', pdfUpload.single('pdf'), uploadDocument);
router.get('/', getDocuments);
router.get('/:documentId', getDocument);
router.post('/:documentId/add-signers', logAuditTrail('signer_added'), addSigners);
router.patch('/:documentId/status', updateDocumentStatus);
router.delete('/:documentId', deleteDocument);
router.get('/:documentId/audit-trail', getAuditTrail);

export default router;
