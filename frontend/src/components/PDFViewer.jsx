import React, { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { ChevronLeft, ChevronRight, Loader } from 'lucide-react';

// Setup PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

/**
 * PDF Viewer component
 */
export const PDFViewer = ({ pdfUrl, onSignatureFieldClick }) => {
  const [numPages, setNumPages] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const onLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    setIsLoading(false);
  };

  const previousPage = () => {
    setCurrentPage(Math.max(currentPage - 1, 1));
  };

  const nextPage = () => {
    setCurrentPage(Math.min(currentPage + 1, numPages || 1));
  };

  const handlePageClick = (e) => {
    if (!onSignatureFieldClick) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    onSignatureFieldClick({
      x,
      y,
      pageNumber: currentPage,
    });
  };

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      {/* PDF Container */}
      <div className="bg-gray-100 relative overflow-auto max-h-[600px]">
        {isLoading && (
          <div className="flex items-center justify-center h-96">
            <Loader className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        )}
        <Document
          file={pdfUrl}
          onLoadSuccess={onLoadSuccess}
          onLoadError={(error) => console.error('PDF Load Error:', error)}
          loading={null}
        >
          <div className="flex justify-center p-4">
            <div
              onClick={handlePageClick}
              className={onSignatureFieldClick ? 'cursor-crosshair' : ''}
            >
              <Page
                pageNumber={currentPage}
                width={500}
              />
            </div>
          </div>
        </Document>
      </div>

      {/* Controls */}
      <div className="bg-white border-t border-gray-200 p-4 flex items-center justify-between">
        <button
          onClick={previousPage}
          disabled={currentPage === 1}
          className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 rounded"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        <span className="text-sm text-gray-600">
          Page {currentPage}{numPages && ` of ${numPages}`}
        </span>

        <button
          onClick={nextPage}
          disabled={!numPages || currentPage === numPages}
          className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 rounded"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
