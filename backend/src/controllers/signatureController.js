import Signature from '../models/Signature.js';
import Document from '../models/Document.js';
import AuditLog from '../models/AuditLog.js';
import cloudinary from '../config/cloudinary.js';
import { verifySigningLink } from '../utils/tokenUtils.js';
import { embedSignaturesOnPDF } from '../utils/pdfUtils.js';
import { sendDocumentCompleted } from '../utils/emailUtils.js';

/**
 * @desc Add signature to document
 * @route POST /api/signatures/add
 * @access Private
 */
export const addSignature = async (req, res, next) => {
  try {
    const { documentId, fieldId, signatureImage, signingLinkToken } = req.body;

    // Verify document exists
    const document = await Document.findById(documentId);
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
      });
    }

    // Verify signing link if provided
    let signerEmail = req.user.email;
    if (signingLinkToken) {
      const decoded = verifySigningLink(signingLinkToken);
      if (!decoded) {
        return res.status(401).json({
          success: false,
          message: 'Invalid signing link',
        });
      }
      signerEmail = decoded.signerId;
    }

    // Find the signer in the document
    const signer = document.signers.find((s) => s.email === signerEmail);
    if (!signer) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to sign this document',
      });
    }

    // Upload signature image to Cloudinary
    let signatureUrl = signatureImage;
    if (signatureImage.startsWith('data:image')) {
      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            resource_type: 'auto',
            folder: 'signature-app/signatures',
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );

        uploadStream.end(Buffer.from(signatureImage.split(',')[1], 'base64'));
      });
      signatureUrl = result.secure_url;
    }

    // Create signature record
    const signature = await Signature.create({
      documentId,
      signerId: req.user.id,
      signatureImage: signatureUrl,
      signatureType: req.body.signatureType || 'drawn',
      fieldId,
      x: req.body.x,
      y: req.body.y,
      width: req.body.width,
      height: req.body.height,
      pageNumber: req.body.pageNumber,
      isInitial: req.body.isInitial || false,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    // Update document signer status
    signer.status = 'signed';
    signer.signedAt = new Date();
    signer.signatureId = signature._id;
    signer.ipAddress = req.ip;
    signer.userAgent = req.headers['user-agent'];

    // Update signature field
    const signatureField = document.signatureFields.find((f) => f.fieldId === fieldId);
    if (signatureField) {
      signatureField.completed = true;
    }

    // Check if all signatures are complete
    const allSignersCompleted = document.signers.every((s) => s.status === 'signed');
    if (allSignersCompleted) {
      document.status = 'completed';

      // Generate final signed PDF
      try {
        await generateFinalSignedPDF(document);
      } catch (error) {
        console.error('Error generating final PDF:', error);
      }

      // Send completion notification
      const ownerDoc = await document.populate('uploadedBy');
      try {
        await sendDocumentCompleted(
          ownerDoc.uploadedBy.email,
          document.documentName
        );
      } catch (error) {
        console.error('Email sending error:', error);
      }
    }

    await document.save();

    // Log audit trail
    await AuditLog.create({
      documentId,
      userId: req.user.id,
      action: 'signature_added',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      description: `Signature added to field ${fieldId}`,
    });

    res.status(201).json({
      success: true,
      message: 'Signature added successfully',
      signature,
      documentStatus: document.status,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get signatures for a document
 * @route GET /api/signatures/document/:documentId
 * @access Private
 */
export const getDocumentSignatures = async (req, res, next) => {
  try {
    const { documentId } = req.params;

    const signatures = await Signature.find({ documentId })
      .populate('signerId', 'firstName lastName email');

    res.status(200).json({
      success: true,
      signatures,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get user's signatures
 * @route GET /api/signatures/user
 * @access Private
 */
export const getUserSignatures = async (req, res, next) => {
  try {
    const { skip = 0, limit = 20 } = req.query;

    const signatures = await Signature.find({ signerId: req.user.id })
      .populate('documentId', 'documentName fileName')
      .sort({ createdAt: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit));

    const total = await Signature.countDocuments({ signerId: req.user.id });

    res.status(200).json({
      success: true,
      signatures,
      total,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Decline to sign document
 * @route POST /api/signatures/decline
 * @access Private
 */
export const declineSignature = async (req, res, next) => {
  try {
    const { documentId, reason, signingLinkToken } = req.body;

    const document = await Document.findById(documentId);
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
      });
    }

    // Verify signing link if provided
    let signerEmail = req.user.email;
    if (signingLinkToken) {
      const decoded = verifySigningLink(signingLinkToken);
      if (!decoded) {
        return res.status(401).json({
          success: false,
          message: 'Invalid signing link',
        });
      }
      signerEmail = decoded.signerId;
    }

    const signer = document.signers.find((s) => s.email === signerEmail);
    if (!signer) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to sign this document',
      });
    }

    signer.status = 'declined';

    await document.save();

    // Log audit trail
    await AuditLog.create({
      documentId,
      userId: req.user.id,
      action: 'document_declined',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      description: `Document declined. Reason: ${reason || 'Not provided'}`,
    });

    res.status(200).json({
      success: true,
      message: 'Document signing declined',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Generate final signed PDF
 * Internal function
 */
async function generateFinalSignedPDF(document) {
  try {
    const signatures = await Signature.find({ documentId: document._id });

    // Download original PDF
    const response = await fetch(document.fileUrl);
    const pdfBuffer = await response.buffer();

    // Embed signatures
    const signatureData = signatures.map((sig) => ({
      pageNumber: sig.pageNumber,
      x: sig.x,
      y: sig.y,
      width: sig.width,
      height: sig.height,
      signatureImage: sig.signatureImage,
    }));

    const signedPdfBuffer = await embedSignaturesOnPDF(pdfBuffer, signatureData);

    // Upload final PDF to Cloudinary
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'auto',
          folder: 'signature-app/signed-documents',
          original_filename: `${document.documentName}_signed.pdf`,
        },
        async (error, result) => {
          if (error) {
            reject(error);
          } else {
            // Update document with final PDF URL
            document.finalSignedDocumentUrl = result.secure_url;
            document.status = 'completed';
            await document.save();
            resolve(result);
          }
        }
      );

      uploadStream.end(signedPdfBuffer);
    });
  } catch (error) {
    console.error('Error generating final signed PDF:', error);
    throw error;
  }
}

/**
 * @desc Download final signed document
 * @route GET /api/signatures/download/:documentId
 * @access Private
 */
export const downloadSignedDocument = async (req, res, next) => {
  try {
    const { documentId } = req.params;

    const document = await Document.findById(documentId);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
      });
    }

    if (!document.finalSignedDocumentUrl) {
      return res.status(400).json({
        success: false,
        message: 'Signed document not available yet',
      });
    }

    // Check authorization
    const isOwner = document.uploadedBy.toString() === req.user.id;
    const isSigner = document.signers.some((s) => s.email === req.user.email);

    if (!isOwner && !isSigner) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to download this document',
      });
    }

    // Log audit trail
    await AuditLog.create({
      documentId,
      userId: req.user.id,
      action: 'document_downloaded',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    res.status(200).json({
      success: true,
      downloadUrl: document.finalSignedDocumentUrl,
    });
  } catch (error) {
    next(error);
  }
};
