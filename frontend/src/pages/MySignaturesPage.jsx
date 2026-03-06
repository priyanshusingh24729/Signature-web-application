import React, { useEffect, useState } from 'react';
import { FileSignature, Calendar } from 'lucide-react';
import api from '../utils/api';
import { Toast } from '../components/Notifications';
import { formatDateTime } from '../utils/helpers';

/**
 * My Signatures Page - shows all signatures by current user
 */
export const MySignaturesPage = () => {
  const [signatures, setSignatures] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchSignatures();
  }, []);

  const fetchSignatures = async () => {
    try {
      const response = await api.get('/signatures/user');
      setSignatures(response.data.signatures);
    } catch (error) {
      Toast.error('Failed to load signatures');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">My Signatures</h1>
      <p className="text-gray-600 mb-8">
        All documents you've signed
      </p>

      {signatures.length === 0 ? (
        <div className="text-center py-12">
          <FileSignature className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No signatures yet
          </h3>
          <p className="text-gray-600">
            Documents you sign will appear here
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {signatures.map((signature) => (
            <div
              key={signature._id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <FileSignature className="w-6 h-6 text-green-600" />
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">
                    {signature.documentId?.documentName}
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    {signature.documentId?.fileName}
                  </p>

                  <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      Signed {formatDateTime(signature.timestamp)}
                    </span>
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                      {signature.signatureType.charAt(0).toUpperCase() +
                        signature.signatureType.slice(1)}{' '}
                      Signature
                    </span>
                  </div>
                </div>

                {signature.signatureImage && (
                  <img
                    src={signature.signatureImage}
                    alt="Signature"
                    className="w-32 h-16 object-cover border border-gray-200 rounded"
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MySignaturesPage;
