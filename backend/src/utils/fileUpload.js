import multer from 'multer';
import path from 'path';

const storage = multer.memoryStorage();

export const pdfUpload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new Error('Only PDF files are allowed'));
    }

    if (file.size > parseInt(process.env.MAX_FILE_SIZE || 52428800)) {
      return cb(new Error('File size exceeds maximum limit'));
    }

    cb(null, true);
  },
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || 52428800),
  },
});

export const imageUpload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/png', 'image/jpeg', 'image/gif'];
    if (!allowedMimes.includes(file.mimetype)) {
      return cb(new Error('Only image files are allowed'));
    }

    cb(null, true);
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB for images
  },
});
