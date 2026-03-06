import { v2 as cloudinaryLib } from 'cloudinary';
import fs from 'fs/promises';
import path from 'path';
import stream from 'stream';

const uploadsDir = path.resolve(process.cwd(), 'backend', 'uploads');

const ensureUploads = async () => {
  try {
    await fs.mkdir(uploadsDir, { recursive: true });
  } catch (e) {
    // ignore
  }
};

let client;

if (process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET && process.env.CLOUDINARY_CLOUD_NAME) {
  cloudinaryLib.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  client = cloudinaryLib;
} else {
  // Development fallback: write uploaded files to local disk
  const localUploader = {
    uploader: {
      upload_stream: (options, cb) => {
        const pass = new stream.PassThrough();
        const chunks = [];
        pass.on('data', (c) => chunks.push(c));
        pass.on('end', async () => {
          try {
            await ensureUploads();
            const buffer = Buffer.concat(chunks);
            const fileName = `${Date.now()}-${(options && options.original_filename) ? options.original_filename.replace(/[^a-zA-Z0-9.\-]/g, '_') : 'upload.bin'}`;
            const outPath = path.join(uploadsDir, fileName);
            await fs.writeFile(outPath, buffer);
            const result = {
              secure_url: `http://localhost:5000/uploads/${fileName}`,
              public_id: fileName.replace(path.extname(fileName), ''),
            };
            cb(null, result);
          } catch (err) {
            cb(err);
          }
        });
        return pass;
      },
      destroy: async (publicId) => {
        try {
          await ensureUploads();
          // publicId may include folder; pick filename
          const fileName = publicId.split('/').pop();
          const files = await fs.readdir(uploadsDir);
          const match = files.find((f) => f.startsWith(fileName));
          if (match) {
            await fs.unlink(path.join(uploadsDir, match));
            return { result: 'ok' };
          }
          return { result: 'not_found' };
        } catch (err) {
          return { result: 'error', error: err.message };
        }
      },
    },
  };

  client = localUploader;
}

export default client;
