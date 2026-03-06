import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { PDFViewer } from '../components/PDFViewer';
import { SignatureCanvas } from '../components/SignatureCanvas';
import { Toast } from '../components/Notifications';
import { formatDate } from '../utils/helpers';

/**
 * Signing Page - for signers to sign documents
 */
export const SigningPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const signingToken = searchParams.get('token');

  const [document, setDocument] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSignatureField, setSelectedSignatureField] = useState(null);
  const [signingMode, setSigningMode] = useState('draw'); // draw, upload, type
  const [signature, setSignature] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const signatureCanvasRef = useRef(null);
  const [showSignatureModal, setShowSignatureModal] = useState(false);

  useEffect(() => {
    if (!signingToken) {
      Toast.error('Invalid signing link');
      navigate('/');
      return;
    }

    // In a real app, you would verify the token and fetch the document
    // For now, this is a demo implementation
    // fetchDocument();
  }, [signingToken, navigate]);

  const handleSignatureFieldClick = (position) => {
    setSelectedSignatureField(position);
    setShowSignatureModal(true);
  };

  const handleSaveSignature = async () => {
    if (!signature) {
      Toast.error('Please create or upload a signature');
      return;
    }

    setIsSubmitting(true);

    try {
      // Submit signature to backend
      await api.post('/signatures/add', {
        documentId: document._id,
        fieldId: selectedSignatureField.fieldId,
        signatureImage: signature,
        signatureType: signingMode,
        x: selectedSignatureField.x,
        y: selectedSignatureField.y,
        pageNumber: selectedSignatureField.pageNumber,
        width: 100,
        height: 50,
        signingLinkToken: signingToken,
      });

      Toast.success('Signature added successfully');
      setShowSignatureModal(false);
      setSignature(null);

      // Refresh document or redirect
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (error) {
      Toast.error('Failed to submit signature');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Sign Document
        </h1>

        {document && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* PDF with signature fields */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-sm text-gray-600 mb-4">
                  Click on signature fields to add your signature
                </p>
                <PDFViewer
                  pdfUrl={document.fileUrl}
                  onSignatureFieldClick={handleSignatureFieldClick}
                />
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                Signing Information
              </h3>
              <div className="space-y-4 text-sm text-gray-600">
                <div>
                  <p className="font-medium text-gray-900">Document</p>
                  <p>{document.documentName}</p>
                </div>
                {document.expiresAt && (
                  <div>
                    <p className="font-medium text-gray-900">Expires</p>
                    <p>{formatDate(document.expiresAt)}</p>
                  </div>
                )}
                <div className="bg-blue-50 border border-blue-200 rounded p-3">
                  <p className="font-medium text-blue-900 text-xs">
                    Instructions
                  </p>
                  <ul className="mt-2 space-y-1 text-blue-800">
                    <li>• Click on a signature field on the PDF</li>
                    <li>• Draw your signature or upload an image</li>
                    <li>• Click Save to confirm</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Signature Modal */}
        {showSignatureModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Create Your Signature
              </h2>

              {/* Mode Selector */}
              <div className="flex gap-3 mb-6">
                <button
                  onClick={() => setSigningMode('draw')}
                  className={`px-4 py-2 rounded-lg font-medium ${
                    signingMode === 'draw'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Draw
                </button>
                <button
                  onClick={() => setSigningMode('upload')}
                  className={`px-4 py-2 rounded-lg font-medium ${
                    signingMode === 'upload'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Upload
                </button>
                <button
                  onClick={() => setSigningMode('type')}
                  className={`px-4 py-2 rounded-lg font-medium ${
                    signingMode === 'type'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Type
                </button>
              </div>

              {/* Draw Mode */}
              {signingMode === 'draw' && (
                <SignatureCanvas
                  ref={signatureCanvasRef}
                  onSave={(sig) => setSignature(sig)}
                />
              )}

              {/* Upload Mode */}
              {signingMode === 'upload' && (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mb-6">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          setSignature(event.target.result);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                    id="signature-upload"
                  />
                  <label htmlFor="signature-upload" className="cursor-pointer">
                    <p className="text-gray-600">
                      Click to upload signature image
                    </p>
                  </label>
                </div>
              )}

              {/* Type Mode */}
              {signingMode === 'type' && (
                <div className="mb-6">
                  <input
                    type="text"
                    placeholder="Type your name as signature"
                    onChange={(e) => {
                      // Create a canvas with typed signature
                      const canvas = document.createElement('canvas');
                      canvas.width = 300;
                      canvas.height = 100;
                      const ctx = canvas.getContext('2d');
                      ctx.font = 'italic 48px Brush Script MT, cursive';
                      ctx.fillText(e.target.value, 10, 60);
                      setSignature(canvas.toDataURL());
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              {/* Preview */}
              {signature && (
                <div className="mb-6">
                  <p className="text-sm font-medium text-gray-700 mb-2">Preview</p>
                  <img
                    src={signature}
                    alt="Signature preview"
                    className="max-w-full border border-gray-300 rounded-lg"
                  />
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={handleSaveSignature}
                  disabled={!signature || isSubmitting}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
                >
                  {isSubmitting ? 'Saving...' : 'Save Signature'}
                </button>
                <button
                  onClick={() => {
                    setShowSignatureModal(false);
                    setSignature(null);
                  }}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SigningPage;
