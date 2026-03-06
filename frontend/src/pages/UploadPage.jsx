import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText } from 'lucide-react';
import api from '../utils/api';
import { Toast } from '../components/Notifications';
import useDocumentStore from '../contexts/documentStore';
import { formatFileSize } from '../utils/helpers';

/**
 * Upload Document Page
 */
export const UploadPage = () => {
  const [file, setFile] = useState(null);
  const [formData, setFormData] = useState({
    documentName: '',
    ccEmails: '',
    message: '',
    expiresAt: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const navigate = useNavigate();
  const { addDocument } = useDocumentStore();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile?.type === 'application/pdf') {
      setFile(droppedFile);
      setFormData((prev) => ({
        ...prev,
        documentName: prev.documentName || droppedFile.name.replace('.pdf', ''),
      }));
    } else {
      Toast.error('Please drop a PDF file');
    }
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile?.type === 'application/pdf') {
      setFile(selectedFile);
      setFormData((prev) => ({
        ...prev,
        documentName: prev.documentName || selectedFile.name.replace('.pdf', ''),
      }));
    } else {
      Toast.error('Please select a PDF file');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      Toast.error('Please select a PDF file');
      return;
    }

    if (!formData.documentName.trim()) {
      Toast.error('Please enter a document name');
      return;
    }

    setIsLoading(true);

    try {
      const uploadFormData = new FormData();
      uploadFormData.append('pdf', file);
      uploadFormData.append('documentName', formData.documentName);
      uploadFormData.append('ccEmails', formData.ccEmails);
      uploadFormData.append('message', formData.message);
      uploadFormData.append('expiresAt', formData.expiresAt);

      const response = await api.post('/documents/upload', uploadFormData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      addDocument(response.data.document);
      Toast.success('Document uploaded successfully');
      navigate(`/documents/${response.data.document._id}`);
    } catch (error) {
      Toast.error(
        error.response?.data?.message || 'Failed to upload document'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Document</h1>
      <p className="text-gray-600 mb-8">
        Upload a PDF to start the signing process
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* File Upload */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition ${
            isDragging
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
        >
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileSelect}
            className="hidden"
            id="pdf-input"
          />
          <label htmlFor="pdf-input" className="cursor-pointer">
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-900">
              {file ? file.name : 'Drag your PDF here or click to select'}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              Supports PDF files up to 50MB
            </p>
          </label>
        </div>

        {file && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center gap-3">
            <FileText className="w-5 h-5 text-blue-600" />
            <div>
              <p className="font-medium text-blue-900">{file.name}</p>
              <p className="text-sm text-blue-700">
                {formatFileSize(file.size)}
              </p>
            </div>
          </div>
        )}

        {/* Document Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Document Name *
          </label>
          <input
            type="text"
            name="documentName"
            value={formData.documentName}
            onChange={handleChange}
            placeholder="e.g., Contract Agreement"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {/* Message */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Message to Signers
          </label>
          <textarea
            name="message"
            value={formData.message}
            onChange={handleChange}
            placeholder="Add a message for signers..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-24"
          />
        </div>

        {/* CC Emails */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            CC Emails (comma-separated)
          </label>
          <input
            type="text"
            name="ccEmails"
            value={formData.ccEmails}
            onChange={handleChange}
            placeholder="email1@example.com, email2@example.com"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Expiry Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Signing Deadline
          </label>
          <input
            type="datetime-local"
            name="expiresAt"
            value={formData.expiresAt}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading || !file}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2 rounded-lg transition"
        >
          {isLoading ? 'Uploading...' : 'Upload Document'}
        </button>
      </form>
    </div>
  );
};

export default UploadPage;
