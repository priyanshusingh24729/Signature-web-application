import React from 'react';
import { FileText, Clock, Users, CheckCircle, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, getStatusColor, formatFileSize } from '../utils/helpers';

/**
 * Document Card Component
 */
export const DocumentCard = ({ document, onDelete }) => {
  const statusIcon = {
    draft: <AlertCircle className="w-4 h-4" />,
    sent: <Clock className="w-4 h-4" />,
    signed: <CheckCircle className="w-4 h-4" />,
    completed: <CheckCircle className="w-4 h-4" />,
  }[document.status];

  const pendingSignatures = document.signers?.filter(
    (s) => s.status === 'pending'
  ).length;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className="p-3 bg-blue-100 rounded-lg">
          <FileText className="w-6 h-6 text-blue-600" />
        </div>

        {/* Content */}
        <div className="flex-1">
          <Link
            to={`/documents/${document._id}`}
            className="text-lg font-semibold text-gray-900 hover:text-blue-600"
          >
            {document.documentName}
          </Link>

          <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-600">
            <span>
              Size: {formatFileSize(document.fileSize)}
            </span>
            <span>
              Uploaded: {formatDate(document.createdAt)}
            </span>
            {document.signers?.length > 0 && (
              <span className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                {document.signers.length} signer(s)
              </span>
            )}
          </div>

          {/* Status */}
          <div className="mt-3 flex items-center gap-2">
            <div
              className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(
                document.status
              )}`}
            >
              {statusIcon}
              {document.status.charAt(0).toUpperCase() +
                document.status.slice(1)}
            </div>

            {pendingSignatures > 0 && (
              <span className="text-xs text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                {pendingSignatures} pending signature(s)
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Link
            to={`/documents/${document._id}`}
            className="px-3 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            View
          </Link>
          <button
            onClick={() => onDelete?.(document._id)}
            className="px-3 py-2 text-sm bg-red-100 text-red-600 rounded hover:bg-red-200"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Documents List Component
 */
export const DocumentsList = ({ documents, onDelete, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading documents...</p>
        </div>
      </div>
    );
  }

  if (!documents || documents.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          No documents found
        </h3>
        <p className="text-gray-600">
          Upload your first PDF to get started
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {documents.map((document) => (
        <DocumentCard
          key={document._id}
          document={document}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};
