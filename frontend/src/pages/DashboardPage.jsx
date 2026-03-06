import React, { useEffect, useState } from 'react';
import { Plus, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { DocumentsList } from '../components/DocumentCard';
import { Toast } from '../components/Notifications';
import useDocumentStore from '../contexts/documentStore';

/**
 * Dashboard Page
 */
export const DashboardPage = () => {
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const { documents, setDocuments, removeDocument } = useDocumentStore();

  useEffect(() => {
    fetchDocuments();
  }, [statusFilter]);

  const fetchDocuments = async () => {
    setIsLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }

      const response = await api.get('/documents', { params });
      setDocuments(response.data.documents);
    } catch (error) {
      Toast.error('Failed to fetch documents');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (documentId) => {
    if (!window.confirm('Are you sure? This action cannot be undone.')) {
      return;
    }

    try {
      await api.delete(`/documents/${documentId}`);
      removeDocument(documentId);
      Toast.success('Document deleted');
    } catch (error) {
      Toast.error('Failed to delete document');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Documents</h1>
          <p className="text-gray-600 mt-2">Manage and sign your documents</p>
        </div>
        <Link
          to="/upload"
          className="mt-4 md:mt-0 flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-5 h-5" />
          Upload Document
        </Link>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-600" />
          <label className="text-sm font-medium text-gray-700">Status:</label>
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', 'draft', 'sent', 'signed', 'completed'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                statusFilter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Documents List */}
      <DocumentsList
        documents={documents}
        onDelete={handleDelete}
        isLoading={isLoading}
      />
    </div>
  );
};

export default DashboardPage;
