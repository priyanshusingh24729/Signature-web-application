# Quick Start Guide

Get DocuSign Clone running in 5 minutes.

## Minimum Requirements

- Node.js v16+ ([Download](https://nodejs.org))
- MongoDB (free [Atlas](https://www.mongodb.com/cloud/atlas) account)
- Cloudinary (free [account](https://cloudinary.com))
- Code Editor (VS Code recommended)
- Git (optional)

## Step 1: Clone/Download Project

```bash
# Navigate to project directory
cd "Signature project"
```

## Step 2: Setup Backend

### 2a. Install Dependencies
```bash
cd backend
npm install
```

### 2b. Create .env File
```bash
# Copy template
cp .env.example .env

# Edit .env with your credentials
```

### 2c. Configure Environment Variables

**MongoDB:**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create free account
3. Create cluster
4. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/signature-app`
5. Add to .env as `MONGODB_URI`

**JWT Secret:**
```bash
# Generate secure key
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Paste into JWT_SECRET
```

**Cloudinary:**
1. Go to [Cloudinary](https://cloudinary.com)
2. Sign up (free tier)
3. Get credentials from Dashboard
4. Add to .env:
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`

**Email (Optional - for development use test mode):**
```env
# Using Gmail App Password
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx        # 16-char app password
```

### 2d. Start Backend
```bash
npm run dev
```

You'll see:
```
✓ MongoDB Connected: cluster.mongodb.net
✓ Server running on port 5000
```

Keep terminal open!

## Step 3: Setup Frontend

### 3a. Open New Terminal, Navigate to Frontend
```bash
cd frontend
npm install
```

### 3b. Create .env File
```bash
cp .env.example .env
```

### 3c. Configure Frontend
Edit frontend/.env:
```env
VITE_API_URL=http://localhost:5000/api
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
```

### 3d. Start Frontend
```bash
npm run dev
```

You'll see:
```
  VITE v5.0.8  ready in 234 ms

  ➜  Local:   http://localhost:3000/
```

## Step 4: Test the App

### Create Account
1. Open http://localhost:3000
2. Click "Sign Up"
3. Fill form:
   - **Name:** John Doe
   - **Email:** john@example.com
   - **Password:** Test123456
4. Click "Sign Up"

### Verify Email (Skip in Dev)
In development, you can skip email verification:
- Manually update MongoDB:
  ```bash
  # In MongoDB Atlas, find your user and set emailVerified: true
  ```

### Login
1. Click "Sign In"
2. Use credentials:
   - **Email:** john@example.com
   - **Password:** Test123456

### Upload Document
1. Click "Upload Document"
2. Drag & drop or select a PDF
   - Don't have a PDF? [Download sample](https://www.w3.org/WAI/WCAG21/Techniques/pdf/img/table.pdf)
3. Add details:
   - **Name:** Sample Contract
   - **Message:** Please review and sign
4. Click "Upload Document"

### Add Signers
1. View document
2. Click "Add Signers"
3. Enter email (different from yours):
   - `signer@example.com`
4. Click "Add Signers"
5. Check terminal for email output (or use [Mailtrap](https://mailtrap.io) for testing)

### Sign Document (Different Account)
1. **Register second account:**
   - Go to http://localhost:3000
   - Sign up with signer@example.com

2. **Sign document:**
   - Click "My Documents"
   - You should see the document sent to you
   - Click "View"
   - Click signature area to add signature
   - Draw signature or upload image
   - Click "Save Signature"

3. **Owner downloads:**
   - Go back to first account
   - Document should show "Completed"
   - Click "Download Signed PDF"

## Common Issues & Solutions

### "MongoDB Connection Error"
```
Solution:
1. Check connection string is correct
2. Verify IP is whitelisted in MongoDB Atlas
3. Ensure password has no special chars (or URL encode them)
4. Try: mongodb://localhost:27017/signature-app (for local MongoDB)
```

### "Cannot find module 'dotenv'"
```bash
# Reinstall dependencies
npm install
```

### "Cloudinary Upload Failed"
```
Solution:
1. Check CLOUDINARY_* values in .env
2. Verify API credentials are correct
3. Check file size < 50MB
4. Try uploading from backend test:
   curl -X POST http://localhost:5000/api/health
```

### "Email Not Sending"
```
For development:
1. Use test mode (skip email verification)
2. Or use Mailtrap: https://mailtrap.io
3. Replace SMTP config with Mailtrap credentials
```

### "Port Already in Use"
```bash
# Backend change port in .env
PORT=5001

# Frontend change port in vite.config.js
server: {
  port: 3001,
  ...
}
```

### "React Components Not Loading"
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

## Next Steps

### Development
- Explore API at `http://localhost:5000/api/health`
- Check API docs: [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- Review database schema: [README.md](./README.md)

### Features to Try
- [ ] Upload multiple documents
- [ ] Add multiple signers
- [ ] Sign as different users
- [ ] Download final signed PDF
- [ ] Check audit trail
- [ ] Test password reset flow

### Database Inspection
1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Click "Browse Collections"
3. View users, documents, signatures, audit logs

### Code Structure
```
backend/src/
├── controllers/    - Business logic
├── models/        - Database schemas
├── routes/        - API endpoints
├── middleware/    - Auth, errors
└── utils/         - Helpers

frontend/src/
├── pages/         - Full page components
├── components/    - Reusable components
├── contexts/      - State management
└── utils/         - Helpers
```

## Deployment Checklist

Before deploying to production:

- [ ] Update all `.env.example` files
- [ ] Add HTTPS/SSL certificates
- [ ] Configure CORS for production domain
- [ ] Set up database backups
- [ ] Configure email service (SendGrid recommended)
- [ ] Add rate limiting
- [ ] Enable security headers (helmet)
- [ ] Set up monitoring/logging
- [ ] Configure CDN for files
- [ ] Add CI/CD pipeline
- [ ] Set up error tracking (Sentry)
- [ ] Test all features thoroughly

## Support

Having issues? Check:
1. [README.md](./README.md) - Full documentation
2. [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) - API reference
3. [GitHub Issues](link-to-repo) - Known issues
4. [Stack Overflow](https://stackoverflow.com) - Search your error

---

**Congratulations!** 🎉 You now have a fully functional document signature app running locally!

For production deployment, refer to README.md deployment section.
