import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    documentName: {
      type: String,
      required: true,
      trim: true,
    },
    fileUrl: {
      type: String,
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    fileHash: {
      type: String, // For document integrity verification
      required: true,
    },
    mimeType: {
      type: String,
      default: 'application/pdf',
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['draft', 'sent', 'signed', 'completed'],
      default: 'draft',
    },
    signers: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        email: String,
        name: String,
        signingOrder: Number,
        status: {
          type: String,
          enum: ['pending', 'signed', 'declined', 'expired'],
          default: 'pending',
        },
        signedAt: Date,
        signatureId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Signature',
        },
        signingLink: String,
        signingLinkExpiry: Date,
        ipAddress: String,
        userAgent: String,
      },
    ],
    signatureFields: [
      {
        fieldId: String,
        fieldType: {
          type: String,
          enum: ['signature', 'initial', 'text', 'checkbox', 'date'],
        },
        x: Number,
        y: Number,
        width: Number,
        height: Number,
        pageNumber: Number,
        required: {
          type: Boolean,
          default: true,
        },
        assignedTo: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        completed: {
          type: Boolean,
          default: false,
        },
      },
    ],
    finalSignedDocumentUrl: String, // URL of the final signed PDF
    expiresAt: Date, // Document signing deadline
    reminderSettings: {
      enabled: Boolean,
      frequency: {
        type: String,
        enum: ['daily', 'weekly', 'never'],
      },
      lastReminderSent: Date,
    },
    ccEmails: [String], // CC recipients
    message: String, // Message sent to signers
    templateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Template',
    },
    requiresAllSignatures: {
      type: Boolean,
      default: true,
    },
    requiresAllInitials: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Index for faster queries
documentSchema.index({ uploadedBy: 1 });
documentSchema.index({ status: 1 });
documentSchema.index({ 'signers.email': 1 });

export default mongoose.model('Document', documentSchema);
