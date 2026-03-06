import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    action: {
      type: String,
      enum: [
        'document_created',
        'document_sent',
        'document_signed',
        'document_viewed',
        'signature_added',
        'signature_field_added',
        'signer_added',
        'signer_removed',
        'document_declined',
        'document_expired',
        'access_denied',
        'document_downloaded',
      ],
      required: true,
    },
    description: String,
    ipAddress: String,
    userAgent: String,
    timestamp: {
      type: Date,
      default: Date.now,
    },
    metadata: mongoose.Schema.Types.Mixed, // Flexible field for additional data
  },
  { timestamps: false }
);

// TTL index to auto-delete logs after 2 years
auditLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 63072000 });

export default mongoose.model('AuditLog', auditLogSchema);
