# Architecture & Design Decisions

This document explains the technical architecture and key design decisions for DocuSign Clone.

## System Architecture

### Layered Architecture

```
┌─────────────────────────────────────────────────────────┐
│                  Presentation Layer                      │
│  (React Components, Pages, Routes, State Management)     │
└────────────┬────────────────────────────────────┬────────┘
             │                                    │
      ┌──────▼──────┐                      ┌──────▼──────┐
      │   UI Logic  │                      │   Routing   │
      │(Components) │◄─────────────────────┤ (React      │
      └──────┬──────┘                      │  Router)    │
             │                             └─────────────┘
             │ REST API (Axios)
             │ JSON over HTTP
             │
┌────────────▼────────────────────────────────────────────┐
│                   Application Layer                      │
│              (Express.js, Route Handlers)                │
└────────────┬────────────────────────────────────┬────────┘
             │                                    │
      ┌──────▼──────┐                      ┌──────▼──────┐
      │ Controllers │◄─────────────────────┤ Middleware  │
      │(Business    │ (Auth, Validation,   │ (JWT,       │
      │ Logic)      │  Error Handling)     │  Audit)     │
      └──────┬──────┘                      └─────────────┘
             │
┌────────────▼────────────────────────────────────────────┐
│                    Data Layer                            │
│  (Mongoose Models, Database Schemas, Queries)           │
└────────────┬────────────────────────────────────┬────────┘
             │                                    │
      ┌──────▼──────┐                      ┌──────▼──────┐
      │  MongoDB    │                      │  Cloudinary │
      │ (Documents, │                      │ (File       │
      │ Users, etc) │                      │  Storage)   │
      └─────────────┘                      └─────────────┘
```

## Data Flow

### Document Upload Flow

```
1. User selects PDF
   ↓
2. Frontend: Validates file (PDF only, < 50MB)
   ↓
3. Frontend: Compresses if needed
   ↓
4. API POST /documents/upload
   ├─ Multer: In-memory file buffer
   ├─ Calculate SHA-256 hash
   ├─ Cloudinary upload
   └─ Save Document record in MongoDB
   ↓
5. Response: Document object with fileUrl
   ↓
6. Frontend: Update state, redirect to document detail
```

### Signing Flow

```
1. Document Owner: Adds signers
   └─ Backend: Generate JWT signing links (7-day expiry)
   └─ Backend: Send email with signing link
   
2. Signer: Receives email, clicks link
   └─ Frontend: No auth required (token in URL)
   └─ Frontend: Verify signing link token
   └─ Frontend: Display document for signing
   
3. Signer: Creates signature
   ├─ Draw: Canvas → PNG image
   ├─ Upload: Image file selected
   └─ Type: Text rendered as image
   
4. Signer: Places & submits signature
   └─ API POST /signatures/add
   ├─ Verify signing link is still valid
   ├─ Upload signature image to Cloudinary
   ├─ Save Signature record
   ├─ Update Document signer status
   └─ Check if all signers completed
   
5. All signers complete
   └─ Generate final PDF with embedded signatures
   └─ Upload signed PDF to Cloudinary
   └─ Update document status to "completed"
   └─ Notify owner & all signers via email
```

### Authentication Flow

```
1. User enters credentials (registration/login)
   ↓
2. Frontend POST /auth/register or /auth/login
   ↓
3. Backend:
   ├─ Validate input (regex, length checks)
   ├─ Hash password (bcryptjs, salt 10)
   ├─ Query database for duplicate email
   ├─ Save user or verify credentials
   └─ Generate JWT token
   
4. Response includes token
   ↓
5. Frontend:
   ├─ Store token in localStorage
   ├─ Store user object in Zustand
   ├─ Set auth header: "Bearer <token>"
   └─ Redirect to dashboard
   
6. Protected requests:
   └─ Axios interceptor adds token to all requests
   └─ Backend: jwt.verify() validates token
   └─ If expired → Auto-refresh or redirect to login
```

## Component Architecture

### Frontend Components Tree

```
App
├── Navbar (Auth-aware)
│   ├── Navigation links
│   ├── User profile
│   └── Logout button
│
├── Router
│   ├── /login → LoginPage
│   ├── /register → RegisterPage
│   ├── /dashboard → DashboardPage
│   │   └── DocumentsList
│   │       └── DocumentCard (x many)
│   ├── /upload → UploadPage
│   ├── /documents/:id → DocumentDetailPage
│   │   ├── PDFViewer
│   │   │   └── react-pdf Document
│   │   └── Sidebar (Signers, Info)
│   ├── /sign → SigningPage
│   │   ├── PDFViewer
│   │   └── SignatureModal
│   │       ├── SignatureCanvas
│   │       ├── Image upload
│   │       └── Text input
│   └── /signature → MySignaturesPage
│
└── Toaster (global notifications)
```

## State Management Strategy

### Zustand Stores

```javascript
// authStore
- user (current logged-in user)
- token (JWT token)
- isAuthenticated (boolean)
- Methods: login(), logout(), setUser()

// documentStore
- documents (array)
- selectedDocument (current document)
- isLoading, error
- Methods: addDocument(), updateDocument(), removeDocument()
```

### Advantages
1. **Minimal boilerplate** - No actions/reducers
2. **Simple API** - Direct state updates
3. **Persistence** - localStorage integration
4. **Performance** - Only re-render affected components

### When to use localStorage
- User token (for session persistence)
- User profile (cached copy)
- Preferences (language, theme)

### When NOT to use localStorage
- Sensitive data (passwords - never store)
- Large documents
- Real-time data needing sync

## Database Design Rationale

### User Collection

**Design Decision:** Store user and auth data combined (not separate)

**Rationale:**
- Single round-trip to database
- Authentication logic stays in one place
- Easier to manage password updates

**Indexing:**
```javascript
email: unique index  // Fast login lookups
```

### Document Collection

**Design Decision:** Nested signers array instead of separate collection

**Rationale:**
- Signers are atomic to document (can't exist independently)
- Guarantees consistency
- Simplified queries (no joins needed)
- Common pattern in MongoDB

**Indexing:**
```javascript
uploadedBy: index         // User's documents
status: index             // Filter by status
'signers.email': index    // Find documents for signer
```

### Signature Collection (Separate)

**Design Decision:** Keep separate from Document despite nesting in Document

**Rationale:**
- Signatures grow independently
- Need separate indexing for signer queries
- Enable analytics on signatures
- Reduce Document document size

### AuditLog Collection

**Design Decision:** Simple audit trail with TTL

**Rationale:**
- Immutable records = no corruption
- TTL index auto-cleanup = cost savings
- Timestamp indexing = fast range queries
- No application-level cleanup needed

## Security Design

### JWT Tokens

**Access Token (7 days):**
```javascript
{
  id: userId,
  role: userRole,
  iat: issued-at,
  exp: expiration
}
```

**Signing Links (7 days):**
```javascript
{
  documentId: id,
  signerId: email,
  type: 'signing_link',
  iat: issued-at,
  exp: expiration
}
```

**Why separate tokens?**
- Signing links don't need full user data
- Can be revoked at document level
- Public sharing without auth

### Password Security

```javascript
// Input validation
- Minimum 8 characters
- Must include uppercase, lowercase, number, special char (recommended)

// Hashing
- bcryptjs with 10 salt rounds
- 2^10 = 1024 iterations
- Protects against brute force (slow by design)
- Takes ~100ms per hash

// Never stored/logged
- Excluded via Mongoose select: false
- Returned to frontend via toJSON() method
```

### File Security

```
PDF Upload Flow:
1. Multer validates MIME type
2. Size limit enforced (50MB max)
3. SHA-256 hash calculated
4. Cloudinary virus scanning (if enabled)
5. Encrypted transmission (HTTPS)
6. Stored encrypted at rest (Cloudinary)
```

### Audit Trail

Every sensitive action logged:
- User registration, login
- Document upload, deletion
- Signer addition, removal
- Signature placement, decline
- Document download

Cannot be altered (immutable MongoDB records):
```javascript
{
  timestamp: Date,    // Cannot be changed
  ipAddress: String,  // User location
  userAgent: String,  // Device info
  action: String,     // What happened
  userId: ObjectId,   // Who did it
  metadata: Object    // Additional context
}
```

## Error Handling Strategy

### Client-side

```javascript
API Request (axios)
    ↓
Interceptor checks status code
    ├─ 200-299: Return data
    ├─ 401: Clear auth, redirect to login
    ├─ 4xx: Show user-friendly message
    └─ 5xx: Show error alert
    ↓
Component catches error
    ├─ Display Toast notification
    ├─ Render Alert component
    └─ Log to error tracking service
```

### Server-side

```javascript
Route Handler
    ↓ Validation (express-validator)
    ↓ Throws error
    ↓
Request → Next(error)
    ↓
errorHandler Middleware
    ├─ Format error response
    ├─ Log to console/file
    └─ Send 400/500 response
```

**Error Types Handled:**
- Validation errors → 400 Bad Request
- Unauthorized → 401 Unauthorized
- Forbidden → 403 Forbidden
- Not found → 404 Not Found
- Duplicate key → 400 Bad Request
- Server errors → 500 Internal Server Error

## Performance Optimization

### Database
- **Indexing:** Created on frequently queried fields
- **Pagination:** Prevent loading all documents at once
- **Select:** Only fetch needed fields
- **Lean queries:** Return plain JavaScript (faster)

```javascript
// Optimized query
Document
  .find({ uploadedBy: userId })
  .select('documentName status createdAt')
  .sort({ createdAt: -1 })
  .lean()
  .limit(10)
  .skip(skip)
```

### Frontend

**Code Splitting:**
```javascript
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const UploadPage = lazy(() => import('./pages/UploadPage'));
```

**Memoization:**
```javascript
const DocumentCard = memo(({ document }) => {
  // Only re-render if document changes
  return ...
});
```

**Image Optimization:**
- Use Cloudinary transformations
- Responsive images for different devices
- Lazy loading for off-screen images

### Network

**Request Optimization:**
- Gzip compression
- Request batching where possible
- Debounce search queries
- Cancel previous requests on new request

**Caching:**
- HTTP cache headers for static files
- ETag validation
- Service workers (PWA ready)

## Scalability Considerations

### Horizontal Scaling

**Database:**
- Add read replicas for read-heavy workloads
- Implement sharding for massive scale
- Connection pooling

**API Servers:**
- Stateless design (no session affinity needed)
- Load balancer distributes traffic
- Auto-scaling based on CPU/memory

**File Storage:**
- Cloudinary handles scaling automatically
- CDN distribution globally
- Redundancy built-in

### Vertical Scaling (Before Horizontal)

1. **Database:** Upgrade instance size, add indexes
2. **Caching:** Implement Redis for hot data
3. **File Access:** Use CDN for files
4. **API:** Optimize queries, add caching

## Monitoring & Observability

### Logging

**Why structured logging?**
```javascript
// Bad
console.log("User login: john@example.com");

// Good
logger.info('User login', { 
  userId: user._id, 
  email: user.email,
  timestamp: Date.now(),
  ipAddress: req.ip
});
```

Searchable, filterable, traceable.

### Observability Stack

```
Application Logs (Winston)
    ↓
Log Aggregation (ELK, Loki, Splunk)
    ↓
Error Tracking (Sentry)
    ↓
Performance Monitoring (New Relic, DataDog)
    ↓
Metrics Dashboard (Grafana)
    ↓
Alerting (PagerDuty, Slack)
```

## Testing Strategy

### Backend Testing

```javascript
// Unit tests
- Test individual functions
- Mock external services (Cloudinary, email)
- Test error cases

// Integration tests
- Test API endpoints end-to-end
- Use test database
- Verify response formats

// E2E tests (optional)
- Test complete user flows
- Use Cypress or Playwright
- Verify UI and API together
```

### Frontend Testing

```javascript
// Component tests
- Render components
- Test user interactions
- Verify state changes

// Integration tests
- Test pages with routes
- Mock API calls
- Verify navigation

// E2E tests
- Run in real browser
- Test complete workflows
- Validate UI
```

## Future Architecture Improvements

### Microservices (Phase 2)

```
Current: Monolithic Node.js
    ↓
Future: Microservices
├─ Auth Service (separate)
├─ Document Service
├─ Signature Service
├─ Notification Service
├─ Audit Service
└─ File Service
```

### Message Queue (Phase 3)

```
Document Upload
    ↓
API adds message to queue
    ↓
Worker services process
├─ Generate preview
├─ Scan for malware
├─ Index for search
└─ Send notifications
```

### Real-time Updates (Phase 4)

```
WebSocket connections
    ↓
Real-time events
├─ Signer status changes
├─ Document signing progress
└─ Notifications
```

### Search Capability (Phase 5)

```
Elasticsearch integration
    ↓
Full-text search
├─ Document content
├─ Signer names
└─ Audit logs
```

---

**Summary:** The architecture is designed for:
- ✅ **Security** - Multiple layers of protection
- ✅ **Scalability** - Ready for growth
- ✅ **Maintainability** - Clear separation of concerns
- ✅ **Reliability** - Comprehensive error handling
- ✅ **Performance** - Optimized queries and caching

This provides a solid foundation for building a production-grade document signature application.
