import mongoose from 'mongoose';

const signatureSchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true,
    },
    signerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    signatureImage: {
      type: String, // Base64 or URL of signature image
      required: true,
    },
    signatureType: {
      type: String,
      enum: ['drawn', 'uploaded', 'typed'],
      required: true,
    },
    signatureData: {
      type: String, // JSON stringified signature data for canvas
    },
    fieldId: String, // Reference to the signature field
    x: Number, // X position on PDF
    y: Number, // Y position on PDF
    width: Number,
    height: Number,
    pageNumber: Number,
    isInitial: {
      type: Boolean,
      default: false,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    ipAddress: String,
    userAgent: String,
    deviceFingerprint: String, // For additional security
  },
  { timestamps: true }
);

export default mongoose.model('Signature', signatureSchema);
