import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Users, Calendar, FileText, Send } from 'lucide-react';
import api from '../utils/api';
import { PDFViewer } from '../components/PDFViewer';
import { Toast } from '../components/Notifications';
import { formatDate, formatDateTime } from '../utils/helpers';

/**
 * Document Detail Page
 */
export const DocumentDetailPage = () => {
  const { documentId } = useParams();
  const [document, setDocument] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddSigners, setShowAddSigners] = useState(false);
  const [signerEmails, setSignerEmails] = useState('');
  const [isAddingSigners, setIsAddingSigners] = useState(false);

  useEffect(() => {
    fetchDocument();
  }, [documentId]);

  const fetchDocument = async () => {
    try {
      const response = await api.get(`/documents/${documentId}`);
      setDocument(response.data.document);
    } catch (error) {
      Toast.error('Failed to load document');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSigners = async (e) => {
    e.preventDefault();

    if (!signerEmails.trim()) {
      Toast.error('Please enter signer emails');
      return;
    }

    setIsAddingSigners(true);

    try {
      const signers = signerEmails
        .split(',')
        .map((email, index) => ({
          email: email.trim(),
          name: email.trim().split('@')[0],
          signingOrder: index,
        }));

      const response = await api.post(
        `/documents/${documentId}/add-signers`,
        { signers }
      );

      setDocument(response.data.document);
      setSignerEmails('');
      setShowAddSigners(false);
      Toast.success('Signers added and notified');
    } catch (error) {
      Toast.error('Failed to add signers');
    } finally {
      setIsAddingSigners(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!document) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Document not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {document.documentName}
        </h1>
        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
          <span className="flex items-center gap-1">
            <FileText className="w-4 h-4" />
            {document.fileName}
          </span>
          <span>
            Uploaded {formatDate(document.createdAt)}
          </span>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            document.status === 'completed'
              ? 'bg-green-100 text-green-800'
              : document.status === 'sent'
              ? 'bg-blue-100 text-blue-800'
              : 'bg-gray-100 text-gray-800'
          }`}>
            {document.status.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* PDF Viewer */}
        <div className="lg:col-span-2">
          <PDFViewer pdfUrl={document.fileUrl} />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Signers */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Signers
              </h3>
              {document.status === 'draft' && (
                <button
                  onClick={() => setShowAddSigners(!showAddSigners)}
                  className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Add
                </button>
              )}
            </div>

            {showAddSigners && (
              <form onSubmit={handleAddSigners} className="mb-4 space-y-3">
                <textarea
                  value={signerEmails}
                  onChange={(e) => setSignerEmails(e.target.value)}
                  placeholder="Enter email addresses (comma-separated)"
                  className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                  rows="3"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={isAddingSigners}
                    className="flex-1 px-3 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isAddingSigners ? 'Adding...' : 'Add Signers'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddSigners(false)}
                    className="flex-1 px-3 py-2 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {document.signers?.length > 0 ? (
              <div className="space-y-2">
                {document.signers.map((signer, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-gray-50 rounded border border-gray-200"
                  >
                    <p className="font-medium text-sm text-gray-900">
                      {signer.name || signer.email}
                    </p>
                    <p className="text-xs text-gray-600">{signer.email}</p>
                    <span className={`inline-block mt-2 text-xs px-2 py-1 rounded ${
                      signer.status === 'signed'
                        ? 'bg-green-100 text-green-800'
                        : signer.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {signer.status.charAt(0).toUpperCase() +
                        signer.status.slice(1)}
                    </span>
                    {signer.signedAt && (
                      <p className="text-xs text-gray-600 mt-2">
                        Signed: {formatDateTime(signer.signedAt)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-600">
                No signers added yet
              </p>
            )}
          </div>

          {/* Document Info */}
          {document.expiresAt && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Deadline
              </h3>
              <p className="text-sm text-gray-600">
                {formatDate(document.expiresAt)}
              </p>
            </div>
          )}

          {/* Final PDF */}
          {document.finalSignedDocumentUrl && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="font-semibold text-green-900 mb-3">
                Signed Document Ready
              </h3>
              <a
                href={document.finalSignedDocumentUrl}
                download
                className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                <Send className="w-4 h-4" />
                Download Signed PDF
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentDetailPage;
