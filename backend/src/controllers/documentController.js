import Document from '../models/Document.js';
import Signature from '../models/Signature.js';
import AuditLog from '../models/AuditLog.js';
import cloudinary from '../config/cloudinary.js';
import { generateSigningLink, verifySigningLink } from '../utils/tokenUtils.js';
import { sendSigningRequest, sendDocumentCompleted } from '../utils/emailUtils.js';
import { hashFile } from '../utils/hashUtils.js';
import { embedSignaturesOnPDF } from '../utils/pdfUtils.js';

/**
 * @desc Upload a PDF document
 * @route POST /api/documents/upload
 * @access Private
 */
export const uploadDocument = async (req, res, next) => {
  try {
    const { documentName, ccEmails, expiresAt, message } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No PDF file uploaded',
      });
    }

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'auto',
          folder: 'signature-app/documents',
          original_filename: req.file.originalname,
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      uploadStream.end(req.file.buffer);
    });

    // Generate file hash
    const fileHash = hashFile(req.file.buffer);

    // Normalize ccEmails: accept JSON-array string, comma-separated string, or array
    let ccList = [];
    if (ccEmails) {
      try {
        if (typeof ccEmails === 'string') {
          const trimmed = ccEmails.trim();
          if (trimmed.startsWith('[')) {
            ccList = JSON.parse(trimmed);
          } else {
            ccList = trimmed.split(',').map((s) => s.trim()).filter(Boolean);
          }
        } else if (Array.isArray(ccEmails)) {
          ccList = ccEmails.map((s) => String(s).trim()).filter(Boolean);
        }
      } catch (err) {
        ccList = [];
      }
    }

    // Create document record
    const document = await Document.create({
      documentName,
      fileUrl: result.secure_url,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      fileHash,
      mimeType: req.file.mimetype,
      uploadedBy: req.user.id,
      ccEmails: ccList,
      message,
      expiresAt,
    });

    // Log audit trail
    await AuditLog.create({
      documentId: document._id,
      userId: req.user.id,
      action: 'document_created',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      description: `Document "${documentName}" uploaded`,
    });

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      document,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get all documents for current user
 * @route GET /api/documents
 * @access Private
 */
export const getDocuments = async (req, res, next) => {
  try {
    const { status, skip = 0, limit = 10 } = req.query;

    const query = {
      $or: [
        { uploadedBy: req.user.id },
        { 'signers.email': req.user.email },
      ],
    };

    if (status) {
      query.status = status;
    }

    const documents = await Document.find(query)
      .populate('uploadedBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit));

    const total = await Document.countDocuments(query);

    res.status(200).json({
      success: true,
      documents,
      total,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get a specific document
 * @route GET /api/documents/:documentId
 * @access Private
 */
export const getDocument = async (req, res, next) => {
  try {
    const { documentId } = req.params;

    const document = await Document.findById(documentId)
      .populate('uploadedBy', 'firstName lastName email')
      .populate('signers.userId', 'firstName lastName email signature Image');

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
      });
    }

    // Check authorization
    const isOwner = document.uploadedBy._id.toString() === req.user.id;
    const isSigner = document.signers.some((s) => s.email === req.user.email);

    if (!isOwner && !isSigner) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this document',
      });
    }

    // Log document view
    await AuditLog.create({
      documentId: document._id,
      userId: req.user.id,
      action: 'document_viewed',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    res.status(200).json({
      success: true,
      document,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Add signers to document
 * @route POST /api/documents/:documentId/add-signers
 * @access Private (Owner only)
 */
export const addSigners = async (req, res, next) => {
  try {
    const { documentId } = req.params;
    const { signers } = req.body; // Array of {email, name, signingOrder}

    const document = await Document.findById(documentId);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
      });
    }

    if (document.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only document owner can add signers',
      });
    }

    // Add signers
    for (const signer of signers) {
      const signingLink = generateSigningLink(
        document._id,
        signer.email,
        process.env.SIGNING_LINK_EXPIRE || '7d'
      );

      document.signers.push({
        email: signer.email,
        name: signer.name,
        signingOrder: signer.signingOrder || 0,
        signingLink,
        signingLinkExpiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });

      // Send signing request email
      try {
        await sendSigningRequest(
          signer.email,
          `${process.env.CLIENT_URL}/sign?token=${signingLink}`,
          document.documentName,
          document.message
        );
      } catch (error) {
        console.error('Failed to send signing request email:', error);
      }
    }

    document.status = 'sent';
    await document.save();

    // Log audit trail
    await AuditLog.create({
      documentId: document._id,
      userId: req.user.id,
      action: 'signer_added',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      description: `${signers.length} signer(s) added`,
    });

    res.status(200).json({
      success: true,
      message: 'Signers added and notifications sent',
      document,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Update document status
 * @route PATCH /api/documents/:documentId/status
 * @access Private
 */
export const updateDocumentStatus = async (req, res, next) => {
  try {
    const { documentId } = req.params;
    const { status } = req.body;

    const document = await Document.findById(documentId);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
      });
    }

    // Validate status transition
    const validStatuses = ['draft', 'sent', 'signed', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
      });
    }

    document.status = status;
    await document.save();

    // Log audit trail
    await AuditLog.create({
      documentId: document._id,
      userId: req.user.id,
      action: 'document_status_updated',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      description: `Status changed to ${status}`,
    });

    res.status(200).json({
      success: true,
      message: 'Document status updated',
      document,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Delete a document
 * @route DELETE /api/documents/:documentId
 * @access Private (Owner only)
 */
export const deleteDocument = async (req, res, next) => {
  try {
    const { documentId } = req.params;

    const document = await Document.findById(documentId);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
      });
    }

    if (document.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only document owner can delete',
      });
    }

    // Delete from Cloudinary
    const publicId = document.fileUrl.split('/').pop().split('.')[0];
    await cloudinary.uploader.destroy(`signature-app/documents/${publicId}`);

    await Document.findByIdAndDelete(documentId);

    res.status(200).json({
      success: true,
      message: 'Document deleted',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get document audit trail
 * @route GET /api/documents/:documentId/audit-trail
 * @access Private
 */
export const getAuditTrail = async (req, res, next) => {
  try {
    const { documentId } = req.params;
    const { skip = 0, limit = 20 } = req.query;

    const auditLogs = await AuditLog.find({ documentId })
      .populate('userId', 'firstName lastName email')
      .sort({ timestamp: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit));

    const total = await AuditLog.countDocuments({ documentId });

    res.status(200).json({
      success: true,
      auditLogs,
      total,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};
