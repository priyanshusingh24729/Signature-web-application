import { PDFDocument, PDFPage, rgb } from 'pdf-lib';
import fs from 'fs/promises';

/**
 * Embed signature onto a PDF document
 * @param {Buffer} pdfBuffer - Original PDF file buffer
 * @param {Array} signatures - Array of signature objects with position data
 * @returns {Buffer} - Modified PDF with signatures
 */
export const embedSignaturesOnPDF = async (pdfBuffer, signatures) => {
  try {
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    const pages = pdfDoc.getPages();

    for (const signature of signatures) {
      const { pageNumber, x, y, width, height, signatureImage } = signature;

      if (pageNumber < 1 || pageNumber > pages.length) {
        console.warn(`Page ${pageNumber} not found in PDF`);
        continue;
      }

      const page = pages[pageNumber - 1];
      const pageHeight = page.getHeight();

      // Convert base64 to image bytes if needed
      let imageBytes;
      if (signatureImage.startsWith('data:image')) {
        imageBytes = Buffer.from(
          signatureImage.split(',')[1],
          'base64'
        );
      } else {
        imageBytes = await fetch(signatureImage).then((res) => res.arrayBuffer());
      }

      const image = await pdfDoc.embedPng(imageBytes);

      // PDF coordinates start from bottom-left, so we need to invert Y
      const yPosition = pageHeight - y - height;

      page.drawImage(image, {
        x,
        y: yPosition,
        width,
        height,
      });

      // Add signature timestamp text
      page.drawText(`Signed: ${new Date().toLocaleString()}`, {
        x: x,
        y: yPosition - 15,
        size: 8,
        color: rgb(0.5, 0.5, 0.5),
      });
    }

    const modifiedPdfBytes = await pdfDoc.save();
    return Buffer.from(modifiedPdfBytes);
  } catch (error) {
    console.error('Error embedding signatures:', error);
    throw new Error('Failed to embed signatures in PDF');
  }
};

/**
 * Extract metadata from PDF (page count, etc.)
 */
export const getPDFMetadata = async (pdfBuffer) => {
  try {
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    const pages = pdfDoc.getPages();

    return {
      pageCount: pages.length,
      pageSize: {
        width: pages[0].getWidth(),
        height: pages[0].getHeight(),
      },
    };
  } catch (error) {
    console.error('Error reading PDF metadata:', error);
    throw new Error('Failed to read PDF metadata');
  }
};

/**
 * Create a signature field indicator on PDF
 */
export const addSignatureField = async (
  pdfBuffer,
  fieldData
) => {
  try {
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    const pages = pdfDoc.getPages();

    const { pageNumber, x, y, width, height, fieldId, signerName } = fieldData;

    if (pageNumber < 1 || pageNumber > pages.length) {
      throw new Error(`Page ${pageNumber} not found`);
    }

    const page = pages[pageNumber - 1];
    const pageHeight = page.getHeight();
    const yPosition = pageHeight - y - height;

    // Draw a box around the signature field
    page.drawRectangle({
      x,
      y: yPosition,
      width,
      height,
      borderColor: rgb(0, 0.5, 1),
      borderWidth: 1,
    });

    // Add label
    page.drawText(`[${signerName}]`, {
      x: x + 5,
      y: yPosition + height - 15,
      size: 10,
      color: rgb(0, 0.5, 1),
    });

    const modifiedPdfBytes = await pdfDoc.save();
    return Buffer.from(modifiedPdfBytes);
  } catch (error) {
    console.error('Error adding signature field:', error);
    throw new Error('Failed to add signature field to PDF');
  }
};
