# DocuSign Clone - Complete MERN Document Signature Application

A production-ready document signature application built with **MERN Stack** (MongoDB, Express.js, React.js, Node.js), featuring secure PDF uploads, digital signature placement, multi-signer support, audit trails, and final signed PDF generation.

## Features

### ✅ Core Features
- **User Authentication**: JWT-based auth with email verification, password reset
- **PDF Upload & Management**: Secure file uploads with Cloudinary integration
- **Digital Signature Capture**: Draw, upload, or type signatures
- **Drag-and-Drop Signature Fields**: Position signatures on PDF pages
- **Multi-Signer Support**: Multiple signers with signing order
- **Secure Signing Links**: Time-bound, cryptographically signed links
- **Real-time Status Tracking**: Draft → Sent → Signed → Completed
- **Audit Trail**: Complete audit logs with timestamps, IPs, actions
- **Final Signed PDF Generation**: Embedded signatures in final document
- **Document Integrity**: SHA-256 hashing for tamper detection
- **Role-Based Access**: Owner vs Signer permissions

### 🔒 Security Features
- JWT authentication with token refresh
- Password hashing with bcryptjs
- HTTPS ready (helmet headers)
- CORS protection
- Input validation
- Rate limiting ready
- Secure file upload validation
- Encrypted file storage (Cloudinary)

### 📊 Technical Architecture
- **Scalable Design**: Microservices-ready structure
- **Clean Code**: Separation of concerns (MVC pattern)
- **Error Handling**: Comprehensive error middleware
- **Logging**: Audit trail for compliance
- **Database Optimization**: Indexed queries, TTL indexes
- **API Standards**: RESTful design with proper HTTP codes

## Technology Stack

### Backend
- **Node.js** & **Express.js** - REST API server
- **MongoDB** & **Mongoose** - Database with ODM
- **JWT** - Authentication
- **Cloudinary** - File storage
- **pdf-lib** - PDF manipulation
- **Nodemailer** - Email notifications
- **Helmet** - Security headers
- **CORS** - Cross-origin handling

### Frontend
- **React 18** - UI framework
- **React Router** - Client-side routing
- **Tailwind CSS** - Styling
- **Axios** - API client
- **Zustand** - State management
- **React PDF** - PDF viewing
- **React Hot Toast** - Notifications
- **Lucide Icons** - Icon library

## Project Structure

```
Signature project/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js          # MongoDB connection
│   │   │   └── cloudinary.js        # Cloudinary config
│   │   ├── models/
│   │   │   ├── User.js              # User schema with auth
│   │   │   ├── Document.js          # Document with signature fields
│   │   │   ├── Signature.js         # Signature records
│   │   │   └── AuditLog.js          # Audit trail
│   │   ├── controllers/
│   │   │   ├── authController.js    # Auth endpoints
│   │   │   ├── documentController.js # Document management
│   │   │   └── signatureController.js # Signing logic
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── documentRoutes.js
│   │   │   └── signatureRoutes.js
│   │   ├── middleware/
│   │   │   ├── auth.js              # JWT protection, authorize
│   │   │   ├── errorHandler.js      # Error handling
│   │   │   └── auditTrail.js        # Audit logging
│   │   ├── utils/
│   │   │   ├── tokenUtils.js        # JWT generation/verification
│   │   │   ├── hashUtils.js         # SHA-256 hashing
│   │   │   ├── emailUtils.js        # Email sending
│   │   │   ├── pdfUtils.js          # PDF manipulation
│   │   │   └── fileUpload.js        # Multer config
│   │   └── server.js                # Express app setup
│   ├── .env.example                 # Environment variables template
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ProtectedRoute.jsx    # Auth guards
    │   │   ├── Navbar.jsx            # Navigation
    │   │   ├── Notifications.jsx     # Toast/alerts
    │   │   ├── SignatureCanvas.jsx   # Signature drawing
    │   │   ├── PDFViewer.jsx         # PDF display
    │   │   └── DocumentCard.jsx      # Document listing
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── UploadPage.jsx
    │   │   ├── DocumentDetailPage.jsx
    │   │   ├── SigningPage.jsx
    │   │   └── MySignaturesPage.jsx
    │   ├── contexts/
    │   │   ├── authStore.js          # Authentication state
    │   │   └── documentStore.js      # Document state
    │   ├── utils/
    │   │   ├── api.js                # Axios instance
    │   │   └── helpers.js            # Utility functions
    │   ├── App.jsx                   # Main component with routing
    │   ├── main.jsx                  # Entry point
    │   └── index.css                 # Tailwind styles
    ├── index.html
    ├── .env.example
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── postcss.config.js
```

## Database Schema

### User Collection
```javascript
{
  firstName: String,
  lastName: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  role: 'owner' | 'signer' | 'admin',
  emailVerified: Boolean,
  signatureImage: String (URL),
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Document Collection
```javascript
{
  documentName: String,
  fileUrl: String (Cloudinary),
  fileName: String,
  fileSize: Number,
  fileHash: String (SHA-256),
  uploadedBy: ObjectId (ref: User),
  status: 'draft' | 'sent' | 'signed' | 'completed',
  signers: [{
    email: String,
    name: String,
    status: 'pending' | 'signed' | 'declined',
    signedAt: Date,
    signatureId: ObjectId (ref: Signature),
    signingLink: String (JWT token),
    signingLinkExpiry: Date,
    ipAddress: String,
    userAgent: String
  }],
  signatureFields: [{
    fieldId: String,
    pageNumber: Number,
    x: Number,
    y: Number,
    width: Number,
    height: Number,
    assignedTo: ObjectId (ref: User),
    completed: Boolean
  }],
  finalSignedDocumentUrl: String,
  expiresAt: Date,
  reminderSettings: {
    enabled: Boolean,
    frequency: 'daily' | 'weekly',
    lastReminderSent: Date
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Signature Collection
```javascript
{
  documentId: ObjectId (ref: Document),
  signerId: ObjectId (ref: User),
  signatureImage: String (URL or Base64),
  signatureType: 'drawn' | 'uploaded' | 'typed',
  fieldId: String,
  pageNumber: Number,
  x: Number,
  y: Number,
  width: Number,
  height: Number,
  timestamp: Date,
  ipAddress: String,
  userAgent: String,
  deviceFingerprint: String
}
```

### AuditLog Collection
```javascript
{
  documentId: ObjectId (ref: Document),
  userId: ObjectId (ref: User),
  action: 'document_created' | 'document_sent' | 'signature_added' | 'document_declined' | ...,
  description: String,
  ipAddress: String,
  userAgent: String,
  timestamp: Date (TTL: 2 years),
  metadata: Object
}
```

## API Endpoints

### Authentication
```
POST   /api/auth/register          - User signup
POST   /api/auth/login              - User login
POST   /api/auth/verify-email       - Email verification
POST   /api/auth/forgot-password    - Request password reset
POST   /api/auth/reset-password     - Reset password
GET    /api/auth/me                 - Get current user (Protected)
```

### Documents
```
POST   /api/documents/upload        - Upload PDF (Protected)
GET    /api/documents               - List user's documents (Protected)
GET    /api/documents/:id           - Get document details (Protected)
POST   /api/documents/:id/add-signers - Add signers to document (Protected)
PATCH  /api/documents/:id/status    - Update document status (Protected)
DELETE /api/documents/:id           - Delete document (Protected)
GET    /api/documents/:id/audit-trail - Get audit logs (Protected)
```

### Signatures
```
POST   /api/signatures/add          - Add signature to document
GET    /api/signatures/document/:id - Get document signatures (Protected)
GET    /api/signatures/user         - Get user's signatures (Protected)
POST   /api/signatures/decline      - Decline to sign
GET    /api/signatures/download/:id - Download signed document (Protected)
```

## Installation & Setup

### Prerequisites
- Node.js v16+
- MongoDB (local or Atlas)
- Cloudinary account (free tier available)
- SMTP credentials (Gmail or SendGrid)

### Backend Setup

1. **Clone and navigate to backend**
```bash
cd backend
npm install
```

2. **Create `.env` file**
```bash
cp .env.example .env
```

3. **Configure environment variables**
```env
# Database
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/signature-app

# JWT
JWT_SECRET=your_super_secret_key_min_32_chars
JWT_EXPIRE=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password  # Use App Password, not actual password

# Server
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

4. **Start backend**
```bash
npm run dev
```

Server runs on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend**
```bash
cd frontend
npm install
```

2. **Create `.env` file**
```bash
cp .env.example .env
```

3. **Configure environment variables**
```env
VITE_API_URL=http://localhost:5000/api
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_APP_NAME=Signature App
```

4. **Start frontend**
```bash
npm run dev
```

Application runs on `http://localhost:3000`

## Usage Flow

### Document Owner
1. **Register/Login** → Create account
2. **Upload PDF** → Add document with optional message
3. **Add Signers** → Enter signer emails, set signing order
4. **Track Progress** → Monitor signer status in real-time
5. **Download** → Get final signed PDF when complete
6. **Audit Trail** → Review all actions and signatures

### Signer
1. **Receive Email** → Click secure signing link
2. **Preview** → View document in browser
3. **Add Signature** → Draw, upload, or type signature
4. **Place Signature** → Click fields on PDF
5. **Submit** → Sign document with timestamp/IP recorded
6. **Confirmation** → Receive completion email

## Security Considerations

### Authentication
- JWT tokens with 7-day expiration
- Refresh tokens for extended sessions
- Password reset tokens expire after 1 hour
- Email verification prevents account takeover

### File Security
- SHA-256 hashing for document integrity
- File type validation (PDF only)
- File size limits (50MB max)
- Cloudinary encrypted storage
- Virus scanning ready (can add Cloudinary add-on)

### Data Protection
- HTTPS ready (use in production)
- CORS restricted to frontend URL
- Input sanitization with express-validator
- Rate limiting ready for implementation
- Helmet.js for security headers

### Audit & Compliance
- Complete audit trail of all actions
- IP address & user agent logging
- Signature timestamps (cannot be altered)
- Document fingerprinting for integrity
- GDPR consideration: auto-delete logs after 2 years

## Key Design Decisions

### 1. **PDF Handling**
- **pdf-lib** chosen for signature embedding (lightweight, no server dependencies)
- Signatures embedded in final PDF (not overlays)
- Page coordinates properly handled (PDF origin at bottom-left)

### 2. **Authentication**
- JWT for stateless authentication (scales horizontally)
- Signing link tokens separate from auth (public sharing)
- User roles flexible for future expansion

### 3. **State Management**
- Zustand for simplicity vs Redux complexity
- localStorage for persistence
- API interceptors for token refresh

### 4. **File Storage**
- Cloudinary chosen for reliability & CDN
- Fallback to AWS S3 config available
- Automatic cleanup via cloud provider retention policies

### 5. **Database Design**
- Nested signers array for atomic updates
- TTL indexes for audit log cleanup
- Proper indexing for query performance
- Mongoose for schema validation

## Performance Optimization

### Backend
- Connection pooling for MongoDB
- Indexed queries on frequently searched fields
- Pagination for large lists
- Compression with gzip
- Lazy loading of user data

### Frontend
- Code splitting with React Router
- Lazy loaded components
- Memoization for expensive renders
- Image optimization via Cloudinary
- Service workers ready for PWA

## Testing

### Backend (Ready for Jest)
```bash
npm test
```

### Frontend (Ready for Vitest)
```bash
npm run test
```

## Deployment

### Backend (Heroku, Railway, Render)
```bash
# Set environment variables in platform dashboard
git push heroku main
```

### Frontend (Vercel, Netlify)
```bash
npm run build
# Deploy dist/ folder
```

### Database (MongoDB Atlas)
- Create free cluster
- Whitelist IP addresses
- Use connection string in .env

### Email (SendGrid or Gmail)
- SendGrid: Production recommended
- Gmail: 500 emails/day limit (development)

## Maintenance & Monitoring

- Monitor API response times
- Log database query performance
- Track user engagement metrics
- Review audit logs for suspicious activity
- Regular security patches
- Backup MongoDB regularly

## Future Enhancements

- [ ] 2FA authentication
- [ ] Bulk document uploads
- [ ] Document templates
- [ ] Custom branding for teams
- [ ] API rate limiting
- [ ] Advanced analytics
- [ ] Webhook notifications
- [ ] Document versioning
- [ ] Digital certificates
- [ ] eIDAS compliance
- [ ] SMS verification
- [ ] Mobile app (React Native)

## Troubleshooting

### MongoDB Connection Failed
```bash
# Check connection string
# Ensure IP is whitelisted in MongoDB Atlas
# Verify credentials
```

### Cloudinary Upload Fails
```bash
# Check API credentials
# Verify file size < 50MB
# Ensure CORS origin is set
```

### JWT Token Expired
```
Error: Token is invalid or expired
Solution: Refresh token automatically or request login again
```

### PDF Rendering Issues
```bash
# Check PDF file is valid
# Ensure pdf-lib version compatibility
# Verify file upload was successful
```

## Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open Pull Request

## License

MIT License - Feel free to use this in personal or commercial projects

## Support

For issues, questions, or contributions:
- GitHub Issues: [Create Issue]
- Email: support@docusignclone.app
- Documentation: [Full Docs]

---

**Built with ❤️ using MERN Stack**

Happy Signing! 🖊️📄
