# API Documentation

Complete API reference for DocuSign Clone backend.

## Base URL
```
Development: http://localhost:5000/api
Production: https://api.yourdomain.com/api
```

## Authentication
All protected endpoints require JWT token in header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Register User
**POST** `/auth/register`

Create a new user account.

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!",
  "role": "owner" // optional, default: "owner"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "507f391d3c",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "emailVerified": false
  }
}
```

**Error (400):**
```json
{
  "success": false,
  "message": "Email already registered"
}
```

---

### Login User
**POST** `/auth/login`

Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Logged in successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "507f391d3c",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "lastLogin": "2024-02-25T10:30:00Z"
  }
}
```

---

### Verify Email
**POST** `/auth/verify-email`

Verify user's email address.

**Request Body:**
```json
{
  "token": "verification_token_from_email"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Email verified successfully"
}
```

---

### Forgot Password
**POST** `/auth/forgot-password`

Request password reset link.

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password reset link sent to your email"
}
```

---

### Reset Password
**POST** `/auth/reset-password`

Reset password using token from email.

**Request Body:**
```json
{
  "token": "reset_token_from_email",
  "password": "NewPassword123!",
  "confirmPassword": "NewPassword123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

---

### Get Current User
**GET** `/auth/me`

Get current authenticated user's profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "_id": "507f391d3c",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "owner",
    "emailVerified": true,
    "lastLogin": "2024-02-25T10:30:00Z"
  }
}
```

---

## Document Endpoints

### Upload Document
**POST** `/documents/upload`

Upload a PDF file.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Form Data:**
```
pdf: <file>
documentName: "Contract Agreement"
message: "Please review and sign"
ccEmails: "cc@example.com,cc2@example.com" (optional)
expiresAt: "2024-03-25T23:59:59Z" (optional)
```

**Response (201):**
```json
{
  "success": true,
  "message": "Document uploaded successfully",
  "document": {
    "_id": "507f1f77bcf86cd799439011",
    "documentName": "Contract Agreement",
    "fileName": "contract.pdf",
    "fileSize": 245632,
    "fileUrl": "https://res.cloudinary.com/...",
    "fileHash": "abc123def456...",
    "uploadedBy": "507f391d3c",
    "status": "draft",
    "signers": [],
    "createdAt": "2024-02-25T10:30:00Z"
  }
}
```

---

### Get User's Documents
**GET** `/documents`

List all documents for authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
```
status=draft|sent|signed|completed (optional)
skip=0 (pagination)
limit=10 (pagination)
```

**Response (200):**
```json
{
  "success": true,
  "documents": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "documentName": "Contract",
      "status": "sent",
      "signers": [
        {
          "email": "signer@example.com",
          "status": "pending"
        }
      ],
      "createdAt": "2024-02-25T10:30:00Z"
    }
  ],
  "total": 1,
  "pages": 1
}
```

---

### Get Document Detail
**GET** `/documents/:documentId`

Get specific document details.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "document": {
    "_id": "507f1f77bcf86cd799439011",
    "documentName": "Contract",
    "fileUrl": "https://res.cloudinary.com/...",
    "uploadedBy": {
      "_id": "507f391d3c",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com"
    },
    "status": "sent",
    "signers": [
      {
        "email": "signer@example.com",
        "name": "Jane Smith",
        "status": "pending",
        "signingOrder": 0,
        "signingLink": "eyJhbGc...",
        "signingLinkExpiry": "2024-03-04T10:30:00Z"
      }
    ],
    "signatureFields": [
      {
        "fieldId": "field_1",
        "pageNumber": 1,
        "x": 50,
        "y": 100,
        "width": 100,
        "height": 50,
        "completed": false
      }
    ],
    "expiresAt": "2024-03-25T23:59:59Z",
    "createdAt": "2024-02-25T10:30:00Z"
  }
}
```

---

### Add Signers
**POST** `/documents/:documentId/add-signers`

Add signers to a document.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "signers": [
    {
      "email": "signer1@example.com",
      "name": "Signer One",
      "signingOrder": 0
    },
    {
      "email": "signer2@example.com",
      "name": "Signer Two",
      "signingOrder": 1
    }
  ]
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Signers added and notifications sent",
  "document": {
    "status": "sent",
    "signers": [
      {
        "email": "signer1@example.com",
        "status": "pending",
        "signingLink": "eyJhbGc..."
      }
    ]
  }
}
```

---

### Update Document Status
**PATCH** `/documents/:documentId/status`

Update document status.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "status": "draft|sent|signed|completed"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Document status updated",
  "document": {
    "status": "completed"
  }
}
```

---

### Delete Document
**DELETE** `/documents/:documentId`

Delete a document (owner only).

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Document deleted"
}
```

---

### Get Audit Trail
**GET** `/documents/:documentId/audit-trail`

Get activity log for a document.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
```
skip=0
limit=20
```

**Response (200):**
```json
{
  "success": true,
  "auditLogs": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "action": "document_created",
      "description": "Document uploaded by john@example.com",
      "userId": "507f391d3c",
      "ipAddress": "192.168.1.1",
      "timestamp": "2024-02-25T10:30:00Z"
    },
    {
      "_id": "507f1f77bcf86cd799439013",
      "action": "signer_added",
      "description": "Signer signer@example.com added",
      "timestamp": "2024-02-25T10:35:00Z"
    },
    {
      "_id": "507f1f77bcf86cd799439014",
      "action": "signature_added",
      "description": "Document signed by signer@example.com",
      "timestamp": "2024-02-25T11:00:00Z"
    }
  ],
  "total": 3,
  "pages": 1
}
```

---

## Signature Endpoints

### Add Signature
**POST** `/signatures/add`

Add a signature to a document.

**Headers:**
```
Authorization: Bearer <token> (optional, can use signing link)
Content-Type: application/json
```

**Request Body:**
```json
{
  "documentId": "507f1f77bcf86cd799439011",
  "fieldId": "field_1",
  "signatureImage": "data:image/png;base64,...",
  "signatureType": "drawn|uploaded|typed",
  "signingLinkToken": "eyJhbGc..." (if not authenticated),
  "x": 50,
  "y": 100,
  "pageNumber": 1,
  "width": 100,
  "height": 50
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Signature added successfully",
  "signature": {
    "_id": "507f1f77bcf86cd799439015",
    "documentId": "507f1f77bcf86cd799439011",
    "signerId": "507f391d3c",
    "signatureType": "drawn",
    "timestamp": "2024-02-25T11:00:00Z",
    "ipAddress": "192.168.1.1"
  },
  "documentStatus": "completed"
}
```

---

### Get Document Signatures
**GET** `/signatures/document/:documentId`

Get all signatures for a document.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "signatures": [
    {
      "_id": "507f1f77bcf86cd799439015",
      "documentId": "507f1f77bcf86cd799439011",
      "signerId": {
        "_id": "507f391d3c",
        "firstName": "Jane",
        "lastName": "Smith",
        "email": "jane@example.com"
      },
      "signatureImage": "https://res.cloudinary.com/...",
      "signatureType": "drawn",
      "pageNumber": 1,
      "timestamp": "2024-02-25T11:00:00Z"
    }
  ]
}
```

---

### Get User Signatures
**GET** `/signatures/user`

Get all signatures created by current user.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
```
skip=0
limit=20
```

**Response (200):**
```json
{
  "success": true,
  "signatures": [
    {
      "documentId": {
        "_id": "507f1f77bcf86cd799439011",
        "documentName": "Contract",
        "fileName": "contract.pdf"
      },
      "signatureType": "drawn",
      "timestamp": "2024-02-25T11:00:00Z"
    }
  ],
  "total": 1,
  "pages": 1
}
```

---

### Decline Document
**POST** `/signatures/decline`

Decline to sign a document.

**Headers:**
```
Authorization: Bearer <token> (optional)
```

**Request Body:**
```json
{
  "documentId": "507f1f77bcf86cd799439011",
  "reason": "Cannot sign at this time",
  "signingLinkToken": "eyJhbGc..." (if not authenticated)
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Document signing declined"
}
```

---

### Download Signed Document
**GET** `/signatures/download/:documentId`

Get download link for final signed PDF.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "downloadUrl": "https://res.cloudinary.com/.../contract_signed.pdf"
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Please provide all required fields"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "User role is not authorized to access this route"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Document not found"
}
```

### 500 Server Error
```json
{
  "success": false,
  "message": "Server Error"
}
```

---

## Rate Limiting (Future)

Recommended limits:
- Auth endpoints: 5 requests/15 minutes per IP
- Document upload: 10 requests/hour per user
- Signature addition: 30 requests/hour per user
- General API: 100 requests/minute per token

---

## Webhooks (Future)

Events to implement:
- `document.uploaded`
- `document.sent`
- `document.signed`
- `document.completed`
- `signer.requested`
- `signer.declined`

---

**Last Updated:** February 25, 2024
