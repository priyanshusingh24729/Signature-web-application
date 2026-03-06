# Deployment Guide

Production deployment instructions for DocuSign Clone.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    User Browser                          │
└────────────┬──────────────────────────────────┬──────────┘
             │                                  │
    ┌────────▼────────┐              ┌─────────▼────────┐
    │  React App      │              │   API Server     │
    │ (Vercel/CDN)    │              │ (Railway/Render) │
    └────────┬────────┘              └─────────┬────────┘
             │                                  │
             └──────────────┬───────────────────┘
                            │
                    ┌───────▼────────┐
                    │   Cloudinary   │
                    │  (File Store)  │
                    └────────────────┘
                            │
                    ┌───────▼────────┐
                    │ MongoDB Atlas  │
                    │  (Database)    │
                    └────────────────┘
```

## Backend Deployment

### Option 1: Railway.app (Recommended - Easiest)

**1. Prepare Repository**
```bash
cd backend
# Create .railwayapp.json
cat > .railwayapp.json << EOF
{
  "build": {
    "builder": "nixpacks"
  },
  "deploy": {
    "startCommand": "npm start"
  }
}
EOF
```

**2. Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git push origin main
```

**3. Deploy on Railway**
1. Go to [Railway.app](https://railway.app)
2. Sign up with GitHub
3. Create new project
4. Select "Deploy from GitHub"
5. Choose your repo
6. Fill environment variables:
   - `MONGODB_URI` - from MongoDB Atlas
   - `JWT_SECRET` - generate new
   - `CLOUDINARY_*` - from Cloudinary
   - `SMTP_*` - from SendGrid
   - `CLIENT_URL` - your frontend domain
   - `NODE_ENV=production`
   - `PORT=3000`

7. Click Deploy
8. Get public URL from Railway dashboard

### Option 2: Render.com

1. Go to [Render.com](https://render.com)
2. Create new Web Service
3. Connect GitHub repo
4. Set Build Command: `npm install`
5. Set Start Command: `npm start`
6. Add environment variables
7. Deploy

### Option 3: Heroku (Free tier discontinued)

Use Railway or Render instead.

### Option 4: AWS EC2 (Advanced)

**Setup EC2 Instance:**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 (process manager)
sudo npm install -g pm2

# Install Nginx (reverse proxy)
sudo apt install -y nginx

# Clone repository
cd /var/www
git clone https://github.com/username/signature-project.git
cd signature-project/backend

# Install dependencies
npm install --production

# Setup environment
cp .env.example .env
# Edit .env with production values
nano .env

# Start with PM2
pm2 start src/server.js --name "signature-api"
pm2 save
pm2 startup

# Configure Nginx
sudo nano /etc/nginx/sites-available/default
```

**Nginx Configuration:**
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

**SSL Certificate (Let's Encrypt):**
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourdomain.com
```

## Frontend Deployment

### Option 1: Vercel (Recommended)

**1. Prepare Project**
```bash
cd frontend
npm run build
# Should create dist/ folder
```

**2. Deploy**
1. Go to [Vercel.com](https://vercel.com)
2. Import project from GitHub
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Add environment variables:
   - `VITE_API_URL` - your backend URL
   - `VITE_CLOUDINARY_CLOUD_NAME`
6. Deploy

**3. Automatic Deployments**
- Every push to main branch auto-deploys
- Preview URLs for pull requests

### Option 2: Netlify

1. Go to [Netlify](https://www.netlify.com)
2. Click "Add New Site"
3. Choose GitHub
4. Set Build Command: `npm run build`
5. Set Publish Directory: `dist`
6. Add environment variables
7. Deploy

### Option 3: Static S3 + CloudFront

**1. Build React App**
```bash
npm run build
```

**2. Create S3 Bucket**
```bash
aws s3 mb s3://yourdomain-frontend
```

**3. Upload Files**
```bash
aws s3 sync dist/ s3://yourdomain-frontend --delete
```

**4. Setup CloudFront**
1. Create distribution
2. Set S3 bucket as origin
3. Set default root object to index.html
4. Enable compression
5. Add custom domain

## Database Deployment

### MongoDB Atlas (Recommended)

**Free Tier:**
- 512 MB storage
- Shared cluster
- Automated backups

**Setup:**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create cluster:
   - Choose AWS
   - Choose free tier
   - Select closest region
3. Create database user
4. Whitelist IP addresses
5. Get connection string:
   ```
   mongodb+srv://user:pass@cluster.mongodb.net/signature-app
   ```
6. Add to backend `.env` as `MONGODB_URI`

**Backup:**
1. Go to Backup section
2. Schedule daily backups
3. Enable continuous backups for production

## Environment Configuration

### Production .env File
```env
# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/signature-app

# JWT
JWT_SECRET=<generate-32-char-random-string>
JWT_EXPIRE=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (SendGrid Recommended)
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=SG.xxxxxxxxxxxxx

# Server
PORT=3000
NODE_ENV=production
CLIENT_URL=https://yourdomain.com

# Security
CORS_ORIGIN=https://yourdomain.com
SESSION_SECRET=<generate-random-string>

# Logging
LOG_LEVEL=warn
```

## Security Checklist

### SSL/HTTPS
- [ ] Enable HTTPS on domain
- [ ] Get SSL certificate (free via Let's Encrypt)
- [ ] Redirect HTTP to HTTPS
- [ ] Set HSTS header

### API Security
- [ ] Enable CORS for specific domain only
- [ ] Implement rate limiting
- [ ] Validate all inputs
- [ ] Update npm dependencies
- [ ] Use strong JWT secret (> 32 chars)
- [ ] Enable helmet.js in production

### Database Security
- [ ] Use IP whitelist
- [ ] Enable encryption at rest
- [ ] Create database backups
- [ ] Use strong database password
- [ ] Regular security reviews

### File Upload Security
- [ ] Validate file types
- [ ] Limit file size
- [ ] Scan for malware
- [ ] Use Cloudinary malware detection
- [ ] Implement rate limiting

### Application Security
- [ ] Enable HTTPS only
- [ ] Set security headers
- [ ] Implement logging/monitoring
- [ ] Regular security audits
- [ ] Keep dependencies updated
- [ ] Monitor for suspicious activity

## Monitoring & Logging

### Error Tracking
```bash
# Install Sentry
npm install @sentry/node

# Add to server.js
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});

app.use(Sentry.Handlers.errorHandler());
```

### Performance Monitoring
- Use service like DataDog or New Relic
- Monitor API response times
- Track database query performance
- Monitor error rates

### Logging
```bash
# Use Winston for structured logging
npm install winston

# Log all important events
logger.info('User login', { userId, email, timestamp });
logger.error('Database error', { error, query });
```

## Database Backup Strategy

### Automated Backups
- **MongoDB Atlas:** Built-in daily backups
- **Frequency:** Daily snapshots
- **Retention:** 7 days (free), 35 days (paid)
- **Cost:** Included in Atlas

### Manual Backups
```bash
# Export database
mongoexport --uri "mongodb+srv://..." --collection documents --out documents.json

# Import database
mongoimport --uri "mongodb+srv://..." --collection documents --file documents.json
```

### Backup Testing
- Test restore process monthly
- Verify backups are usable
- Document recovery procedures

## Scaling Consideration

### Current Limits
- **Database:** 512 MB (MongoDB free tier)
- **Storage:** Cloudinary free tier
- **Requests:** No hard limit

### Upgrade Path
1. **Database Growth:**
   - Upgrade to paid MongoDB Atlas
   - Implement sharding if needed
   - Archive old documents

2. **Traffic Growth:**
   - Add application server behind load balancer
   - Implement caching (Redis)
   - Use CDN for static files

3. **Storage Growth:**
   - Upgrade Cloudinary plan
   - Implement document archiving
   - Use object storage (S3)

## Cost Estimate (Monthly)

| Service | Free | Paid |
|---------|------|------|
| MongoDB Atlas | $0 | $57+ |
| Cloudinary | $0 | $99+ |
| Vercel | $0 | $20+ |
| Railway | $0 | $5+ |
| SendGrid | $0 | $4.95+ |
| **Total** | **$0** | **$180+** |

## Troubleshooting

### "Cannot connect to database"
- Check connection string is correct
- Verify IP is whitelisted
- Ensure credentials match
- Check network connectivity

### "File upload fails"
- Verify Cloudinary credentials
- Check file size limit
- Ensure API key has upload permissions
- Review Cloudinary error logs

### "Email not sending"
- Test SMTP credentials
- Check allowed recipients
- Verify email templates
- Review SendGrid logs

### "High response times"
- Add database indexes
- Implement caching
- Optimize queries
- Add CDN for static files

---

**Deployment Complete!** 🚀

Your app is now live and ready for users.

For support:
- Check logs on Railway/Render dashboard
- Review MongoDB Atlas activity
- Monitor Cloudinary analytics
- Use error tracking tool (Sentry)
